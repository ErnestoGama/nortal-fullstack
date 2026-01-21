import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conway's Game of Life",
  description: "Interactive Conway's Game of Life simulator with persistent state storage",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
