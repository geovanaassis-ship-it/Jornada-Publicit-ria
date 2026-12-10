import type { NextConfig } from "next";

// Decisão: cacheComponents desligado. Todas as páginas dependem do usuário
// logado (cookies), então o cache por componente não traz ganho e exigiria
// envolver cada leitura de sessão em <Suspense>.
const nextConfig: NextConfig = {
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
