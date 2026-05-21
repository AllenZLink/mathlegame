import homeCopy from '../content/home.json';

const examples = [
  {
    messageKey: 'seo.exampleGreen',
    cells: ['2', '8', '+', '4', '7', '0', '7', '5'],
    colors: ['blank', 'blank', 'green', 'blank', 'blank', 'blank', 'blank', 'blank']
  },
  {
    messageKey: 'seo.exampleYellow',
    cells: ['6', '3', '-', '1', '8', '0', '4', '5'],
    colors: ['blank', 'blank', 'blank', 'yellow', 'blank', 'blank', 'blank', 'blank']
  },
  {
    messageKey: 'seo.exampleGray',
    cells: ['9', '2', '-', '1', '4', '0', '7', '8'],
    colors: ['blank', 'blank', 'blank', 'blank', 'gray', 'blank', 'blank', 'blank']
  }
];

const rules = [
  ['seo.howToPlayRule1Title', 'seo.howToPlayRule1'],
  ['seo.howToPlayRule2Title', 'seo.howToPlayRule2'],
  ['seo.howToPlayRule3Title', 'seo.howToPlayRule3'],
  ['seo.howToPlayRule4Title', 'seo.howToPlayRule4'],
  ['seo.howToPlayRule5Title', 'seo.howToPlayRule5']
];

const faqs = [
  ['seo.faqQuestion1', 'seo.faqAnswer1'],
  ['seo.faqQuestion2', 'seo.faqAnswer2'],
  ['seo.faqQuestion3', 'seo.faqAnswer3'],
  ['seo.faqQuestion4', 'seo.faqAnswer4'],
  ['seo.faqQuestion5', 'seo.faqAnswer5']
];

const exampleColorClasses = {
  blank: '',
  green: 'bg-green-300',
  yellow: 'bg-amber-400',
  gray: 'bg-gray-400'
};

function ExampleCell({ cell, color }) {
  return (
    <div className={`border flex justify-center items-center border-blue-300 ${exampleColorClasses[color]}`} style={{ height: '40px' }}>
      {cell}
    </div>
  );
}

export default function StaticSeoContent() {
  return (
    <main className="content-panel">
      <h1 className="page-title">{homeCopy['seo.heading']}</h1>
      <p className="body-copy mb-5">{homeCopy['seo.intro']}</p>
      <section className="mb-6">
        <h2 className="section-title">{homeCopy['seo.howToPlayHeading']}</h2>
        <p className="body-copy">{homeCopy['seo.howToPlay']}</p>
        <div className="how-to-list">
          {rules.map(([titleKey, bodyKey]) => (
            <div className="how-to-item" key={titleKey}>
              <h3>{homeCopy[titleKey]}</h3>
              <p>{homeCopy[bodyKey]}</p>
            </div>
          ))}
        </div>
        <div className="how-to-examples">
          <h3>{homeCopy['seo.examplesHeading']}</h3>
          {examples.map((example) => (
            <div className="how-to-example" key={example.messageKey}>
              <div className="example-equation" aria-label={`${example.cells.slice(0, 5).join('')} equals ${example.cells.slice(5).join('')}`}>
                {example.cells.slice(0, 5).map((cell, index) => (
                  <ExampleCell cell={cell} color={example.colors[index]} key={`${example.messageKey}-${index}`} />
                ))}
                <div className="example-equals">=</div>
                {example.cells.slice(5).map((cell, offset) => {
                  const index = offset + 5;
                  return <ExampleCell cell={cell} color={example.colors[index]} key={`${example.messageKey}-${index}`} />;
                })}
              </div>
              <p>{homeCopy[example.messageKey]}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mb-6">
        <h2 className="section-title">{homeCopy['seo.modesHeading']}</h2>
        <p className="body-copy">{homeCopy['seo.modes']}</p>
      </section>
      <section className="mb-6">
        <h2 className="section-title">{homeCopy['seo.faqHeading']}</h2>
        <div className="faq-list">
          {faqs.map(([questionKey, answerKey]) => (
            <div className="faq-item" key={questionKey}>
              <h3>{homeCopy[questionKey]}</h3>
              <p>{homeCopy[answerKey]}</p>
            </div>
          ))}
        </div>
      </section>
      <noscript>
        <p className="mt-6 rounded border border-blue-200 bg-blue-50 p-4">
          {homeCopy['seo.noscript']}
        </p>
      </noscript>
    </main>
  );
}
