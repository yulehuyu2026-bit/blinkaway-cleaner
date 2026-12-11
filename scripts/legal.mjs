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
      max-width: 820px;
      margin: 0 auto;
      padding: 16px 20px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 18px;
      text-align: left;
    }
    .legal-header { border-bottom: 1px solid var(--line, #eee); }
    .legal-header a.brand {
      font-size: 15px;
      font-weight: 700;
      color: var(--text, #222);
      text-decoration: none;
    }
    .legal-header nav {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
    }
    .legal-header nav a, .legal-footer a {
      color: var(--accent, #1a73e8);
      text-decoration: none;
    }
    .legal-header nav a:hover, .legal-footer a:hover {
      text-decoration: underline;
    }
    .legal-header nav a[aria-current="page"] {
      color: var(--text, #222);
      font-weight: 600;
    }
    .legal-footer {
      border-top: 1px solid var(--line, #eee);
      color: var(--muted, #666);
      font-size: 13px;
      margin-top: 0;
    }
    .wrap { padding-bottom: 36px; }
    @media (max-width: 640px) {
      .legal-header, .legal-footer { padding: 14px 12px; }
      .wrap { padding-bottom: 28px; }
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
  const metaDescription = `<meta name="description" content="${escape(description)}">`;
  const canonicalTag = `<link rel="canonical" href="https://${site.domain}${canonicalPath}">`;
  if (/<meta name="description" content="[^"]*">/.test(html)) {
    html = html.replace(/<meta name="description" content="[^"]*">/, metaDescription);
    html = mustReplace(html, '</title>', `</title>\n  ${canonicalTag}`, 'the title');
  } else {
    html = mustReplace(html, '</title>', `</title>\n  ${metaDescription}\n  ${canonicalTag}`, 'the title');
  }
  html = mustReplace(html, '</style>', `${extraCss}  </style>`, 'the style block');
  html = html.replace(/\s*<footer>[\s\S]*?<\/footer>\s*/g, '\n');
  const hasMain = /<main[\s>]/.test(html);
  html = mustReplace(html, '<body>', hasMain ? `<body>${header}` : `<body>${header}\n  <main>`, 'the body tag');
  html = mustReplace(html, '</body>', hasMain ? footer : `\n  </main>${footer}`, 'the closing body tag');
  html = html.replaceAll('href="privacy.html"', 'href="/privacy/"');
  html = html.replaceAll('href="privacy-en.html"', 'href="/privacy/"');
  html = html.replaceAll('href="privacy-policy.html"', 'href="/privacy/"');
  html = html.replaceAll('href="termsOfService.html"', 'href="/termsOfService.html"');
  html = html.replaceAll('href="terms-of-service.html"', 'href="/termsOfService.html"');
  if (
    html.includes('href="privacy.html"')
    || html.includes('href="privacy-en.html"')
    || html.includes('href="privacy-policy.html"')
    || html.includes('href="termsOfService.html"')
    || html.includes('href="terms-of-service.html"')
  ) {
    throw new Error('BlinkAway Cleaner legal HTML still has a relative document link');
  }
  if (!html.includes(`href="mailto:${site.email}"`)) {
    throw new Error('BlinkAway Cleaner legal HTML is missing the contact email');
  }
  return html;
}
