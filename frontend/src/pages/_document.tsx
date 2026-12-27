import { randomBytes } from 'node:crypto';
import Document, { Head, Html, Main, NextScript, type DocumentContext } from 'next/document';

export default class TeaDocument extends Document<{ nonce: string }> {
  static async getInitialProps(ctx: DocumentContext) {
    const nonce = randomBytes(16).toString('base64');
    const renderPage = ctx.renderPage;
    ctx.renderPage = () =>
      renderPage({
        enhanceApp: (App) =>
          function WithStyles(props) {
            return <App {...{ ...props, styleNonce: nonce }} />;
          },
      });
    const initial = await Document.getInitialProps(ctx);
    ctx.res?.setHeader('X-Tea-Style-Nonce', nonce);
    ctx.res?.setHeader('Cache-Control', 'private, no-store');

    return { ...initial, nonce };
  }

  render() {
    return (
      <Html data-tea-api={process.env.TEA_API_VERSION === 'v1' ? 'v1' : 'v2'}>
        <Head nonce={this.props.nonce} />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
