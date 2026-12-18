# Photos

Every photo in `public/img/v/` was generated with an AI image tool (ChatGPT) for this site, then resized. None of them shows a real Ramdev piece, a real person or the real showroom.

**Before launch, replace the product photos with photos of your own pieces.** Selling a piece with a picture of something that does not exist would mislead customers. Keep the same file names and they will appear everywhere the piece is shown.

| Files | What they are |
|---|---|
| `<product-slug>.jpg` (18) | One square photo per catalogue piece, on pale plaster |
| `site-bridal.jpg`, `site-onbody.jpg`, `site-earring.jpg`, `site-band.jpg` | Bridal, on-the-body and detail pictures |
| `site-showroom.jpg` | Showroom picture (home, story) |
| `site-hero-wide.jpg`, `site-hands.jpg`, `site-flatlay.jpg` | Landing page: opening photo, hands, the collection laid out |
| `site-tryon-worn.jpg` | The sample portrait with the jhumka cut-outs placed on it |
| `site-step-1.jpg` to `site-step-4.jpg` | The four craft steps on the story page |
| `site-tryon-model.jpg` | The sample portrait in the try-on mirror |
| `site-tryon-crop.jpg` | Crop of the jhumka photo for the home page |
| `overlay-*.png` | Transparent cut-outs used by the try-on mirror |

## Try-on cut-outs

The mirror only offers pieces that have their own cut-out, listed in `OVERLAY` in `src/app.js`. To add a piece, save a transparent PNG of it (front view, hanging as worn) in `public/img/v/` and add its slug there.

## Virtual shop

The pieces in `public/img/vs/` are real showroom pieces, cut out of the owner's own tray photos with `scripts/cutout.py`.
They are listed in `src/virtual.js`; weights come from the tags where they were readable. To add a piece, cut it out,
save it as WebP in `public/img/vs/`, and add a line to that file.

## Showroom tour

`public/img/v/tour-*.jpg` (the shopfront and the two showroom walls, with the people in them) are AI-generated pictures, not
photographs of the real shop. The necklaces placed on the displays are the real cut-outs. Panel positions are in `src/virtual.js` (`TOUR`).
