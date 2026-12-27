const { publicBuildSnapshot } = require('#identity-profile');

module.exports = {
  env: { TEA_IDENTITY_SNAPSHOT: publicBuildSnapshot(process.env) },
  reactStrictMode: true,
  // Turbopack bundles MUI's Emotion context. Bundle DocumentTheme's provider with it.
  // Webpack loads both from Node, so it must keep the provider external.
  transpilePackages: process.env.TURBOPACK ? ['@emotion/react'] : [],
  generateEtags: false,
  output: 'standalone',
  devIndicators: false,
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};
