# Ankit Kumar Khandelwal · Portfolio

This static portfolio includes a Three.js trace visualization, a project index sourced from GitHub and LinkedIn, a career timeline, a detailed journey page, and a print-ready résumé. The homepage reads TracerNest’s published adoption data and displays a dated snapshot when the feed is unavailable.

## Preview

From this folder, serve the public files with a local HTTP server.

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory site
```

Open [localhost:4173](http://localhost:4173/). Local previews load Three.js 0.170.0 from jsDelivr. A Canvas renderer animates the same network when the library or WebGL is unavailable. Both renderers respect reduced-motion preferences and the pause control.

## Publish

Deploy `site/` as the root of the static site for `ankit.tracernest.info`. The included GitHub Actions workflow bundles Three.js into the site and publishes it when the project is in its own GitHub repository and **Settings → Pages → Source** is set to **GitHub Actions**. [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Configure `ankit.tracernest.info` as the site's custom domain, create a DNS CNAME for `ankit` pointing to the account's Pages hostname, and enable HTTPS after the domain validates. The site includes canonical URLs, a sitemap, and a CNAME file for branch-based hosting. [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

The `journey/` folder holds the longer career record and its source notes. Publish only `site/`. The public site uses `ankitkhandelwal0003@gmail.com` for contact. After changing the résumé, save an updated A4 copy from the résumé page and replace `site/assets/ankit-kumar-khandelwal-resume.pdf`.

## Google Search

Once the public HTTPS site is reachable, verify `https://ankit.tracernest.info/` in Search Console, or use the verified parent Domain property. Submit `https://ankit.tracernest.info/sitemap.xml` and use the URL Inspection tool to check the homepage, project index, career journey, and résumé. The site already advertises the sitemap in `robots.txt`. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Use PageSpeed Insights on the deployed URLs to check mobile performance. The same page content is available on mobile and desktop, project screenshots use responsive WebP sources, and the homepage defers Three.js until the animation can use it. [Google mobile-first guidance](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing) · [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
