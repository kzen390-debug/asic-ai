import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ASIC-AI | Real-Time Chat & Tasks",
  description:
    "Cross-platform real-time chat and task sync powered by Firebase Firestore and Descope/Composio scoped auth.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
