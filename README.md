# Texora Apparels

A local website demo for a fictional textile manufacturer and garment exporter in Tiruppur, Tamil Nadu. The product range, workflows and factory imagery illustrate a typical buyer experience.

## Run locally

From this folder, run the following with Python 3 and open [the local site](http://127.0.0.1:8000).

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

The site also opens directly from `index.html`. It uses HTML, CSS, and vanilla JavaScript with local images and a local font. There is no build or dependency installation. For the most consistent preview, use the local server.

## Try the demo

- Filter the catalogue, then choose an **Enquire now** link to preselect the matching category.
- Open a gallery photo. Use the previous and next buttons or the Left and Right arrow keys to browse. Press Escape to close.
- Use sample information in the enquiry form. **Check Enquiry** validates the fields locally without sending or storing any details. A valid entry stays on the page so it can be reviewed.
- The mobile number field defaults to India (+91). Choose another country when needed and enter the national number. The form also accepts a pasted international number when its prefix matches the selection. Calling codes and mobile number lengths are bundled locally. [Google libphonenumber numbering metadata](https://github.com/google/libphonenumber/blob/master/resources/PhoneNumberMetadata.xml)

## Configure a live copy

Edit `siteConfig` at the top of `script.js`.

| Setting | What it enables |
| --- | --- |
| `phone` | A click-to-call link. Enter an authorised telephone number in international format, starting with `+` and followed by digits. |
| `whatsapp` | A WhatsApp link. Enter the authorised number in the same format. |
| `whatsappMessage` | The optional prefilled message for the WhatsApp link. |
| `web3FormsAccessKey` | Enables live submissions and changes the form button to **Send Enquiry**. Use the access key issued for the intended inbox. |

The default configuration leaves all contact and delivery integrations inactive. Once enabled, the form posts directly to Web3Forms, using its browser-side access key. The form clears only when the provider confirms it accepted the submission. An error or timeout leaves the fields available for correction or retry. [Web3Forms HTML and JavaScript guide](https://docs.web3forms.com/how-to-guides/html-and-javascript)

The demo uses `noindex` metadata. For an approved production copy, update the fictional content, social metadata and absolute image URL, then remove `noindex` if the production site should be indexed.

## Images and typography

- The WebP images in `assets/images/` are original illustrations generated for this demo with OpenAI’s built-in image generation, then cropped and compressed locally. The factory scenes depict illustrative facilities.
- Image briefs covered three compositions. The hero uses close-up folds of saturated cotton jersey in orange, yellow, coral, lilac, green, royal blue and seafoam. The product images use clean studio flat lays and hanging garments across all six catalogue categories. The production images show an airy Tiruppur-inspired sewing floor, an industrial stitching close-up, circular knitting machines and a fabric shade check.
- The Texora mark is an original SVG. Manrope is self-hosted under the SIL Open Font License in [assets/fonts/OFL.txt](assets/fonts/OFL.txt). [Manrope source](https://github.com/google/fonts/tree/main/ofl/manrope)
