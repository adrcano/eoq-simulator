# EOQ Cost Curves and Sensitivity Analysis

Interactive static web application for a Financial Management course.

## Base case

- Annual demand: 405,000 units
- Ordering cost: COP 4,000,000 per order
- Annual holding cost: COP 3,600 per unit
- Current order quantity: 45,000 units
- EOQ: 30,000 units

## Publish with GitHub Pages

1. Create a new public GitHub repository, for example `eoq-simulator`.
2. Upload `index.html`, `styles.css`, `app.js`, and this `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. GitHub will provide a public URL such as:
   `https://YOUR-USERNAME.github.io/eoq-simulator/`

## Embed in Canvas or Genially

```html
<iframe
  src="https://YOUR-USERNAME.github.io/eoq-simulator/"
  width="100%"
  height="850"
  style="border:0;"
  loading="lazy"
  allowfullscreen>
</iframe>
```

## Notes

- The app is fully static and does not require a backend.
- No external chart library is used.
- All calculations run in the browser.
