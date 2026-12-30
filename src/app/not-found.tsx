import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
        ERROR 404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-[#FAFAFA]">
        ไม่พบหน้าที่ต้องการ
      </h1>
      <p className="mt-1.5 text-xs text-[#A1A1AA]">
        เกมหรือหน้านี้อาจถูกย้ายหรือยังไม่เปิดให้บริการในสโตร์
      </p>
      <Link
        href="/"
        className="mt-5 rounded-[2px] bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E5C158]"
      >
        กลับสู่หน้าแรก SIAM
      </Link>
    </div>
  );
}
