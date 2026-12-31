import type { Metadata } from "next";
import { Noto_Sans_Thai, Prompt } from "next/font/google";
import { StoreProvider } from "@/components/StoreProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WebGLDemoModal } from "@/components/WebGLDemoModal";
import { SupportModal } from "@/components/SupportModal";
import { AuthModal } from "@/components/AuthModal";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-prompt",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-thai",
  display: "swap",
});

const SITE_URL = "https://www.siamgamehub.com";
const SITE_TITLE = "SIAM (สยาม) — พอร์ทัลรวมเกมอินดี้ไทยเล่นฟรีบนเว็บ (WebGL)";
const SITE_DESCRIPTION =
  "SIAM (สยาม) เว็บพอร์ทัลรวมเกมอินดี้ไทยและเกม AI-Assisted เล่นฟรีบนเบราว์เซอร์ได้ทันทีผ่าน WebGL ไม่ต้องติดตั้ง (Free-to-Play / In-Game Purchases)";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "SIAM (สยาม)",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/images/og-siam.png",
        width: 1200,
        height: 630,
        alt: "SIAM (สยาม) — พอร์ทัลเกมอินดี้ไทยเล่นฟรีบนเว็บ (WebGL)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/og-siam.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} ${notoSansThai.variable} dark`}>
      <body className="flex min-h-screen flex-col bg-[#09090B] text-[#FAFAFA] antialiased selection:bg-[#FF5A1F]/30 selection:text-[#FAFAFA]">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WebGLDemoModal />
          {/* PromptPayModal paused in WebGL Free-to-Play portal mode (preserved in src/components/PromptPayModal.tsx) */}
          <SupportModal />
          <AuthModal />
        </StoreProvider>
      </body>
    </html>
  );
}
