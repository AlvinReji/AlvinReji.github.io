# Website patch
Replace index.html and assets/portfolio-analytics.js and add assets/analytics-preview.js in the existing GitHub Pages repository. Preserve the assets folder structure. If you have edited index.html since the Google tag restoration, merge only the Google tag and two script lines rather than overwriting your changes.
The normal top-level website still automatically initializes both analytics systems; only framed internal preview mode skips analytics. No DNS, Neon or Render environment changes are required.
