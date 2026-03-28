import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevSniff Starter",
  description:
    "Starter Next.js pour concevoir l'n DevSniff, simuler le panneau DevTools et préparer les générateurs de code.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
