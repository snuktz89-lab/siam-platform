"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  X,
  UploadCloud,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  FileImage,
  Trash2,
  Library,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPriceTHB } from "@/data/mockGames";

/**
 * Deterministic crisp SVG QR visual placeholder styled like a Thai PromptPay QR.
 * Replace with a real EMVCo PromptPay payload generator (e.g., `promptpay-qr`) in production.
 */
function MockPromptPayQR({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const matrix: boolean[][] = [];
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 7 && c < 7) ||
          (r < 7 && c >= size - 7) ||
          (r >= size - 7 && c < 7);

        if (inFinder) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          const isOuter = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const isInner = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          row.push(isOuter || isInner);
        } else if (r === 6 || c === 6) {
          row.push((r + c) % 2 === 0);
        } else {
          hash ^= (r * 31 + c * 17 + 7) & 0xff;
          hash = Math.imul(hash, 16777619);
          row.push((hash >>> 28) % 2 === 0);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [seed]);

  return (
    <div className="mx-auto w-52 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
      {/* Thai QR PromptPay Header Strip */}
      <div className="flex items-center justify-between bg-[#113566] px-3 py-1.5 text-white">
        <span className="text-[10px] font-bold tracking-wider">THAI QR PAYMENT</span>
        <span className="rounded bg-[#00A8E8] px-1.5 py-0.5 text-[9px] font-bold">
          PromptPay
        </span>
      </div>
      <div className="p-3">
        <svg viewBox="0 0 21 21" className="h-44 w-full" shapeRendering="crispEdges">
          <rect width="21" height="21" fill="#FFFFFF" />
          {cells.map((row, r) =>
            row.map((filled, c) =>
              filled ? (
                <rect
                  key={`${r}-${c}`}
                  x={c}
                  y={r}
                  width="1"
                  height="1"
                  fill="#0B0D12"
                />
              ) : null
            )
          )}
        </svg>
      </div>
      <div className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-center">
        <p className="text-[10px] font-semibold tracking-wider text-slate-700">
          SIAM PLATFORM (สยาม)
        </p>
      </div>
    </div>
  );
}

