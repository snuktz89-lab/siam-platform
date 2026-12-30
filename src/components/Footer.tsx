import Link from "next/link";
import { ShieldCheck, Sparkles, Upload } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#232A38] bg-[#080A0E]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-extrabold tracking-[0.24em] text-[#D4AF37]">
                SIAM
              </span>
              <span className="text-xs font-medium text-[#94A3B8]">สยาม</span>
              <span className="rounded border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#D4AF37]">
                MVP BETA
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#94A3B8]">
              แพลตฟอร์มจัดจำหน่ายเกมอินดี้ไทยและเกมยุคใหม่ที่พัฒนาด้วย AI-Assisted
              Workflow ทดลองเล่นผ่าน WebGL ได้ทันที และสนับสนุนนักพัฒนาไทยโดยตรงด้วยค่า GP
              เพียง 10–15%
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#232A38] bg-[#141821] px-2.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                รองรับ PromptPay QR
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#232A38] bg-[#141821] px-2.5 py-1">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                Zero-Budget Architecture
              </span>
            </div>
          </div>

          {/* Explore */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#F8FAFC]">
              สำรวจสโตร์
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#94A3B8]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#D4AF37]">
                  หน้าแรก (Discover)
                </Link>
              </li>
              <li>
                <Link
                  href="/?category=WebGL+Demo"
                  className="transition-colors hover:text-[#D4AF37]"
                >
                  ทดลองเล่น WebGL Demos
                </Link>
              </li>
              <li>
                <Link
                  href="/?category=Free"
                  className="transition-colors hover:text-[#D4AF37]"
                >
                  เกมอินดี้เล่นฟรี (Free Games)
                </Link>
              </li>
              <li>
                <Link
                  href="/library"
                  className="transition-colors hover:text-[#D4AF37]"
                >
                  คลังเกมของฉัน (Library)
                </Link>
              </li>
            </ul>
          </div>

          {/* Developers */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#F8FAFC]">
              สำหรับนักพัฒนาเกมไทย
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              เปิดรับเกมช่วง Beta โดยไม่มีค่าธรรมเนียมแรกเข้า (0 บาท) ส่งลิงก์ตัวเกมหรือ
              WebGL Build เพื่อขึ้นหน้าร้านได้ทันที
            </p>
            <Link
              href="/submit"
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-4 py-2 text-sm font-medium text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#0B0D12]"
            >
              <Upload className="h-4 w-4" />
              ส่งเกมเข้าร่วม Beta (GP 10–15%)
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#232A38] pt-6 text-xs text-[#94A3B8] sm:flex-row">
          <p>© {new Date().getFullYear()} SIAM (สยาม). Built for Thai Indie Developers.</p>
          <p>Next.js App Router • Tailwind CSS • Supabase Ready</p>
        </div>
      </div>
    </footer>
  );
}
