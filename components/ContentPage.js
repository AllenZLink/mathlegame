import SiteLayout from './SiteLayout';

export default function ContentPage({ content, canonicalPath }) {
  return (
    <SiteLayout meta={content.meta} canonicalPath={canonicalPath}>
      <main className="content-panel">
        <header className="mb-6">
          <h1 className="page-title">{content.hero.title}</h1>
          <p className="body-copy">{content.hero.description}</p>
        </header>

        <div>
          {content.sections.map((section) => (
            <section className="mb-6" key={section.title}>
              <h2 className="section-title">{section.title}</h2>
              {section.body?.map((paragraph) => (
                <p className="body-copy mb-3" key={paragraph}>{paragraph}</p>
              ))}
              {section.links && (
                <ul className="body-copy list-disc space-y-2 pl-6">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} title={link.label}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </main>
    </SiteLayout>
  );
}
