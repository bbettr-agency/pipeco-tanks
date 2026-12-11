/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // All images are pre-generated static WebP (scripts/images, `npm run images`).
  // The custom loader guarantees nothing is ever sent to Vercel's /_next/image
  // optimiser, so no image-transformation allowance is used.
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.js",
  },
  // Variant filenames are content-hashed, so they can be cached forever.
  async headers() {
    return [
      {
        source: "/img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  // Canonical domain is the apex (pipecoza.com). Any request arriving on the
  // www host is permanently redirected to the apex. This only matches the
  // www.pipecoza.com host, so it has no effect on the *.vercel.app preview.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.pipecoza.com" }],
        destination: "https://pipecoza.com/:path*",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
