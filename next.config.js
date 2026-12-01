/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    // Apple and Google fetch these directly and expect JSON with no redirect.
    // The AASA file has no extension, so its type must be set explicitly.
    const json = [{ key: 'Content-Type', value: 'application/json' }];
    return [
      { source: '/.well-known/apple-app-site-association', headers: json },
      { source: '/.well-known/assetlinks.json', headers: json },
    ];
  },
};

module.exports = nextConfig;
