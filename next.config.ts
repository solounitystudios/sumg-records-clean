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
      {source:"/admin/youtube/:path*",destination:"/admin/producer-lab",permanent:false},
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
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/61/30/8b/61308b65-c8a6-3d5d-afef-07c45e6eafeb/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/f3/0c/ea/f30cead1-e1d2-846b-875a-022484da6d4c/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/ed/c9/65/edc965a5-dcc7-5da9-249f-053f9f37f347/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/a0/68/f3/a068f38b-7826-4e8d-d64c-282524fba46a/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/56/cb/0d/56cb0d8c-2826-8f52-15fe-3c6a1b0f74fa/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/93/e4/f1/93e4f1a1-b61d-f254-6cff-a15aa75abeac/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/bb/ef/f0/bbeff054-b31c-7de9-cc5a-e8df3e2f82c4/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/b2/6a/a8/b26aa801-7797-ff50-8afc-f53da2bcb16f/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/4b/09/fd/4b09fd43-a020-661b-73b0-67ca111d5ba1/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/aa/e9/5b/aae95b74-bde8-d669-76f6-27538e84a31f/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/ae/f1/1a/aef11aec-5ecf-2958-da30-249e4a717be9/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/37/8f/dc/378fdcee-5c98-0bce-d959-3b957cd76025/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/fa/7a/4e/fa7a4e6d-f0fb-6bcf-f017-6737c8b5e5f2/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/7b/bc/ab/7bbcabea-0cf6-de09-d5af-c4cd86181398/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/e7/a6/08/e7a60892-1e20-788e-08a9-5900d5d14d12/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/0d/db/25/0ddb25b8-5ed6-fdf4-183b-7aec649dbb3d/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/4d/3d/35/4d3d3505-28d2-a967-9e0f-812568a43625/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/0f/6c/93/0f6c933c-1a81-e6ad-23f6-f99962bc8a42/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/a2/c5/7c/a2c57c46-12d5-b441-5da2-35fbf47dc40d/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/d9/11/60/d91160b8-df86-c02e-0f2f-54744a08e6c4/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/27/f6/18/27f618f0-6868-fbc1-812d-0833258627b0/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music211/v4/98/05/52/980552cd-e29a-ac68-06d8-f2ae0094c10d/artwork.jpg/1000x1000bb.jpg", search: "" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com", pathname: "/image/thumb/Music221/v4/c4/3f/41/c43f41f0-f66e-5d43-a83d-6176597cdd9d/artwork.jpg/1000x1000bb.jpg", search: "" },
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
