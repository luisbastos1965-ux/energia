import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ENERGIA — Dependência e Transição em Portugal",
  description:
    "Simulador sistémico mobile-first de dependência energética externa, choques internacionais e geotermia nos Açores.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Energia",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0a09",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-PT" className="dark">
      <body className="bg-stone-950 text-stone-100 antialiased selection:bg-amber-500/30">
        {children}
      </body>
    </html>
  );
}
