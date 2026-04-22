import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Wish AI - Trợ lý thông minh",
  description: "Ứng dụng chat AI thông minh powered by Pollinations AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className={`${inter.className} bg-chatbg text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
