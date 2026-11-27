import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Canadian Resume AI — Canadian-style CV builder",
  description: "Create a tailored Canadian-style resume and cover letter in English or French. Export to PDF and Word.",
  applicationName: "Canadian Resume AI"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}