import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  images: {
    // domains: ["jcepnppqeffvfmkdbghg.supabase.co"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "jcepnppqeffvfmkdbghg.supabase.co",
        // pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
