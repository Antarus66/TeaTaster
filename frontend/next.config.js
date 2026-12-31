const { publicBuildSnapshot } = require('#identity-profile');

module.exports = {
  env: { TEA_IDENTITY_SNAPSHOT: publicBuildSnapshot(process.env) },
  reactStrictMode: true,
  // Turbopack bundles MUI's Emotion context. Bundle DocumentTheme's provider with it.
  // Webpack loads both from Node, so it must keep the provider external.
  transpilePackages: process.env.TURBOPACK ? ['@emotion/react'] : [],
  generateEtags: false,
  async headers() {
    return [
      {
        source: '/account/:page(verify-email|password-reset)',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Cache-Control', value: 'private, no-store' },
        ],
      },
    ];
  },
  // Shared links contain credentials, including Pages Router data paths.
  logging: { incomingRequests: { ignore: [/\/share\//, /\/public\/tastings\//] } },
  output: 'standalone',
  devIndicators: false,
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};
