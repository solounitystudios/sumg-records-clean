import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const headers = [
      { key: "Cache-Control", value: "private, no-store" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    return ["/login", "/reset-password", "/auth/:path*", "/admin/:path*", "/dashboard/:path*"]
      .map(source => ({ source, headers }));
  },
  async redirects() {
    return [
      {source:"/artists/mar-rick",destination:"/artists/marrick",permanent:true},
      {source:"/artists/:persona(yosin|jayno)",destination:"/artists",permanent:false},
      {source:"/press",destination:"/contact?subject=Press%20Inquiry",permanent:false},
      {source:"/publishing",destination:"/contact?subject=Publishing%20Inquiry",permanent:false},
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "110mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/4b/09/fd/4b09fd43-a020-661b-73b0-67ca111d5ba1/artwork.jpg/800x800bb.jpg", search: "" },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "i.scdn.co",
        pathname: "/image/**",
      },
    ],
  },
};

export default nextConfig;
