import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReviewReply — AI Review Responses for Local Businesses",
  description: "Turn negative reviews into loyal customers. AI-powered responses that sound human, save hours, and protect your reputation. $19/mo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
