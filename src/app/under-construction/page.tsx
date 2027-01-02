import type { Metadata } from "next";
import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Construction, Mail, Send } from "lucide-react";
import { UnderConstructionTitle } from "@/components/UnderConstructionTitle";

export const metadata: Metadata = {
  title: "กำลังอยู่ระหว่างพัฒนา (Under Construction) — SIAM",
  description:
    "ฟีเจอร์นี้กำลังอยู่ระหว่างการพัฒนาบนพอร์ทัล SIAM (www.siamgamehub.com) พบกันเร็วๆ นี้",
};

export default function UnderConstructionPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="w-full rounded-[2px] border border-[#27272A] border-t-2 border-t-[#F97316] bg-[#121215] p-6 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[2px] border border-[#F97316]/40 bg-[#F97316]/15 text-[#F97316]">
          <Construction className="h-6 w-6" />
        </div>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F97316]">
          SIAM PLATFORM · UNDER CONSTRUCTION
        </p>

        <Suspense
          fallback={
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
              กำลังอยู่ระหว่างพัฒนา (Under Construction)
            </h1>
          }
        >
          <UnderConstructionTitle />
        </Suspense>

        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          ขออภัยในความไม่สะดวกครับ ทีมงาน SIAM กำลังเร่งพัฒนาและปรับปรุงฟีเจอร์ส่วนนี้ให้พร้อมใช้งานสำหรับผู้เล่นและนักพัฒนาเกมไทยอย่างเต็มรูปแบบ
          อดใจรออีกนิดนะครับ
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[2px] bg-[#F97316] px-5 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับหน้าแรก</span>
          </Link>

          <Link
            href="/submit"
            className="inline-flex items-center gap-2 rounded-[2px] border border-[#27272A] bg-[#09090B] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#F97316]/60 hover:text-[#F97316] sm:text-sm"
          >
            <Send className="h-3.5 w-3.5 text-[#F97316]" />
            <span>ส่งเกมขึ้นพอร์ทัล</span>
          </Link>
        </div>

        <div className="mt-7 border-t border-[#27272A] pt-4 text-xs text-[#71717A]">
          <span>มีข้อเสนอแนะหรืออยากให้พัฒนาฟีเจอร์ไหนก่อน? ติดต่อทีมงานได้ที่ </span>
          <a
            href="mailto:contact@siamgamehub.com"
            className="inline-flex items-center gap-1 font-mono font-semibold text-[#F97316] hover:underline"
          >
            <Mail className="h-3 w-3" />
            <span>contact@siamgamehub.com</span>
          </a>
        </div>
      </section>
    </div>
  );
}
