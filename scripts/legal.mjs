const escape = (text) => text
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const mustReplace = (html, from, to, label) => {
  if (!html.includes(from)) throw new Error(`BlinkAway Cleaner legal HTML is missing ${label}`);
  return html.replace(from, to);
};

export function dressLegal(source, { site, page, description }) {
  const canonicalPath = page === 'privacy' ? '/privacy/' : '/termsOfService.html';
  const extraCss = `
    body { margin: 0; }
    .legal-header, .legal-footer {
      max-width: 750px;
      margin: 0 auto;
      padding: 16px 10px;
      font-family: Gordita, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 18px;
    }
    .legal-header { border-bottom: 1px solid #eee; }
    .legal-header a.brand {
      font-size: 15px;
      font-weight: bold;
      color: #222;
      text-decoration: none;
    }
    .legal-header nav {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
    }
    .legal-header nav a, .legal-footer a {
      color: #1a73e8;
      text-decoration: none;
    }
    .legal-header nav a[aria-current="page"] {
      color: #222;
      font-weight: 600;
    }
    .legal-footer {
      border-top: 1px solid #eee;
      color: #666;
      font-size: 12px;
    }
`;
  const header = `
  <header class="legal-header">
    <a class="brand" href="/">${escape(site.name)}</a>
    <nav aria-label="Site">
      <a href="/">Home</a>
      <a href="/privacy/"${page === 'privacy' ? ' aria-current="page"' : ''}>Privacy Policy</a>
      <a href="/termsOfService.html"${page === 'terms' ? ' aria-current="page"' : ''}>Terms of Service</a>
    </nav>
  </header>`;
  const footer = `
  <footer class="legal-footer">
    <span>©2026 ${escape(site.holder)}</span>
    <a href="mailto:${escape(site.email)}">${escape(site.email)}</a>
    <a href="/privacy/">Privacy Policy</a>
    <a href="/termsOfService.html">Terms of Service</a>
  </footer>
</body>`;

  let html = source;
  html = mustReplace(html, '<html lang="en">', `<html lang="en" data-site="${site.id}" data-page="${page}">`, 'the html tag');
  html = mustReplace(
    html,
    '</title>',
    `</title>\n  <meta name="description" content="${escape(description)}">\n  <link rel="canonical" href="https://${site.domain}${canonicalPath}">`,
    'the title',
  );
  html = mustReplace(html, '</style>', `${extraCss}  </style>`, 'the style block');
  html = mustReplace(html, '<body>', `<body>${header}`, 'the body tag');
  html = mustReplace(html, '</body>', footer, 'the closing body tag');
  html = html.replaceAll('href="privacy.html"', 'href="/privacy/"');
  html = html.replaceAll('href="privacy-en.html"', 'href="/privacy/"');
  html = html.replaceAll('href="termsOfService.html"', 'href="/termsOfService.html"');
  if (html.includes('href="privacy.html"') || html.includes('href="privacy-en.html"') || html.includes('href="termsOfService.html"')) {
    throw new Error('BlinkAway Cleaner legal HTML still has a relative document link');
  }
  if (!html.includes(`href="mailto:${site.email}"`)) {
    throw new Error('BlinkAway Cleaner legal HTML is missing the contact email');
  }
  return html;
}
