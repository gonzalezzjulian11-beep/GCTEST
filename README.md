# Gonzo Construction — Website

Static marketing site (plain HTML/CSS/JS, no build step) for **Gonzo Construction**, Kingston, Ontario.
Designed to convert mobile visitors into "Request a Quote" leads.

## Structure

```
site/
├── index.html                        Home
├── services/
│   ├── interlock-exteriors.html
│   ├── decks-fences.html
│   └── interior-renovations.html
├── gallery.html                      Projects / case studies
├── about.html                        Meet the Owner
├── contact.html                      Request an Estimate
├── 404.html
├── styles.css                        Shared stylesheet
├── assets/
│   ├── main.js                       Nav, scroll reveal (no libraries)
│   └── images/{interlock,decks-fences,interior,brand}/
├── sitemap.xml
├── robots.txt
└── _headers                          Cloudflare Pages caching + security headers
```

## Deploy to Cloudflare Pages (free)

1. Create a GitHub repo and push the **contents of this `site/` folder** to the repo root.
2. In Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Build settings: **Framework preset = None**, **Build command = (blank)**, **Build output directory = `/`** (or `site` if you push the whole project).
4. Deploy. Add the custom domain `gonzoconstruction.ca` under the project's **Custom domains** tab.

No build tooling required — it's static files.

---

## PRE-LAUNCH CHECKLIST (do these before going live)

### 1. Wire up the estimate form  ⚠️ required
The form uses **Web3Forms** (free, works on Cloudflare Pages with no backend).
- Go to https://web3forms.com, enter the destination email (`info@gonzoconstruction.ca`), get an **Access Key**.
- Replace `YOUR_ACCESS_KEY_HERE` in **`index.html`** and **`contact.html`** (2 files).
- Test a submission after deploy.
*(Why Web3Forms over Netlify Forms: Netlify's `data-netlify` attributes only work when hosted on Netlify. Web3Forms posts from any host, including Cloudflare Pages.)*

### 2. Swap in the live Google Reviews widget
- `index.html` → the block marked `<!-- PLACEHOLDER: replace ... Google Reviews widget -->`.
- Sample review cards are stand-ins. Paste your Elfsight / Trustindex embed there.
- The "Read our reviews on Google" link now points to **https://maps.app.goo.gl/bM4vMjC8JJ8zyfis9** (your shared Maps profile). ✅ fixed

### 2b. Photos still needed  ⚠️
Photos shared in chat that are **not in the source folder**, so they couldn't be added:
- the **tan paver patio with the black modern furniture set** (Weber grill / Gozney),
- the **charcoal bluestone landing with the Gonzo truck & trailer** in the driveway, and
- the **light-grey slab walkway with the black mulch bed** beside a brick wall.
Drop those files into `C:\Users\gonza\Downloads\Gonzo\` and tell me — I'll wire them in.

### 2c. Optimize the newly added photos
These were added at full resolution (~1.6–1.8 MB each) because no image tooling was available in this session:
`decks-fences/deck-lakeside-sunset-kingston.jpg`,
`decks-fences/composite-deck-garden-kingston.jpg`, `interlock/paver-patio-charcoal-herringbone-kingston.jpg`.
(`interior/flooring-room-kingston.jpg` was removed — it was a driveway photo mislabeled as flooring.)
Resize to ~1600px / ~72% quality (or `.webp`) to match the rest before launch. They're lazy-loaded, so not fatal, but worth doing.

### 3. Swap in the live Instagram feed
- `index.html` → block marked `<!-- PLACEHOLDER: Instagram feed embed -->`.
- Paste your Elfsight / Behold / LightWidget embed.

### 4. Confirm these details (I used what you gave me — please verify)
- **Instagram handle:** set everywhere to **@gonzoconstruction.ca** (`instagram.com/gonzoconstruction.ca`) per your note. *(The original brief said `@gonzo_construction` — I went with your latest instruction. If it's actually a different handle, tell me.)*
- **Owner's name / photo:** the About page uses the on-site "measuring stone" photo and refers to "the owner" (no name given). Send a name + a good portrait if you'd like it personalized.
- **Service-area towns:** currently "Kingston and surrounding areas." Give me the specific towns/radius and I'll add them for local SEO.
- **Service specifics:** the bulleted lists per service are based on what your photos show (herringbone/running-bond pavers, soldier-course borders, cedar/composite decks, pergolas, tiled showers, basement finishing, LVP flooring). Confirm or adjust.

### 5. Gallery case studies
The Projects page is built as case studies with honest descriptions of the visible work. For stronger "before → after" storytelling, send me:
- Which photos are true **before/after pairs**, and
- 2–3 sentences of **problem → solution** per featured project.
I'll drop them in.

### 6. Headline (pick one for the hero)
Currently live: **"Interlock, decks & renovations built to last a Kingston winter."**
Alternatives:
- "The backyard you keep. The driveway you don't redo."
- "Owner-built hardscapes, from the first site visit to the final paver."

### 7. Nice-to-haves after launch
- Google Business Profile + Google Search Console (submit `sitemap.xml`).
- Consider self-hosting the two fonts (Fraunces, Inter) to remove the Google Fonts request.
- Consider generating `.webp` versions of the images for a final speed bump.

---

## Notes for whoever maintains this
- Header/footer are duplicated per page (static site, no includes). If you change nav or footer, update all 8 HTML files.
- **Partners band** (`.partner-band`) sits just above the footer on every page: **Oaks · Alliance · Permacon · Schluter Systems** as SVG icon + wordmark lockups, each linked to the supplier's site (bramptonbrick.com/en/oaks-landscape-products, alliancegator.com, permacon.ca, schluter.ca). Swap the lockups for official logo files if the suppliers approve their use.
- **Design Studio** (`design-studio.html` + `assets/design-studio.js/.css`) renders an isometric 3D SVG scene. Paver/border colours are locked to the **Oaks Nueva® range** (Champagne, Marble Grey, Milano, Cloudburst, Onyx). Fence styles: aluminum (black/white/beige only), pressure-treated, vinyl (white/sandstone/grey). Turning "Landscape lighting" on switches the scene to dusk. The quote button carries the design summary to contact.html as a URL parameter.
- Short "&" phrases (e.g. "Decks & Fences") are wrapped in `<span class="nowrap">` so the ampersand never orphans onto its own line. Keep that pattern if you edit headings. Note: never put the span inside an `<option>` — the form dropdown keeps plain text.
- Images were resized to max 1600px / ~72% JPEG quality for web. Originals are in the parent folder.
- The "border course" frame (`.course`) and the paver-bond gallery are the brand's signature motifs — keep them if you extend the site.
