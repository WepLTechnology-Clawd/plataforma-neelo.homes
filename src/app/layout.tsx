import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Neelo Payments",
  description: "Gestión de pagos para propiedades de Neelo Homes",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  applicationName: "Neelo Payments",
  authors: [{ name: "Neelo Homes" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1E3A5F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased bg-[var(--background)] text-[var(--neelo-navy)]`}>
        {children}
      </body>
    </html>
  );
}