"use strict";

// Keep these values empty for a demonstration that stays on the device.
const siteConfig = Object.freeze({
  phone: "",
  whatsapp: "",
  whatsappMessage: "Hello Texora Apparels, I would like to discuss a bulk garment order.",
  web3FormsAccessKey: "",
});

const nav = document.querySelector("#primary-nav");
const header = nav.closest(".site-header");
const root = document.documentElement;
const menuToggle = document.querySelector(".menu-toggle");
const compactNav = window.matchMedia("(max-width: 850px)");
const navLinks = new Map([...nav.querySelectorAll("a")].map((link) => [link.hash, link]));
const navSections = [...document.querySelectorAll([...navLinks.keys()].join(", "))];
let menuOpen = false;
let currentLink = nav.querySelector("[aria-current]");
let anchorOffset = 0;
let navFrame = 0;
let anchorDestination = null;

function updateMenu(open) {
  menuOpen = compactNav.matches && open;
  menuToggle.hidden = !compactNav.matches;
  nav.hidden = compactNav.matches && !menuOpen;
  menuToggle.setAttribute("aria-expanded", String(menuOpen));
  menuToggle.setAttribute("aria-label", menuOpen ? "Close navigation" : "Open navigation");
  menuToggle.querySelector("use").setAttribute("href", menuOpen ? "#i-close" : "#i-menu");
}

function updateCurrentLink() {
  navFrame = 0;
  const readingLine = anchorOffset + 2;
  let activeSection = navSections[0];
  for (const section of navSections) {
    if (section.getBoundingClientRect().top > readingLine) break;
    activeSection = section;
  }

  // A short footer cannot always reach the sticky header before scrolling stops.
  const atBottom = window.scrollY > 0 && root.scrollHeight - root.clientHeight - window.scrollY <= 2;
  if (atBottom) {
    activeSection = navSections.at(-1);
    // A direct jump can also end here when a preceding section cannot align.
    if (anchorDestination) {
      const targetTop = anchorDestination.section.getBoundingClientRect().top;
      if (targetTop >= anchorOffset - 2 && targetTop < root.clientHeight) {
        activeSection = anchorDestination.section;
      }
      anchorDestination.reachedBottom = true;
    }
  } else if (anchorDestination && (anchorDestination.reachedBottom
      || anchorDestination.section.getBoundingClientRect().top <= readingLine)) {
    anchorDestination = null;
  }

  const nextLink = navLinks.get(`#${activeSection.id}`);
  if (nextLink === currentLink) return;

  currentLink?.removeAttribute("aria-current");
  nextLink.setAttribute("aria-current", "location");
  currentLink = nextLink;
}

function scheduleCurrentLink() {
  if (!navFrame) navFrame = window.requestAnimationFrame(updateCurrentLink);
}

function trackAnchorDestination(hash) {
  const section = navLinks.has(hash) ? document.getElementById(hash.slice(1)) : null;
  anchorDestination = section ? { section, reachedBottom: false } : null;
  scheduleCurrentLink();
}

function syncHeaderOffset() {
  const height = header.getBoundingClientRect().height;
  root.style.setProperty("--sticky-header-height", `${height}px`);
  anchorOffset = height + Number.parseFloat(getComputedStyle(root).getPropertyValue("--anchor-gap"));
  scheduleCurrentLink();
}

updateMenu(false);
syncHeaderOffset();
trackAnchorDestination(window.location.hash);
const navLayout = new ResizeObserver(syncHeaderOffset);
navLayout.observe(header);
navLayout.observe(document.body);
menuToggle.addEventListener("click", () => updateMenu(!menuOpen));
compactNav.addEventListener("change", () => {
  const navHadFocus = nav.contains(document.activeElement);
  updateMenu(false);
  if (compactNav.matches && navHadFocus) menuToggle.focus();
});
window.addEventListener("scroll", scheduleCurrentLink, { passive: true });
window.addEventListener("resize", syncHeaderOffset);
window.addEventListener("hashchange", () => trackAnchorDestination(window.location.hash));
window.addEventListener("pageshow", scheduleCurrentLink);

