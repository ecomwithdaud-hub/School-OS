/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@school-os/shared-types',
    '@school-os/rbac',
    '@school-os/validation',
    '@school-os/i18n',
    '@school-os/ui-tokens',
  ],
  reactStrictMode: true,
};

export default nextConfig;
