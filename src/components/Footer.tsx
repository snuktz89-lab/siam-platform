import Link from "next/link";
import { SupportCoffeeButton } from "@/components/SupportCoffeeButton";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-[#27272A] bg-[#09090B]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <img
                src="/images/siam-mark.png"
                alt=""
                aria-hidden="true"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <span className="text-lg font-extrabold uppercase tracking-[0.24em] text-[#FF5A1F]">
                SIAM
              </span>
            </Link>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
              แพลตฟอร์มเกมอินดี้ไทยและเกมยุคใหม่ ทดลองเล่นบนเว็บได้ทันที และสนับสนุนผู้พัฒนาโดยตรงผ่าน PromptPay (0% GP ช่วงเปิดตัว)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A1A1AA]">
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
                href="/?category=Demo"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                เกมเดโม
              </Link>
              <Link href="/library" className="transition-colors hover:text-[#FAFAFA]">
                คลังเกม
              </Link>
              <Link href="/submit" className="transition-colors hover:text-[#FF5A1F]">
                ส่งเกม
              </Link>
              <Link href="/terms" className="transition-colors hover:text-[#FAFAFA]">
                นโยบายคุ้มครองนักพัฒนา
              </Link>
            </nav>

            <SupportCoffeeButton variant="footer" />
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[#27272A]/80 pt-5 text-[11px] text-[#71717A] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SIAM (สยาม). Built for Thai Indie Developers.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/terms" className="transition-colors hover:text-[#FAFAFA]">
              ข้อตกลงและนโยบายคุ้มครองนักพัฒนา
            </Link>
            <span>•</span>
            <span>0% GP Beta • PromptPay QR • WebGL Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
