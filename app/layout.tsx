import type { Metadata } from "next";
import { AppI18nProvider } from "@/src/components/app-i18n-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevSniff Starter",
  description:
    "Next.js starter to design DevSniff, simulate the DevTools panel, and prepare the code generators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased notranslate"
      suppressHydrationWarning
      translate="no"
    >
      <body
        className="min-h-full flex flex-col notranslate"
        suppressHydrationWarning
      >
        <AppI18nProvider>{children}</AppI18nProvider>
      </body>
    </html>
  );
}