nav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!compactNav.matches || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  updateMenu(false);
  const destination = document.querySelector(link.hash);
  destination.setAttribute("tabindex", "-1");
  destination.focus({ preventScroll: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuOpen) {
    updateMenu(false);
    menuToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (menuOpen && !event.target.closest(".site-header")) updateMenu(false);
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const anchor = event.target.closest('a[href^="#"]');
  if (anchor?.hash === window.location.hash) trackAnchorDestination(anchor.hash);
});

const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const productGrid = document.querySelector(".product-grid");
const products = [...productGrid.querySelectorAll("[data-product]")];
const filterStatus = document.querySelector("#filter-status");

filters.hidden = false;
filters.addEventListener("click", (event) => {
  const selectedButton = event.target.closest("button");
  if (!selectedButton) return;

  const { filter } = selectedButton.dataset;
  productGrid.classList.toggle("is-filtered", filter !== "all");
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button === selectedButton));
  }

  let visibleCount = 0;
  for (const product of products) {
    const matches = filter === "all" || product.dataset.product === filter;
    product.hidden = !matches;
    if (matches) visibleCount += 1;
  }
  filterStatus.textContent = filter === "all"
    ? `Showing all ${visibleCount} product categories.`
    : `Showing ${filter}.`;
});

const form = document.querySelector("#enquiry-form");
const category = form.elements.product_category;
const enquirySection = document.querySelector("#enquiry");

for (const link of document.querySelectorAll("[data-enquire]")) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (!category.disabled) {
      category.value = link.dataset.enquire;
      category.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (window.location.hash !== "#enquiry") {
      window.history.pushState(null, "", "#enquiry");
    }
    enquirySection.scrollIntoView();
    // Focus the section so touch users can review it before opening a keyboard.
    enquirySection.setAttribute("tabindex", "-1");
    enquirySection.focus({ preventScroll: true });
  });
}

const lightbox = document.querySelector("#lightbox");
const gallery = [...document.querySelectorAll(".gallery-item")];

if (typeof lightbox.showModal === "function") {
  const previewImage = document.querySelector("#lightbox-image");
  const previewCaption = document.querySelector("#lightbox-caption");
  let imageIndex = 0;
  let openingLink = null;

  function showImage(index) {
    imageIndex = (index + gallery.length) % gallery.length;
    const link = gallery[imageIndex];
    const thumbnail = link.querySelector("img");
    previewImage.src = link.href;
    previewImage.alt = thumbnail.alt;
    previewCaption.textContent = link.querySelector(".gallery-caption").textContent;
  }

  gallery.forEach((link, index) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      openingLink = link;
      showImage(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showImage(imageIndex - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => showImage(imageIndex + 1));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    showImage(imageIndex + (event.key === "ArrowLeft" ? -1 : 1));
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    openingLink?.focus({ preventScroll: true });
  });
}

const phoneLink = document.querySelector("#phone-link");
const whatsappLink = document.querySelector("#whatsapp-link");
const contactNote = document.querySelector("#contact-note");
const internationalNumber = /^\+[1-9]\d{6,14}$/;
const phone = siteConfig.phone.trim();
const whatsapp = siteConfig.whatsapp.trim();

if (internationalNumber.test(phone)) {
  phoneLink.href = `tel:${phone}`;
  phoneLink.hidden = false;
}
if (internationalNumber.test(whatsapp)) {
  const message = encodeURIComponent(siteConfig.whatsappMessage);
  whatsappLink.href = `https://wa.me/${whatsapp.slice(1)}?text=${message}`;
  whatsappLink.hidden = false;
}
contactNote.hidden = !phoneLink.hidden || !whatsappLink.hidden;

const requiredFields = [...form.querySelectorAll("[required]")];
const submitButton = form.querySelector("button[type='submit']");
const formStatus = document.querySelector("#form-status");
const formNote = document.querySelector("#form-note");
const phoneCountry = form.elements.phone_country_code;
const phoneNumber = form.elements.phone;
const accessKey = siteConfig.web3FormsAccessKey.trim();
const submitLabel = accessKey ? "Send Enquiry" : "Check Enquiry";
let hasValidated = false;

