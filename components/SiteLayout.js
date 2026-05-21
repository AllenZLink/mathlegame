import Head from 'next/head';
import homeContent from '../content/home.json';

export const siteUrl = 'https://www.mathlegame.net';
const dateModified = '2026-05-21';

const pageLabels = {
  '/': 'Home',
  '/about': 'About',
  '/contact-us': 'Contact US',
  '/terms-of-service': 'Terms of Service',
  '/privacy/': 'Privacy Policy',
  '/privacy-policy': 'Privacy Policy',
  '/changelog/': 'Change Log',
  '/change-log': 'Change Log',
  '/sitemap': 'Sitemap'
};

const homeFaqs = [
  ['seo.faqQuestion1', 'seo.faqAnswer1'],
  ['seo.faqQuestion2', 'seo.faqAnswer2'],
  ['seo.faqQuestion3', 'seo.faqAnswer3'],
  ['seo.faqQuestion4', 'seo.faqAnswer4'],
  ['seo.faqQuestion5', 'seo.faqAnswer5']
];

function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function pageLabel(path) {
  return pageLabels[path] || pageLabels[path.replace(/\/$/, '')] || 'Mathle';
}

function buildJsonLd({ meta, canonicalPath, canonical }) {
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'Mathle',
      url: siteUrl,
      description: homeContent.meta.description,
      inLanguage: 'en'
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: meta.title,
      description: meta.description,
      isPartOf: {
        '@id': `${siteUrl}/#website`
      },
      datePublished: dateModified,
      dateModified,
      inLanguage: 'en'
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteUrl}/`
        },
        ...(canonicalPath === '/'
          ? []
          : [{
            '@type': 'ListItem',
            position: 2,
            name: pageLabel(canonicalPath),
            item: canonical
          }])
      ]
    }
  ];

  if (canonicalPath === '/') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: homeFaqs.map(([questionKey, answerKey]) => ({
        '@type': 'Question',
        name: homeContent[questionKey],
        acceptedAnswer: {
          '@type': 'Answer',
          text: homeContent[answerKey]
        }
      }))
    });
  }

  return schemas;
}

export function PageHead({ meta, canonicalPath = '/' }) {
  const canonical = `${siteUrl}${canonicalPath}`;
  const schemas = buildJsonLd({ meta, canonicalPath, canonical });

  return (
    <Head>
      <title>{meta.title}</title>
      <meta name="viewport" content="user-scalable=no, width=device-width, initial-scale=1.0" />
      <meta name="referrer" content="no-referrer-when-downgrade" />
      <meta name="description" content={meta.description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Mathle" />
      <meta property="og:description" content={meta.description} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:image" content={`${siteUrl}/social-image.svg`} />
      <link rel="icon" href="/favicon.ico" title="Mathle favicon" />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" title="Mathle SVG favicon" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" title="Mathle Apple touch icon" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" title="Mathle 32x32 favicon" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" title="Mathle 16x16 favicon" />
      <link rel="manifest" href="/site.webmanifest" title="Mathle web app manifest" />
      <link rel="canonical" href={canonical} title={meta.title} />
      {schemas.map((schema) => (
        <script
          type="application/ld+json"
          key={schema['@type']}
          dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
        />
      ))}
    </Head>
  );
}

export function SiteNav() {
  return null;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <nav className="footer-row" aria-label="Footer">
          <a className="footer-link" href="/" title="Mathle home">
            {homeContent.footer.home}
          </a>
          <a className="footer-link" href="/about" title="About Mathle">
            About
          </a>
          <a className="footer-link" href="/contact-us" title="Contact Mathle">
            Contact US
          </a>
          <a className="footer-link" href="/changelog/" title="Mathle change log">
            {homeContent.footer.changelog}
          </a>
          <a className="footer-link" href="/privacy/" title="Mathle privacy policy">
            {homeContent.footer.privacy}
          </a>
          <a className="footer-link" href="/terms-of-service" title="Mathle terms of service">
            Terms of Service
          </a>
          <a className="footer-link" href="/sitemap" title="Mathle sitemap">
            Sitemap
          </a>
          <a className="footer-link" href="/robots.txt" title="Mathle robots.txt">
            Robots.txt
          </a>
        </nav>
        <nav className="footer-row" aria-label="Language options">
          <a className="footer-link footer-link-active" href="/" aria-current="page" title="Mathle in English">
            {homeContent.footer.english}
          </a>
        </nav>
        <p className="body-copy text-sm">
          {homeContent.footer.copyright}
        </p>
      </div>
    </footer>
  );
}

export default function SiteLayout({ children, meta, canonicalPath }) {
  return (
    <>
      <PageHead meta={meta} canonicalPath={canonicalPath} />
      <div className="site-shell">
        <SiteNav />
        {children}
        <SiteFooter />
      </div>
    </>
  );
}
