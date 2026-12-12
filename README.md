# Ankit Kumar Khandelwal · Portfolio

This static portfolio includes a Three.js trace visualization, a project index sourced from GitHub and LinkedIn, a career timeline, a detailed journey page, and a print-ready résumé. The homepage reads TracerNest’s published adoption data and displays a dated snapshot when the feed is unavailable.

## Preview

From this folder, serve the public files with a local HTTP server.

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory docs
```

Open [localhost:4173](http://localhost:4173/). Local previews load Three.js 0.170.0 from jsDelivr. A Canvas renderer animates the same network when the library or WebGL is unavailable. Both renderers respect reduced-motion preferences and the pause control.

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

The workflow publishes `docs/`, bundles Three.js, and updates the site metadata and sitemap to match the configured Pages URL. For this repository, the default project URL is `https://ankit-kumar-khandelwal.github.io/ankit-portfolio/`.

To use `ankit.tracernest.info`, add it under **Settings → Pages → Custom domain** and create a DNS CNAME record for `ankit` pointing to `ankit-kumar-khandelwal.github.io`. Enable **Enforce HTTPS** when it becomes available and rerun the workflow to update the published URLs. [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

The `journey/` folder holds the longer career record and its source notes. The public site uses `ankitkhandelwal0003@gmail.com` for contact. After changing the résumé, save an updated A4 copy from the résumé page and replace `docs/assets/ankit-kumar-khandelwal-resume.pdf`.

## Google Search

Once the public HTTPS site is reachable, verify the deployed URL in Search Console, or use the verified parent Domain property for the custom domain. Submit `sitemap.xml` from the deployed site and use the URL Inspection tool to check the homepage, project index, career journey, and résumé. The site advertises the sitemap in `robots.txt`. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Use PageSpeed Insights on the deployed URLs to check mobile performance. The same page content is available on mobile and desktop, project screenshots use responsive WebP sources, and the homepage defers Three.js until the animation can use it. [Google mobile-first guidance](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing) · [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