function parseMobileNumber() {
  const value = phoneNumber.value.trim().replace(/[ .()\-]/g, "");
  const country = phoneCountry.selectedOptions[0];
  if (!country) return { error: "Select a country calling code." };
  if (!/^\+?\d+$/.test(value)) {
    return { error: "Enter a mobile number using digits and standard phone punctuation." };
  }

  const code = country.value;
  const hasCode = value.startsWith("+");
  let digits = value;
  if (hasCode) {
    if (!value.startsWith(code)) {
      return { error: "Select the country code that matches the mobile number." };
    }
    digits = value.slice(code.length);
  }

  const lengths = country.dataset.lengths.split(",");
  const trunk = country.dataset.trunk;
  if (!hasCode && trunk && digits.startsWith(trunk) && !lengths.includes(String(digits.length))) {
    digits = digits.slice(trunk.length);
  }
  if (!lengths.includes(String(digits.length)) || code.length - 1 + digits.length > 15) {
    return { error: `Enter a mobile number with ${lengths.join(" or ")} digits for the selected country.` };
  }

  return { number: code + digits };
}

function validationMessage(field) {
  const value = field.value.trim();
  if (field.validity.badInput) return "Enter a whole number of pieces.";
  if (!value) return `Please ${field.tagName === "SELECT" ? "select" : "enter"} ${field.labels[0].textContent.toLowerCase().replace(" (pieces)", "")}.`;
  if (field.validity.typeMismatch) return "Enter a valid email address.";
  if (field.type === "number" && !field.validity.valid) {
    return "Enter a whole number from 1 to 100,000,000.";
  }
  if (field === phoneNumber) return parseMobileNumber().error ?? "";
  return "";
}

function showFieldError(field, message) {
  const errorId = `${field.id}-error`;
  let error = document.getElementById(errorId);

  if (!message) {
    error?.remove();
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    return;
  }

  if (!error) {
    error = document.createElement("p");
    error.id = errorId;
    error.className = "field-error";
    field.closest(".field").append(error);
  }
  error.textContent = message;
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", errorId);
}

function setStatus(message, state = "") {
  formStatus.textContent = message;
  formStatus.dataset.state = state;
}

form.noValidate = true;
submitButton.disabled = false;
submitButton.textContent = submitLabel;
if (accessKey) formNote.textContent = "All fields are required.";

for (const field of requiredFields) {
  const eventName = field.tagName === "SELECT" ? "change" : "input";
  field.addEventListener(eventName, () => {
    if (!submitButton.disabled) setStatus("");
    if (hasValidated) showFieldError(field, validationMessage(field));
    if (hasValidated && field === phoneCountry) showFieldError(phoneNumber, validationMessage(phoneNumber));
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  hasValidated = true;
  let firstInvalid = null;
  for (const field of requiredFields) {
    const message = validationMessage(field);
    showFieldError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }

  if (firstInvalid) {
    setStatus("Please review the highlighted fields.", "error");
    firstInvalid.focus();
    return;
  }

  if (!accessKey) {
    setStatus("Your enquiry details are valid. This demo keeps them on this page and sends no email.");
    return;
  }

  if (form.elements.botcheck.checked) {
    setStatus("The enquiry could not be submitted. Please reload and try again.", "error");
    return;
  }

  const payload = Object.fromEntries(new FormData(form));
  for (const name of Object.keys(payload)) payload[name] = payload[name].trim();
  payload.phone = parseMobileNumber().number;
  delete payload.phone_country_code;
  payload.quantity = String(form.elements.quantity.valueAsNumber);
  payload.access_key = accessKey;
  payload.subject = "Texora Apparels bulk-order enquiry";

  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  // Freeze this submission's field values until Web3Forms responds.
  for (const field of requiredFields) field.disabled = true;
  setStatus("Sending your enquiry…");
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error("Submission declined");

    hasValidated = false;
    form.reset();
    setStatus("Your enquiry was submitted.", "success");
  } catch {
    setStatus("Submission could not be confirmed. Your details are still here. Please try again.", "error");
  } finally {
    window.clearTimeout(timeout);
    submitButton.disabled = false;
    submitButton.textContent = submitLabel;
    for (const field of requiredFields) field.disabled = false;
  }
});
