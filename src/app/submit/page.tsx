import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowLeft, Shield, Mail } from "lucide-react";
import { SupportCoffeeButton } from "@/components/SupportCoffeeButton";
import { SubmitGameForm } from "@/components/SubmitGameForm";

export const metadata: Metadata = {
  title: "ส่งเกมขึ้นพอร์ทัล — SIAM",
  description:
    "เปิดรับเกมอินดี้ไทยและเกม AI-Assisted แบบ WebGL เล่นฟรีบนเว็บ (รองรับ In-Game Purchases) ค่าแรกเข้า 0 บาท และ 0% GP ช่วงเปิดตัว",
};

export default function SubmitGamePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>หน้าแรก</span>
      </Link>

      {/* Compact Developer Hero */}
      <section className="mt-4 rounded-[2px] border-l-2 border-[#FF5A1F] bg-[#121215] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF5A1F]">
              BETA LAUNCH PROGRAM
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
              นำเกม WebGL ของคุณขึ้นพอร์ทัล{" "}
              <span className="text-[#FF5A1F]">SIAM</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
              พื้นที่สำหรับนักพัฒนาอิสระและทีมพัฒนาเกม AI-Assisted ในไทย
              ให้ผู้เล่นกดเข้าเล่นฟรีบนเบราว์เซอร์ได้ทันที รองรับทั้งเกมฟรี 100%
              และเกมที่มีระบบซื้อขายภายในเกม (In-Game Purchases)
            </p>
          </div>
          <div className="shrink-0">
            <SupportCoffeeButton variant="submit" />
          </div>
        </div>

        {/* Key Numbers */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-[2px] bg-[#09090B] p-4">
            <p className="text-2xl font-bold tabular-nums text-[#FAFAFA]">฿0</p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              ค่าธรรมเนียมแรกเข้าช่วง Beta
            </p>
          </div>
          <div className="rounded-[2px] bg-[#09090B] p-4">
            <p className="text-2xl font-bold tabular-nums text-[#FF5A1F]">
              0% GP
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              ช่วงเปิดตัว นักพัฒนารับเต็ม 100% ผ่านบัญชีไทย
            </p>
          </div>
          <div className="rounded-[2px] bg-[#09090B] p-4">
            <p className="text-2xl font-bold text-[#FAFAFA]">WebGL</p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              เล่นฟรีบนเบราว์เซอร์ทันที ไม่ต้องติดตั้ง
            </p>
          </div>
        </div>

        {/* Developer Protection Summary Banner */}
        <div className="mt-5 flex flex-col justify-between gap-2 rounded-[2px] border border-[#27272A] bg-[#09090B] px-4 py-3 text-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-[#D4D4D8]">
            <Shield className="h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" />
            <span>
              ไม่นำผลงานไปฝึก AI · รับเฉพาะไฟล์ Build พร้อมเล่น · สแกนความปลอดภัยทุกเกมก่อนเผยแพร่
            </span>
          </div>
          <Link
            href="/terms"
            className="shrink-0 font-semibold text-[#FF5A1F] hover:underline"
          >
            อ่านนโยบายคุ้มครองนักพัฒนา →
          </Link>
        </div>
      </section>

      {/* Built-in Direct Submission Form -> Supabase `public.games` (status = 'pending') */}
      <SubmitGameForm />

      {/* Two-Column Checklist & Steps */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-[2px] bg-[#121215] p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
            สิ่งที่แนะนำให้เตรียม
          </h2>
          <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
            {[
              "ภาพ Key Art อัตราส่วน 16:9 (แนะนำ 1920×1080) และ Screenshot 2–4 ภาพ",
              "ลิงก์ WebGL Build ที่เปิดเล่นได้ทันที (เช่น itch.io, Cloudflare Pages, Vercel)",
              "คำอธิบายเกมภาษาไทย และแจ้งชัดเจนหากมีระบบซื้อขายภายในเกม (In-Game Purchases)",
              "ไม่มีข้อผูกมัด — หากอยากช่วยแบ่งเบาค่าเซิร์ฟเวอร์ สามารถร่วมเลี้ยงกาแฟทีมพัฒนาได้ตามสมัครใจ",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[2px] bg-[#121215] p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
            ขั้นตอนการขึ้นพอร์ทัล
          </h2>
          <ol className="mt-3.5 space-y-3.5">
            {[
              {
                step: "01",
                title: "กรอกฟอร์มด้านบนและกดส่งเกม",
                desc: "ข้อมูลเกมจะส่งตรงเข้าคิวรอตรวจสอบบนระบบ SIAM ทันที (ยังไม่แสดงสาธารณะ)",
              },
              {
                step: "02",
                title: "ทีมงานตรวจสอบลิงก์และความปลอดภัย",
                desc: "ทดสอบการเปิดเล่นบนเบราว์เซอร์และตรวจสอบความเรียบร้อยของภาพปกภายใน 48 ชม.",
              },
              {
                step: "03",
                title: "อนุมัติและเปิดให้ผู้เล่นไทยเข้าเล่นฟรีทันที",
                desc: "เกมขึ้นแสดงบนหน้าแรก SIAM ทันที หากเกมมีระบบซื้อขายในเกม รายได้ 100% เป็นของนักพัฒนา",
              },
            ].map((row) => (
              <li key={row.step} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-[#09090B] font-mono text-[11px] font-bold text-[#FF5A1F]">
                  {row.step}
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-[#FAFAFA] sm:text-sm">
                    {row.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {row.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Direct Developer Contact Strip */}
      <section className="mt-4 flex flex-col items-start justify-between gap-2 rounded-[2px] border border-[#27272A] bg-[#09090B] px-5 py-3.5 text-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-[#A1A1AA]">
          <Mail className="h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" />
          <span>
            มีคำถาม ต้องการอัปเดตข้อมูลเกม หรือประสานงานกับทีมงาน SIAM ติดต่อได้ที่:
          </span>
        </div>
        <a
          href="mailto:contact@siamgamehub.com"
          className="shrink-0 font-mono font-semibold text-[#FF5A1F] hover:underline"
        >
          contact@siamgamehub.com
        </a>
      </section>
    </div>
  );
}
