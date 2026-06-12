/** @type {import('next').NextConfig} */
const nextConfig = {
  // Card images load from external CDNs via plain <img>, so no image config needed.
  // Keep stylistic lint out of the production build; type-checking still runs.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
