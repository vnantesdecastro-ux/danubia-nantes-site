import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";
import { getSiteUrl } from "@/lib/format";
import { STORE_NAME } from "@/lib/brand";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: STORE_NAME,
  title: {
    default: `${STORE_NAME} | Miniaturas e Canecas`,
    template: `%s | ${STORE_NAME}`,
  },
  description:
    "Miniaturas de carros personalizadas (Fuscas, Kombis) e canecas exclusivas. Produtos únicos com qualidade e cuidado especial.",
  alternates: { canonical: "/" },
  openGraph: {
    title: STORE_NAME,
    description: "Miniaturas de carros e canecas personalizadas.",
    locale: "pt_BR",
    type: "website",
    siteName: STORE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: STORE_NAME,
    description: "Miniaturas de carros e canecas personalizadas.",
  },
  appleWebApp: {
    capable: true,
    title: STORE_NAME,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/logo-icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#9a3412",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${fraunces.variable} antialiased min-h-screen flex flex-col`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#1c1917",
              color: "#fffaf5",
              borderRadius: "999px",
              padding: "10px 16px",
            },
          }}
        />
      </body>
    </html>
  );
}
