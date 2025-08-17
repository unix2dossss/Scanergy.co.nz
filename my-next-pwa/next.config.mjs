import withPWA from 'next-pwa';

const withPWACfg = withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
});

export default withPWACfg({
  reactStrictMode: true,
});
