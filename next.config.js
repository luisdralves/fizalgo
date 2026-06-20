/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained server bundle for the Docker runtime.
  output: 'standalone',
};

module.exports = nextConfig;
