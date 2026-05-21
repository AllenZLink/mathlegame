import StaticPageLayout from '../components/StaticPageLayout';
import content from '../content/changelog.json';

export default function ChangeLog() {
  return (
    <StaticPageLayout meta={content.meta} canonicalPath="/changelog/">
      <h1 className="page-title">{content.heading}</h1>
      <p className="body-copy mb-8">
        {content.intro}
      </p>
      <section className="mb-8">
        <h2 className="section-title">{content['release.heading']}</h2>
        <ul className="body-copy list-disc space-y-2 pl-6">
          {content['release.items'].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="section-title">{content['reconstruction.heading']}</h2>
        <p className="body-copy">
          {content['reconstruction.body']}
        </p>
      </section>
    </StaticPageLayout>
  );
}