export function PromptPayModal() {
  const { checkoutGame, closeCheckout, addGameToLibrary, showToast, user } = useStore();

  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreviewUrl, setSlipPreviewUrl] = useState<string | null>(null);
  const [demoSlipUsed, setDemoSlipUsed] = useState(false);
  const [buyerEmail, setBuyerEmail] = useState(user.email);
  const [copiedRef, setCopiedRef] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrderRef, setSubmittedOrderRef] = useState<string | null>(null);

  const orderRef = useMemo(() => {
    if (!checkoutGame) return "SI-000000";
    const suffix = checkoutGame.slug.slice(0, 3).toUpperCase();
    const num = 1000 + ((checkoutGame.priceTHB * 17) % 8999);
    return `SI-2612-${suffix}${num}`;
  }, [checkoutGame]);

  useEffect(() => {
    if (!checkoutGame) {
      setSlipFile(null);
      setSlipPreviewUrl(null);
      setDemoSlipUsed(false);
      setSubmittedOrderRef(null);
      setIsSubmitting(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCheckout();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checkoutGame, closeCheckout]);

  useEffect(() => {
    return () => {
      if (slipPreviewUrl) URL.revokeObjectURL(slipPreviewUrl);
    };
  }, [slipPreviewUrl]);

  if (!checkoutGame) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (slipPreviewUrl) URL.revokeObjectURL(slipPreviewUrl);
    setSlipFile(file);
    setDemoSlipUsed(false);
    if (file.type.startsWith("image/")) {
      setSlipPreviewUrl(URL.createObjectURL(file));
    } else {
      setSlipPreviewUrl(null);
    }
  };

  const handleRemoveSlip = () => {
    if (slipPreviewUrl) URL.revokeObjectURL(slipPreviewUrl);
    setSlipFile(null);
    setSlipPreviewUrl(null);
    setDemoSlipUsed(false);
  };

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(orderRef);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipFile && !demoSlipUsed) return;
    setIsSubmitting(true);

    window.setTimeout(() => {
      addGameToLibrary(checkoutGame, "PromptPay", orderRef);
      setSubmittedOrderRef(orderRef);
      setIsSubmitting(false);
      showToast(`ส่งสลิปเรียบร้อย! เพิ่ม "${checkoutGame.title}" เข้าคลังเกมแล้ว`);
    }, 650);
  };

  const canSubmit = Boolean(slipFile || demoSlipUsed) && !isSubmitting;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="ชำระเงินผ่าน PromptPay"
      onClick={closeCheckout}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#232A38] bg-[#141821] shadow-2xl shadow-black/90"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#232A38] bg-[#0B0D12] px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
              Manual PromptPay Checkout
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-[#F8FAFC]">
              ชำระเงินด้วยพร้อมเพย์ (PromptPay QR)
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            aria-label="ปิดหน้าต่างชำระเงิน"
            className="rounded-lg border border-[#232A38] bg-[#141821] p-2 text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Success Confirmation State */}
        {submittedOrderRef ? (
          <div className="p-6 text-center sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#F8FAFC]">
              ส่งหลักฐานการโอนเงินเรียบร้อยแล้ว!
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#94A3B8]">
              ระบบได้บันทึกคำสั่งซื้อ{" "}
              <span className="font-semibold text-[#D4AF37]">{submittedOrderRef}</span>{" "}
              และเพิ่มเกม <strong className="text-[#F8FAFC]">{checkoutGame.title}</strong>{" "}
              เข้าสู่คลังเกมของคุณแล้ว (สถานะ: รอตรวจสอบสลิปอัตโนมัติในโหมด Beta)
            </p>

            <div className="mx-auto mt-5 max-w-md rounded-xl border border-[#232A38] bg-[#0B0D12] p-4 text-left text-xs">
              <div className="flex justify-between py-1">
                <span className="text-[#94A3B8]">เกมที่สั่งซื้อ</span>
                <span className="font-medium text-[#F8FAFC]">{checkoutGame.title}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#94A3B8]">ยอดชำระ</span>
                <span className="font-bold text-[#D4AF37]">
                  {formatPriceTHB(checkoutGame.priceTHB)}.00
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#94A3B8]">ใบเสร็จส่งไปยัง</span>
                <span className="text-[#F8FAFC]">{buyerEmail}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/library"
                onClick={closeCheckout}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#0B0D12] transition-colors hover:bg-[#E5C158]"
              >
                <Library className="h-4 w-4" />
                ไปที่คลังเกมของฉัน (Library)
              </Link>
              <button
                type="button"
                onClick={closeCheckout}
                className="rounded-xl border border-[#232A38] bg-[#0B0D12] px-6 py-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#D4AF37]/50"
              >
                กลับหน้าสโตร์
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6">
            {/* Order Summary Banner */}
            <div className="flex items-center gap-4 rounded-xl border border-[#232A38] bg-[#0B0D12] p-3.5">
              <img
                src={checkoutGame.coverImage}
                alt={checkoutGame.title}
                className="aspect-video w-24 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-[#F8FAFC] sm:text-base">
                  {checkoutGame.title}
                </h3>
                <p className="truncate text-xs text-[#94A3B8]">
                  {checkoutGame.thaiTitle} • {checkoutGame.developer}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] text-[#94A3B8]">ยอดชำระสุทธิ</p>
                <p className="text-xl font-bold text-[#D4AF37]">
                  {formatPriceTHB(checkoutGame.priceTHB)}
                  <span className="text-xs font-medium text-[#94A3B8]">.00</span>
                </p>
              </div>
            </div>

            {/* 2-Column QR + Slip Upload */}
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left: QR Code & Transfer Info */}
              <div className="flex flex-col items-center rounded-xl border border-[#232A38] bg-[#0B0D12]/80 p-4">
                <span className="mb-3 text-xs font-semibold text-[#F8FAFC]">
                  1. สแกน QR ด้วยแอปธนาคารใดก็ได้
                </span>
                <MockPromptPayQR seed={`${orderRef}-${checkoutGame.priceTHB}`} />

                <div className="mt-4 w-full space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span>รหัสอ้างอิง (Order Ref)</span>
                    <button
                      type="button"
                      onClick={handleCopyRef}
                      className="inline-flex items-center gap-1 font-mono font-semibold text-[#D4AF37] hover:underline"
                    >
                      {orderRef}
                      {copiedRef ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span>ยอดโอนที่ต้องชำระ</span>
                    <span className="font-bold text-[#F8FAFC]">
                      {checkoutGame.priceTHB.toLocaleString("th-TH")}.00 บาท
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Slip Upload & Email */}
              <div className="flex flex-col justify-between gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#F8FAFC]">
                    2. แนบสลิปการโอนเงิน (Transfer Slip)
                  </label>

                  {!slipFile && !demoSlipUsed ? (
                    <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#343E52] bg-[#0B0D12]/70 px-4 py-7 text-center transition-colors hover:border-[#D4AF37]/70 hover:bg-[#0B0D12]">
                      <UploadCloud className="h-8 w-8 text-[#D4AF37]" />
                      <span className="mt-2 text-sm font-medium text-[#F8FAFC]">
                        คลิกเพื่ออัปโหลดภาพสลิป
                      </span>
                      <span className="mt-1 text-xs text-[#94A3B8]">
                        รองรับ JPG, PNG, WebP หรือ PDF (สูงสุด 5MB)
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="mt-2 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3">
                      <div className="flex items-center gap-3">
                        {slipPreviewUrl ? (
                          <img
                            src={slipPreviewUrl}
                            alt="ตัวอย่างสลิป"
                            className="h-14 w-14 rounded-lg border border-[#232A38] object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-emerald-500/30 bg-[#0B0D12] text-emerald-400">
                            <FileImage className="h-6 w-6" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#F8FAFC]">
                            {slipFile ? slipFile.name : `demo-slip-${orderRef}.png`}
                          </p>
                          <p className="mt-0.5 text-[11px] text-emerald-300">
                            {slipFile
                              ? `${(slipFile.size / 1024).toFixed(1)} KB • พร้อมส่งตรวจสอบ`
                              : "สลิปจำลองสำหรับทดสอบ MVP"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveSlip}
                          aria-label="ลบไฟล์สลิป"
                          className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-rose-500/15 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {!slipFile && !demoSlipUsed && (
                    <button
                      type="button"
                      onClick={() => setDemoSlipUsed(true)}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:underline"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      ใช้สลิปจำลอง (Demo Slip) เพื่อทดสอบการสั่งซื้อทันที
                    </button>
                  )}

                  <div className="mt-4">
                    <label
                      htmlFor="checkout-email"
                      className="block text-xs font-medium text-[#94A3B8]"
                    >
                      อีเมลสำหรับรับใบเสร็จและลิงก์ดาวน์โหลด
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3 text-sm text-[#F8FAFC] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-[#232A38] bg-[#0B0D12]/60 p-3 text-[11px] leading-relaxed text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#F8FAFC]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                    สนับสนุนนักพัฒนาไทยโดยตรง
                  </span>
                  <p className="mt-1">
                    รายได้ 85–90% จากการซื้อเกมนี้จะส่งตรงถึง{" "}
                    <span className="text-[#F8FAFC]">{checkoutGame.developer}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="mt-6 flex flex-col-reverse items-center justify-end gap-3 border-t border-[#232A38] pt-4 sm:flex-row">
              <button
                type="button"
                onClick={closeCheckout}
                className="w-full rounded-xl border border-[#232A38] px-5 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC] sm:w-auto"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold transition-all sm:w-auto ${
                  canSubmit
                    ? "bg-[#D4AF37] text-[#0B0D12] hover:bg-[#E5C158] shadow-lg shadow-[#D4AF37]/20"
                    : "cursor-not-allowed bg-[#232A38] text-[#94A3B8]"
                }`}
              >
                {isSubmitting ? (
                  <span>กำลังบันทึกสลิป...</span>
                ) : (
                  <span>
                    ยืนยันการโอนเงิน ({formatPriceTHB(checkoutGame.priceTHB)})
                  </span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
