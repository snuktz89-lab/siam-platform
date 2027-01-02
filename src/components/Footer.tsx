import Link from "next/link";
import { Mail } from "lucide-react";
import { SupportCoffeeButton } from "@/components/SupportCoffeeButton";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-[#27272A] bg-[#09090B]">
      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand + Contact */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2">
              <img
                src="/images/siam-mark.png"
                alt=""
                aria-hidden="true"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <span className="text-lg font-extrabold uppercase tracking-[0.24em] text-[#F97316]">
                SIAM
              </span>
            </Link>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
              เว็บพอร์ทัลรวมเกมอินดี้ไทยและเกม AI-Assisted เล่นฟรีบนเบราว์เซอร์ได้ทันทีผ่าน WebGL
              และติดตามโปรเจกต์เกมไทยที่อยู่ระหว่างพัฒนา
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href="mailto:contact@siamgamehub.com"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:text-[#F97316]"
              >
                <Mail className="h-3.5 w-3.5 text-[#F97316]" />
                <span>contact@siamgamehub.com</span>
              </a>
              <SupportCoffeeButton variant="footer" />
            </div>
          </div>

          {/* Storefront Real Links */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#FAFAFA]">
              พอร์ทัล SIAM
            </h3>
            <nav className="mt-2.5 flex flex-col gap-1.5 text-xs text-[#A1A1AA]">
              <Link href="/" className="transition-colors hover:text-[#FAFAFA]">
                หน้าแรก
              </Link>
              <Link
                href="/?category=WebGL+Demo"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                เกมเล่นบนเว็บ
              </Link>
              <Link
                href="/?category=AI-Assisted"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                เกม AI
              </Link>
              <Link
                href="/?category=In+Development"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                อยู่ระหว่างพัฒนา
              </Link>
              <Link
                href="/library"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                คลังเกม
              </Link>
              <Link
                href="/submit"
                className="transition-colors hover:text-[#F97316]"
              >
                ส่งเกมขึ้นพอร์ทัล
              </Link>
            </nav>
          </div>

          {/* Community & Platform Links (Under Construction + Terms) */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#FAFAFA]">
              ชุมชนและนักพัฒนา
            </h3>
            <nav className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#A1A1AA]">
              <Link
                href="/under-construction?feature=ชุมชนผู้เล่นและนักพัฒนา"
                className="transition-colors hover:text-[#F97316]"
              >
                ชุมชน
              </Link>
              <Link
                href="/under-construction?feature=ข่าวสารและอัปเดตเกมไทย"
                className="transition-colors hover:text-[#F97316]"
              >
                ข่าวสารอัปเดต
              </Link>
              <Link
                href="/under-construction?feature=SIAM Desktop Launcher"
                className="transition-colors hover:text-[#F97316]"
              >
                ดาวน์โหลด Launcher
              </Link>
              <Link
                href="/under-construction?feature=คู่มือนักพัฒนาและ SDK"
                className="transition-colors hover:text-[#F97316]"
              >
                คู่มือนักพัฒนา
              </Link>
              <Link
                href="/under-construction?feature=ศูนย์รวมรีวิวผู้เล่น"
                className="transition-colors hover:text-[#F97316]"
              >
                หน้ารีวิวรวม
              </Link>
              <Link
                href="/terms"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                นโยบายคุ้มครองนักพัฒนา
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-start justify-between gap-2 border-t border-[#27272A]/80 pt-5 text-[11px] text-[#71717A] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SIAM (siamgamehub.com). Built for Thai Indie Developers.</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="mailto:contact@siamgamehub.com"
              className="transition-colors hover:text-[#F97316]"
            >
              ติดต่อ: contact@siamgamehub.com
            </a>
            <span>•</span>
            <Link href="/terms" className="transition-colors hover:text-[#FAFAFA]">
              ข้อตกลงและนโยบายคุ้มครองนักพัฒนา
            </Link>
            <span>•</span>
            <span>WebGL Free-to-Play • 0% GP Beta</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
