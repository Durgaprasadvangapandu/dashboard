/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "samsara-bucket-1.s3.ap-south-1.amazonaws.com",
      },
    ],
    unoptimized: true,
  },
};

module.exports = nextConfig;
