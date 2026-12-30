import type { Metadata } from "next";
import Link from "next/link";
import {
  ExternalLink,
  CheckCircle2,
  Percent,
  Wallet,
  Globe,
  Sparkles,
  FileCheck2,
  ArrowLeft,
} from "lucide-react";

export const metadata: Metadata = {
  title: "ส่งเกมลงสโตร์ (0 บาท Beta) — SIAM",
  description:
    "เปิดรับสมัครเกมอินดี้ไทยและเกม AI-Assisted เข้าร่วมช่วง Beta ฟรีค่าแรกเข้า 0 บาท ส่วนแบ่ง GP เพียง 10–15%",
};

// Replace with your real Google Form URL before launch
const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf-SIAM-BETA-PLACEHOLDER/viewform";

export default function SubmitGamePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#D4AF37]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>กลับไปหน้าสโตร์</span>
      </Link>

      {/* Hero Header */}
      <section className="mt-5 overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#141821] via-[#171C28] to-[#0E121B] p-7 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-3 py-1 text-xs font-semibold text-[#D4AF37]">
          <Sparkles className="h-3.5 w-3.5" />
          0-BAHT BETA LAUNCH PROGRAM
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
          วางขายเกมอินดี้ของคุณบน{" "}
          <span className="text-[#D4AF37]">SIAM</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          เราสร้างทางเลือกใหม่ให้สตูดิโออิสระ นักพัฒนาเดี่ยว (Solo Dev) และทีมพัฒนาเกม
          AI-Assisted ในไทย เข้าถึงผู้เล่นได้ง่ายขึ้นโดยไม่ต้องแบกรับค่าแรกเข้าหลักพันบาท
          และไม่ต้องถูกหักส่วนแบ่งสูงถึง 30%
        </p>

        {/* Key Value Stats */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#232A38] bg-[#0B0D12]/80 p-4">
            <Wallet className="h-5 w-5 text-[#D4AF37]" />
            <p className="mt-3 text-2xl font-bold text-[#F8FAFC]">฿0</p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              ค่าธรรมเนียมแรกเข้าช่วง Beta (เทียบกับ ~$100 บนสโตร์ต่างประเทศ)
            </p>
          </div>
          <div className="rounded-xl border border-[#232A38] bg-[#0B0D12]/80 p-4">
            <Percent className="h-5 w-5 text-[#D4AF37]" />
            <p className="mt-3 text-2xl font-bold text-[#D4AF37]">10–15% GP</p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              นักพัฒนารับรายได้สุทธิ 85–90% โอนจ่ายรอบสั้นผ่านบัญชีไทย / PromptPay
            </p>
          </div>
          <div className="rounded-xl border border-[#232A38] bg-[#0B0D12]/80 p-4">
            <Globe className="h-5 w-5 text-emerald-400" />
            <p className="mt-3 text-2xl font-bold text-[#F8FAFC]">WebGL Demo</p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              รองรับการฝังเดโมเล่นผ่านเบราว์เซอร์ ช่วยเพิ่มอัตราการตัดสินใจซื้อได้จริง
            </p>
          </div>
        </div>

        {/* Primary External Google Form CTA */}
        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <a
            href={GOOGLE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3.5 text-sm font-bold text-[#0B0D12] shadow-lg shadow-[#D4AF37]/20 transition-colors hover:bg-[#E5C158]"
          >
            <span>ส่งข้อมูลเกมผ่าน Google Form</span>
            <ExternalLink className="h-4 w-4" />
          </a>
          <span className="text-xs text-[#94A3B8]">
            ใช้เวลากรอกประมาณ 3 นาที • ทีมงานตรวจสอบและติดต่อกลับภายใน 48 ชม.
          </span>
        </div>
      </section>

      {/* Checklist & Process */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[#232A38] bg-[#141821] p-6">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="text-lg font-bold text-[#F8FAFC]">
              สิ่งที่ต้องเตรียมก่อนกรอกฟอร์ม
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-[#CBD5E1]">
            {[
              "ภาพ Key Art อัตราส่วน 16:9 (แนะนำ 1920×1080 px) และภาพ Screenshot 2–4 ภาพ",
              "ลิงก์ไฟล์ตัวเกม Windows (.zip / .exe) บน Google Drive, Cloudflare R2 หรือ itch.io",
              "ลิงก์ WebGL Demo Build (ถ้ามี — จะได้รับป้าย WebGL และพื้นที่โปรโมตพิเศษ)",
              "คำอธิบายเกมภาษาไทย ข้อมูลผู้พัฒนา ราคาขาย (บาท) และนโยบายการเปิดเผย AI-Assisted (ถ้ามี)",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#232A38] bg-[#141821] p-6">
          <h2 className="text-lg font-bold text-[#F8FAFC]">
            ขั้นตอนการขึ้นหน้าร้านช่วง Zero-Budget Beta
          </h2>
          <ol className="mt-4 space-y-4">
            {[
              {
                step: "01",
                title: "ส่งลิงก์เกมและ Key Art ผ่าน Google Form",
                desc: "ในช่วง Beta เราใช้ระบบคัดกรองแบบ Manual เพื่อลดต้นทุนเซิร์ฟเวอร์และคงค่า GP ให้ต่ำที่สุด",
              },
              {
                step: "02",
                title: "ทีมงานทดสอบไฟล์และจัดทำหน้าร้านให้ฟรี",
                desc: "ตรวจสอบความปลอดภัยไฟล์เบื้องต้น ปรับแต่งหน้าร้านพร้อมปุ่ม PromptPay และ WebGL Modal",
              },
              {
                step: "03",
                title: "เปิดขายและรับรายงานยอดขายโปร่งใส",
                desc: "สรุปยอดสั่งซื้อและโอนส่วนแบ่ง 85–90% ตรงเข้าบัญชีนักพัฒนาทุกวันที่ 1 และ 16 ของเดือน",
              },
            ].map((row) => (
              <li key={row.step} className="flex gap-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#0B0D12] font-mono text-xs font-bold text-[#D4AF37]">
                  {row.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#F8FAFC]">
                    {row.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    {row.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
