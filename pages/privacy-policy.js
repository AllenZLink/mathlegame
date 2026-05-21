import StaticPageLayout from '../components/StaticPageLayout';
import content from '../content/privacy.json';

export default function PrivacyPolicy() {
  return (
    <StaticPageLayout meta={content.meta} canonicalPath="/privacy/">
      <h1 className="page-title">{content.heading}</h1>
      <p className="body-copy mb-6">
        {content.intro}
      </p>
      <section className="mb-6">
        <h2 className="section-title">{content['localStorage.heading']}</h2>
        <p className="body-copy">
          {content['localStorage.body']}
        </p>
      </section>
      <section className="mb-6">
        <h2 className="section-title">{content['analytics.heading']}</h2>
        <p className="body-copy">
          {content['analytics.body']}
        </p>
      </section>
      <section className="mb-6">
        <h2 className="section-title">{content['ads.heading']}</h2>
        <p className="body-copy">
          {content['ads.body']}
        </p>
      </section>
      <section>
        <h2 className="section-title">{content['contact.heading']}</h2>
        <p className="body-copy">
          {content['contact.body']}
        </p>
      </section>
    </StaticPageLayout>
  );
}
