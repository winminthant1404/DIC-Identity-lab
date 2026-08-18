import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DID + VC Learning Issuer",
  description: "Issue and verify a learning credential",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

