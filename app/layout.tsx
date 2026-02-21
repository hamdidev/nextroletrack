import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const interSans = Inter({
  variable: "--font-inter-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: "NextRoleTrack - Intelligent Job Tracking",
  description: "A smart SaaS job tracking application powered by Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${interSans.variable}  antialiased`}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
