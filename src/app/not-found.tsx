import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#141821] text-[#D4AF37]">
        <Gamepad2 className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-[#F8FAFC]">
        ไม่พบหน้าที่คุณต้องการ (404)
      </h1>
      <p className="mt-2 text-sm text-[#94A3B8]">
        เกมหรือหน้านี้อาจถูกย้ายหรือยังไม่เปิดให้บริการในสโตร์
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#0B0D12] transition-colors hover:bg-[#E5C158]"
      >
        กลับสู่หน้าแรก SIAM
      </Link>
    </div>
  );
}
