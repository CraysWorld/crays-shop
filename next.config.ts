import type {NextConfig} from "next";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {unoptimized:true},
  transpilePackages: ["@phosphor-icons/react"],
  experimental: {cpus:1, webpackMemoryOptimizations:true}
};
export default config;
