import { PageHead, SiteFooter } from './SiteLayout';

export default function StaticPageLayout({ children, meta, canonicalPath }) {
  return (
    <>
      <PageHead meta={meta} canonicalPath={canonicalPath} />
      <div className="site-shell">
        <main className="content-panel">{children}</main>
        <SiteFooter />
      </div>
    </>
  );
}
