/** @type {import('next').NextConfig} */
const nextConfig = {
  // StrictMode double-mounts components in dev (mount → unmount → mount),
  // which forces Three.js scenes to initialize TWICE on every page load —
  // doubling the slowest part of the hero reveal. Off for dev perf.
  reactStrictMode: false,
};
export default nextConfig;
