"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  X,
  UploadCloud,
  Check,
  Copy,
  FileImage,
  Trash2,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPriceTHB } from "@/data/mockGames";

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
    <div className="mx-auto w-48 overflow-hidden rounded-[2px] bg-white">
      <div className="flex items-center justify-between bg-[#113566] px-2.5 py-1.5 text-white">
        <span className="text-[10px] font-bold tracking-wider">THAI QR</span>
        <span className="rounded-[2px] bg-[#00A8E8] px-1.5 py-0.5 text-[9px] font-bold">
          PromptPay
        </span>
      </div>
      <div className="p-2.5">
        <svg viewBox="0 0 21 21" className="h-40 w-full" shapeRendering="crispEdges">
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
                  fill="#09090B"
                />
              ) : null
            )
          )}
        </svg>
      </div>
      <div className="border-t border-zinc-200 bg-zinc-50 px-2.5 py-1 text-center">
        <p className="text-[10px] font-semibold tracking-wider text-zinc-700">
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
  const [buyerEmail, setBuyerEmail] = useState(user?.email ?? "");
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setBuyerEmail(user.email);
    }
  }, [user?.email]);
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
      showToast(`ส่งสลิปเรียบร้อย เพิ่ม "${checkoutGame.title}" เข้าคลังเกมแล้ว`);
    }, 550);
  };

  const canSubmit = Boolean(slipFile || demoSlipUsed) && !isSubmitting;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="ชำระเงินผ่าน PromptPay"
      onClick={closeCheckout}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-2xl overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] shadow-2xl shadow-black/90"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-[#09090B] px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-[#FAFAFA]">
              ชำระเงินด้วย PromptPay QR
            </h2>
            <p className="text-[11px] text-[#A1A1AA]">
              โอนเงินและแนบสลิปเพื่อปลดล็อกเกมเข้าคลังทันที
            </p>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            aria-label="ปิดหน้าต่าง"
            className="rounded-[2px] bg-[#121215] p-1.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Success State */}
        {submittedOrderRef ? (
          <div className="p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[2px] bg-[#FF5A1F] text-[#09090B]">
              <Check className="h-6 w-6 stroke-[2.5]" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#FAFAFA]">
              ส่งหลักฐานการโอนเงินเรียบร้อยแล้ว
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
              คำสั่งซื้อ <strong className="font-mono text-[#FAFAFA]">{submittedOrderRef}</strong>{" "}
              ถูกบันทึกแล้ว และเพิ่ม <strong className="text-[#FAFAFA]">{checkoutGame.title}</strong>{" "}
              เข้าสู่คลังเกมของคุณเรียบร้อย
            </p>

            <div className="mx-auto mt-4 max-w-sm rounded-[2px] bg-[#09090B] p-3.5 text-left text-xs">
              <div className="flex justify-between py-1">
                <span className="text-[#A1A1AA]">เกม</span>
                <span className="font-medium text-[#FAFAFA]">{checkoutGame.title}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#A1A1AA]">ยอดชำระ</span>
                <span className="font-bold tabular-nums text-[#FF5A1F]">
                  {formatPriceTHB(checkoutGame.priceTHB)}.00
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#A1A1AA]">อีเมล</span>
                <span className="text-[#FAFAFA]">{buyerEmail}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
              <Link
                href="/library"
                onClick={closeCheckout}
                className="inline-flex items-center justify-center rounded-[2px] bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
              >
                ไปที่คลังเกม
              </Link>
              <button
                type="button"
                onClick={closeCheckout}
                className="rounded-[2px] bg-[#27272A] px-5 py-2.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
              >
                กลับหน้าสโตร์
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5">
            {/* Order Summary */}
            <div className="flex items-center gap-3 rounded-[2px] bg-[#09090B] p-3">
              <img
                src={checkoutGame.coverImage}
                alt={checkoutGame.title}
                className="aspect-video w-20 shrink-0 rounded-[2px] object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-[#FAFAFA]">
                  {checkoutGame.title}
                </h3>
                <p className="truncate text-xs text-[#A1A1AA]">
                  {checkoutGame.developer}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] text-[#A1A1AA]">ยอดชำระ</p>
                <p className="text-lg font-bold tabular-nums text-[#FF5A1F]">
                  {formatPriceTHB(checkoutGame.priceTHB)}.00
                </p>
              </div>
            </div>

            {/* 2-Column QR + Slip */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col items-center rounded-[2px] bg-[#09090B] p-4">
                <span className="mb-2.5 text-xs font-semibold text-[#FAFAFA]">
                  1. สแกน QR ด้วยแอปธนาคาร
                </span>
                <MockPromptPayQR seed={`${orderRef}-${checkoutGame.priceTHB}`} />

                <div className="mt-3 w-full space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span>รหัสอ้างอิง</span>
                    <button
                      type="button"
                      onClick={handleCopyRef}
                      className="inline-flex items-center gap-1 font-mono font-semibold text-[#FAFAFA] hover:text-[#FF5A1F]"
                    >
                      {orderRef}
                      {copiedRef ? (
                        <Check className="h-3 w-3 text-[#FF5A1F]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span>จำนวนเงิน</span>
                    <span className="font-bold tabular-nums text-[#FF5A1F]">
                      {checkoutGame.priceTHB.toLocaleString("th-TH")}.00 บาท
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#FAFAFA]">
                    2. แนบสลิปการโอนเงิน
                  </label>

                  {!slipFile && !demoSlipUsed ? (
                    <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-[2px] border border-dashed border-[#3F3F46] bg-[#09090B] px-4 py-6 text-center transition-colors hover:border-[#71717A]">
                      <UploadCloud className="h-6 w-6 text-[#A1A1AA]" />
                      <span className="mt-2 text-xs font-medium text-[#FAFAFA]">
                        เลือกไฟล์สลิปการโอน
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#71717A]">
                        JPG, PNG, WebP หรือ PDF
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="mt-2 rounded-[2px] border border-[#27272A] bg-[#09090B] p-2.5">
                      <div className="flex items-center gap-2.5">
                        {slipPreviewUrl ? (
                          <img
                            src={slipPreviewUrl}
                            alt="ตัวอย่างสลิป"
                            className="h-12 w-12 rounded-[2px] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-[2px] bg-[#121215] text-[#A1A1AA]">
                            <FileImage className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-[#FAFAFA]">
                            {slipFile ? slipFile.name : `demo-slip-${orderRef}.png`}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                            {slipFile
                              ? `${(slipFile.size / 1024).toFixed(1)} KB`
                              : "สลิปจำลองสำหรับทดสอบ"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveSlip}
                          aria-label="ลบไฟล์"
                          className="rounded-[2px] p-1.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {!slipFile && !demoSlipUsed && (
                    <button
                      type="button"
                      onClick={() => setDemoSlipUsed(true)}
                      className="mt-2 text-[11px] font-medium text-[#A1A1AA] underline hover:text-[#FAFAFA]"
                    >
                      ใช้สลิปจำลอง (Demo Slip) เพื่อทดสอบทันที
                    </button>
                  )}

                  <div className="mt-3.5">
                    <label
                      htmlFor="checkout-email"
                      className="block text-[11px] font-medium text-[#A1A1AA]"
                    >
                      อีเมลรับใบเสร็จ
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="player@example.com"
                      className="mt-1 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-2.5 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#71717A]">
                  ช่วงเปิดตัว 0% GP — รายได้ 100% ส่งตรงถึง {checkoutGame.developer}
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-col-reverse justify-end gap-2 border-t border-[#27272A] pt-4 sm:flex-row">
              <button
                type="button"
                onClick={closeCheckout}
                className="w-full rounded-[2px] bg-[#27272A] px-4 py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46] sm:w-auto"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={`w-full rounded-[2px] px-5 py-2 text-xs font-bold transition-colors sm:w-auto ${
                  canSubmit
                    ? "bg-[#FF5A1F] text-[#09090B] hover:bg-[#E04810]"
                    : "cursor-not-allowed bg-[#27272A] text-[#71717A]"
                }`}
              >
                {isSubmitting
                  ? "กำลังบันทึก..."
                  : `ยืนยันการโอนเงิน (${formatPriceTHB(checkoutGame.priceTHB)})`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
