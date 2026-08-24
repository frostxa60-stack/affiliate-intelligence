/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  images: {
    remotePatterns: [
      { hostname: 'cf.shopee.co.id' },
      { hostname: 'assets.tokopedia.net' },
      { hostname: 'p16-sign-va.tiktokcdn.com' },
      { hostname: 'p16-va.tiktokcdn.com' },
    ],
  },
};

module.exports = nextConfig;