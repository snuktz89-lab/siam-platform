import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield, Ban, PackageCheck, ScanSearch, Flag } from "lucide-react";

export const metadata: Metadata = {
  title: "นโยบายคุ้มครองนักพัฒนาและข้อตกลงการใช้งาน — SIAM",
  description:
    "หลักการคุ้มครองสิทธิ์นักพัฒนาเกมไทยบน SIAM: ไม่นำผลงานไปฝึก AI, รับเฉพาะไฟล์ Build พร้อมเล่น, ตรวจสอบไวรัสทุกเกม และช่องทางแจ้งลบเนื้อหาละเมิดลิขสิทธิ์",
};

const PROTECTIONS = [
  {
    code: "01",
    icon: Ban,
    title: "ห้ามนำผลงานไปฝึก AI",
    subtitle: "No Platform AI Training",
    body: "SIAM ให้คำมั่นสัญญาว่าจะไม่นำไฟล์ตัวเกม งานศิลป์ Key Art ภาพหน้าจอ โค้ด เสียงประกอบ บทสนทนา หรือ Prompt ใดๆ ที่นักพัฒนาส่งขึ้นแพลตฟอร์มไปใช้ฝึกสอน (Train) ปรับแต่ง (Fine-tune) หรือส่งต่อให้ระบบ AI ของบุคคลที่สามโดยเด็ดขาด นอกจากนี้แพลตฟอร์มยังติดตั้งกฎ robots.txt เพื่อปิดกั้น AI Scrapers จากการดึงข้อมูลหน้าร้านและภาพอาร์ตเวิร์ก",
  },
  {
    code: "02",
    icon: PackageCheck,
    title: "รับเฉพาะไฟล์ Build พร้อมเล่นเท่านั้น",
    subtitle: "Compiled Builds Only",
    body: "SIAM ไม่ร้องขอและไม่จัดเก็บซอร์สโค้ดหรือไฟล์โปรเจกต์ต้นฉบับ (เช่น โปรเจกต์ Unity, Godot, Unreal หรือไฟล์ PSD/Blender) นักพัฒนาส่งเฉพาะไฟล์ที่คอมไพล์พร้อมเล่นสำหรับผู้ใช้งาน (.exe, .zip หรือ WebGL Build) โดยลิขสิทธิ์และทรัพย์สินทางปัญญาทั้งหมดยังคงเป็นของนักพัฒนา 100%",
  },
  {
    code: "03",
    icon: ScanSearch,
    title: "ตรวจสอบความปลอดภัยและสแกนไวรัสทุกเกม",
    subtitle: "Virus & Safety Review",
    body: "เกมทุกชิ้นและทุกอัปเดตที่ส่งเข้าร่วมแพลตฟอร์มจะผ่านการตรวจสอบไฟล์โดยทีมงานและสแกนหามัลแวร์/ไวรัสก่อนเปิดเผยแพร่จริง เพื่อสร้างความมั่นใจให้ผู้เล่นไทยและปกป้องชื่อเสียงของนักพัฒนาในคอมมูนิตี้",
  },
  {
    code: "04",
    icon: Flag,
    title: "แจ้งลบผลงานหรือการละเมิดลิขสิทธิ์",
    subtitle: "Takedown & Copyright Report",
    body: "หากพบการแอบอ้างสิทธิ์ การนำเกมหรือทรัพย์สินทางปัญญาไปเผยแพร่โดยไม่ได้รับอนุญาต หรือเนื้อหาที่ผิดกฎหมาย เจ้าของลิขสิทธิ์สามารถส่งหลักฐานยืนยันความเป็นเจ้าของมายังทีมงานเพื่อขอระงับการแสดงผลทันที ทีมงานจะตรวจสอบและดำเนินการถอดถอนภายใน 24 ชั่วโมง",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>สำรวจ</span>
      </Link>

      {/* Header */}
      <section className="mt-4 rounded-[2px] border-l-2 border-[#FF5A1F] bg-[#121215] p-6">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FF5A1F]">
          <Shield className="h-3.5 w-3.5" />
          <span>DEVELOPER PROTECTION &amp; TERMS</span>
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
          นโยบายคุ้มครองนักพัฒนาและข้อตกลงการใช้งาน
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          SIAM (สยาม) สร้างขึ้นเพื่อสนับสนุนนักพัฒนาเกมอิสระไทยอย่างโปร่งใส
          ต่อไปนี้คือมาตรฐานการคุ้มครองผลงานและความปลอดภัยที่บังคับใช้กับทุกเกมบนแพลตฟอร์ม
        </p>
      </section>

      {/* 4 Core Trust & Protection Pillars */}
      <div className="mt-5 space-y-3">
        {PROTECTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <section
              key={item.code}
              className="rounded-[2px] bg-[#121215] p-5"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-[#09090B] text-[#FF5A1F]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-mono text-xs font-bold text-[#FF5A1F]">
                      {item.code}
                    </span>
                    <h2 className="text-sm font-bold text-[#FAFAFA] sm:text-base">
                      {item.title}
                    </h2>
                    <span className="text-xs text-[#71717A]">
                      ({item.subtitle})
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
                    {item.body}
                  </p>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Takedown Contact & Usage Terms */}
      <section className="mt-5 rounded-[2px] border border-[#27272A] bg-[#09090B] p-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA]">
          ช่องทางแจ้งลบเนื้อหาและติดต่อทีมงาน (Takedown / Abuse Contact)
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
          สำหรับคำขอถอดถอนเกมที่ละเมิดลิขสิทธิ์ (DMCA / Copyright Takedown)
          การรายงานไฟล์ต้องสงสัย หรือคำถามเกี่ยวกับเงื่อนไขการใช้งานช่วง Beta
          กรุณาติดต่อทีมงานพร้อมแนบลิงก์หน้าเกมและหลักฐานยืนยันสิทธิ์ที่:
        </p>
        <div className="mt-3 flex flex-col gap-2 rounded-[2px] bg-[#121215] p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[#A1A1AA]">อีเมลฝ่ายคุ้มครองสิทธิ์: </span>
            <a
              href="mailto:trust@siam-platform.example?subject=%5BTakedown%20Request%5D%20SIAM%20Platform"
              className="font-mono font-semibold text-[#FF5A1F] hover:underline"
            >
              trust@siam-platform.example
            </a>
          </div>
          <span className="text-[11px] text-[#71717A]">
            ระยะเวลาตอบกลับและระงับเบื้องต้น: ภายใน 24 ชม.
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-4">
          <p className="text-[11px] text-[#71717A]">
            อัปเดตล่าสุด: ธันวาคม 2026 · SIAM (สยาม) Beta
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/submit"
              className="rounded-[2px] bg-[#FF5A1F] px-4 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810]"
            >
              ส่งเกมลงสโตร์
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
