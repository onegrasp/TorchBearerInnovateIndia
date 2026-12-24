import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: "Torchbearer Innovate India — Your ideas can shape India's future", template: "%s · Torchbearer Innovate India" },
  description:
    "An innovation and entrepreneurship ecosystem by OneGrasp. Present your idea at YGIC, build it with the Torchbearer Programme, and connect with investors, institutions and industry partners.",
};

export const viewport: Viewport = { themeColor: "#0a1f44" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={poppins.variable}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-primary">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
