import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Админ панель бүхэлдээ нэвтэрсэн хэрэглэгчийн өгөгдлөөс хамаардаг тул
  // cacheComponents-ийг асаахгүй — хуудас бүр хүсэлт тутамд шинээр ачаална.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
