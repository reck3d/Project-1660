# OPERATION 1660

A premium-launch-page pitch for one very patient PC upgrade. Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Run it locally

Double-click `index.html`. That's it.

## Deploy to GitHub Pages

1. Create a new public repository (e.g. `operation-1660`).
2. Upload the *contents* of this folder to the repository root, so `index.html` sits at the top level.
3. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<username>.github.io/operation-1660/`.

### Custom domain (optional)

In **Settings → Pages → Custom domain**, enter your domain and follow GitHub's DNS instructions. All asset paths are relative, so nothing needs changing.

## After deploying

- **Social previews:** in `index.html`, change the three image paths (`og:image`, `twitter:image`) to the full URL, e.g. `https://<username>.github.io/operation-1660/assets/images/og-image.png`. Platforms need an absolute URL.
- **Sign-off:** in `script.js`, set `CONFIG.authorName` to show your name under the "Why This Exists" story.
- **Personal story:** edit the paragraphs in Section 05 (marked with an `EDIT ME` comment in `index.html`) with your own real details.

## Structure

```
index.html
style.css
script.js
.nojekyll
assets/
  images/   product photos (WebP, transparent), favicon.svg, og-image.png
  fonts/    (empty — the site uses system fonts)
```
