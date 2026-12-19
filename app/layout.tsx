import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Savor — Restaurant, beautifully managed",
  description:
    "A friendlier way to run your restaurant. Manage orders, tables, menus, and your team in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
