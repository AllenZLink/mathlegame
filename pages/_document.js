import Document, { Html, Head, Main, NextScript } from 'next/document';

export default class MathleDocument extends Document {
  render() {
    return (
      <Html className="theme-dark" style={{ colorScheme: 'dark' }}>
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
