import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import { Toaster } from "sonner";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

// Pliant ирэх хүртэлх орлуулагч — зөвхөн гарчиг, тоон үзүүлэлтэд
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "REDLINE Admin",
  description: "REDLINE online store management system",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        {/* Доод баруун буланд — наалдмал topbar болон үйлдлийн товчийг далдлахгүй */}
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          offset={16}
          toastOptions={{
            classNames: {
              toast:
                "!rounded-[var(--radius-panel)] !border !shadow-[var(--shadow-pop)] !text-[13px]",
              title: "!font-medium",
              description: "!text-[12px]",
            },
          }}
        />
      </body>
    </html>
  );
}
