import type { Metadata } from "next";
import { RootHtml } from "../_shared/root-html";

export const metadata: Metadata = {
  title: { default: "Bombay Babu", template: "%s | Bombay Babu" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/apple-icon.png", sizes: "180x180" },
  },
};

export default function SpanishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootHtml locale="es">{children}</RootHtml>;
}
