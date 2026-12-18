# Ankit Kumar Khandelwal · Portfolio

This portfolio includes a Three.js visualization, detailed project views, case studies, an architecture explorer, public JSON endpoints, and a print-ready résumé. The open-source dashboard tracks TracerNest adoption, contributors, and releases. The GitHub Activity page shows recent public events.

## Preview

From this folder, serve the public files with a local HTTP server.

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory docs
```

Open [localhost:4173](http://localhost:4173/). Local previews load Three.js 0.170.0 from jsDelivr. A Canvas renderer animates the same network when the library or WebGL is unavailable. Both renderers respect reduced-motion preferences and the pause control.

### Live TracerNest demo

Use Node.js 22.5 or newer to preview the site with a real TracerNest backend.

```sh
npm ci --ignore-scripts
npm start
```

Open `http://localhost:4173/api.html` to send a synthetic request. The service records a TracerNest log and returns the current request's status, latency, and log entry. Using the static preview shows labeled sample traces. The Node service also sets the JSON content type for the six portfolio data routes.

For public live traces, deploy the supplied Dockerfile to a Node or container host. Set `PORTFOLIO_ORIGIN` on the service to the public site's origin and set the repository Actions variable `PORTFOLIO_DEMO_ORIGIN` to the service's HTTPS origin. Run the Pages workflow to update the browser config. The container listens on port 4173 by default and honors `PORT`. Set `TRACERNEST_MASTER_KEY` if preserving the tracer's local storage across restarts.

## Publish

```text
ankit-portfolio/
├── .github/workflows/pages.yml
├── docs/
│   ├── index.html
│   ├── work.html, journey.html, resume.html
│   ├── styles.css and JavaScript files
│   ├── robots.txt and sitemap.xml
│   └── assets/
├── journey/
└── README.md
```

1. Commit and push the entire repository to `main`, including `.github/workflows/pages.yml`.
2. Open **Settings → Pages** on GitHub and select **GitHub Actions** as the source under **Build and deployment**.
3. Open **Actions → Publish portfolio** and choose **Run workflow** on `main` for the first deployment. Later pushes to `main` publish automatically. Find the deployed URL under **Settings → Pages**. [GitHub Pages publishing setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

The workflow publishes `docs/`, bundles Three.js, and updates site metadata and the sitemap to match the configured Pages URL. It also runs daily to refresh TracerNest and GitHub data. Snapshots retain their source dates, and the workflow reuses saved values when a source fails. To refresh locally, run `npm run refresh-stats`. For this repository, the default project URL is `https://ankit-kumar-khandelwal.github.io/ankit-portfolio/`.

To use `ankit.tracernest.info`, add it under **Settings → Pages → Custom domain** and create a DNS CNAME record for `ankit` pointing to `ankit-kumar-khandelwal.github.io`. Enable **Enforce HTTPS** when it becomes available and rerun the workflow to update the published URLs. [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

The `journey/` folder holds the longer career record and its source notes. The public site uses `ankitkhandelwal0003@gmail.com` for contact. After changing the résumé, save an updated A4 copy from the résumé page and replace `docs/assets/ankit-kumar-khandelwal-resume.pdf`.

## Google Search

Once the public HTTPS site is reachable, verify the deployed URL in Search Console, or use the verified parent Domain property for the custom domain. Submit `sitemap.xml` from the deployed site and use the URL Inspection tool to check the homepage, project index, career journey, and résumé. The site advertises the sitemap in `robots.txt`. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Use PageSpeed Insights on the deployed URLs to check mobile performance. The same page content is available on mobile and desktop, project screenshots use responsive WebP sources, and the homepage defers Three.js until the animation can use it. [Google mobile-first guidance](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing) · [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
