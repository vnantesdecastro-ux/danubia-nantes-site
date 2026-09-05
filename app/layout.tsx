import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Danúbia Nantes Personalizados | Miniaturas e Canecas",
    template: "%s | Danúbia Nantes Personalizados",
  },
  description:
    "Miniaturas de carros personalizadas (Fuscas, Kombis) e canecas exclusivas. Produtos únicos com qualidade e cuidado especial.",
  openGraph: {
    title: "Danúbia Nantes Personalizados",
    description: "Miniaturas de carros e canecas personalizadas.",
    locale: "pt_BR",
    type: "website",
    images: [{ url: "/logo.svg", width: 64, height: 64, alt: "Danúbia Nantes Personalizados" }],
  },
  icons: {
    icon: "/logo.svg",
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
