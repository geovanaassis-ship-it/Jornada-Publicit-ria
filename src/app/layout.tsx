import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { default: "Uma Jornada Publicitária", template: "%s · Uma Jornada Publicitária" },
  description: "Gestão do TCC de Publicidade e Propaganda da equipe Baly.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#eaf2f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${atkinson.variable} h-full`}>
      <body className="min-h-full">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            classNames: {
              toast: "!bg-surface !text-ink !border-line !font-sans",
            },
          }}
        />
      </body>
    </html>
  );
}
