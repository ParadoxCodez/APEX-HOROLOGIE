/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        formats: ["image/webp"],
        domains: ["images.unsplash.com"], // ✅ Allow Unsplash
    },
    compress: true,
    reactStrictMode: true,
    swcMinify: true,
};

export default nextConfig;
