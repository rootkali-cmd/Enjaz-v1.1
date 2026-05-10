import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/features/auth/providers";

export const metadata: Metadata = {
  title: "ENJAZ | سوّق مشروعك كل يوم في دقائق",
  description: "منصة ذكاء اصطناعي لتوليد محتوى تسويقي عربي للمشاريع الصغيرة والمتوسطة",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
