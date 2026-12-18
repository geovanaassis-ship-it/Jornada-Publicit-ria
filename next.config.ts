import type { NextConfig } from "next";

// Decisão: cacheComponents desligado. Todas as páginas dependem do usuário
// logado (cookies), então o cache por componente não traz ganho e exigiria
// envolver cada leitura de sessão em <Suspense>.
// Cabeçalhos de proteção do navegador: o site não pode ser embutido em outro
// (clickjacking), o navegador não adivinha tipos de arquivo, links externos não
// recebem o endereço completo e câmera/microfone/localização ficam desligados.
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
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
