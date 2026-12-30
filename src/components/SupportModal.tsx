"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X, Coffee, Check } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

const PRESET_AMOUNTS = [49, 99, 199] as const;

function SupportPromptPayQR({ seed }: { seed: string }) {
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
          hash ^= (r * 29 + c * 13 + 11) & 0xff;
          hash = Math.imul(hash, 16777619);
          row.push((hash >>> 28) % 2 === 0);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [seed]);

  return (
    <div className="mx-auto w-44 overflow-hidden rounded-[2px] bg-white">
      <div className="flex items-center justify-between bg-[#113566] px-2.5 py-1 text-white">
        <span className="text-[9px] font-bold tracking-wider">THAI QR</span>
        <span className="rounded-[2px] bg-[#00A8E8] px-1.5 py-0.5 text-[9px] font-bold">
          PromptPay
        </span>
      </div>
      <div className="p-2.5">
        <svg viewBox="0 0 21 21" className="h-36 w-full" shapeRendering="crispEdges">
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
      <div className="border-t border-zinc-200 bg-zinc-50 px-2 py-1 text-center">
        <p className="text-[9px] font-semibold tracking-wider text-zinc-700">
          SIAM COFFEE FUND (สยาม)
        </p>
      </div>
    </div>
  );
}

export function SupportModal() {
  const { supportModalOpen, closeSupportModal, showToast } = useStore();
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(99);
  const [customAmount, setCustomAmount] = useState("150");
  const [donated, setDonated] = useState(false);

  useEffect(() => {
    if (!supportModalOpen) {
      setDonated(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSupportModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [supportModalOpen, closeSupportModal]);

  if (!supportModalOpen) return null;

  const parsedCustom = Math.max(1, Math.floor(Number(customAmount) || 0));
  const activeAmount = selectedPreset === "custom" ? parsedCustom : selectedPreset;

  const handleConfirm = () => {
    setDonated(true);
    showToast(
      `ขอบคุณที่เลี้ยงกาแฟทีม SIAM (฿${activeAmount.toLocaleString("th-TH")})!`
    );
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="สนับสนุนค่ากาแฟให้ทีมพัฒนา SIAM"
      onClick={closeSupportModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] shadow-2xl shadow-black/90"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-[#09090B] px-4 py-3">
          <div className="flex items-center gap-2">
            <Coffee className="h-4 w-4 text-[#FF5A1F]" />
            <h2 className="text-sm font-bold text-[#FAFAFA]">
              สนับสนุนค่ากาแฟ (Support SIAM)
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSupportModal}
            aria-label="ปิดหน้าต่าง"
            className="rounded-[2px] bg-[#121215] p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {donated ? (
          <div className="p-6 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[2px] bg-[#FF5A1F] text-[#09090B]">
              <Check className="h-6 w-6 stroke-[2.5]" />
            </div>
            <h3 className="mt-3.5 text-base font-bold text-[#FAFAFA]">
              ขอบคุณสำหรับการสนับสนุน!
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              กำลังใจของคุณช่วยให้ SIAM เดินหน้าเปิดพื้นที่ 0% GP
              ให้นักพัฒนาเกมอินดี้ไทยได้ต่อไป
            </p>
            <button
              type="button"
              onClick={closeSupportModal}
              className="mt-5 rounded-[2px] bg-[#FF5A1F] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
            >
              กลับหน้าสโตร์
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-5">
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              SIAM เปิดให้วางขายเกมฟรีที่ <strong className="text-[#FAFAFA]">0% GP</strong>{" "}
              ช่วงเปิดตัว หากต้องการร่วมสมทบทุนค่าเซิร์ฟเวอร์และโฮสติ้ง
              สามารถเลี้ยงกาแฟทีมพัฒนาได้ตามสะดวก
            </p>

            {/* Amount Selector */}
            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {PRESET_AMOUNTS.map((amt) => {
                const active = selectedPreset === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedPreset(amt)}
                    className={`rounded-[2px] py-2 text-xs font-bold tabular-nums transition-colors ${
                      active
                        ? "bg-[#FF5A1F] text-[#09090B]"
                        : "bg-[#09090B] text-[#FAFAFA] hover:bg-[#27272A]"
                    }`}
                  >
                    ฿{amt}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedPreset("custom")}
                className={`rounded-[2px] py-2 text-xs font-semibold transition-colors ${
                  selectedPreset === "custom"
                    ? "bg-[#FF5A1F] text-[#09090B]"
                    : "bg-[#09090B] text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
                }`}
              >
                กำหนดเอง
              </button>
            </div>

            {selectedPreset === "custom" && (
              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-xs text-[#A1A1AA]">จำนวนเงิน (บาท)</span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="h-8 flex-1 rounded-[2px] border border-[#27272A] bg-[#09090B] px-2.5 text-right text-xs font-bold tabular-nums text-[#FAFAFA] focus:border-[#52525B] focus:outline-none"
                />
              </div>
            )}

            {/* QR Area */}
            <div className="mt-4 rounded-[2px] bg-[#09090B] p-4 text-center">
              <SupportPromptPayQR seed={`SIAM-COFFEE-${activeAmount}`} />
              <p className="mt-3 text-xs text-[#A1A1AA]">
                ยอดสนับสนุน{" "}
                <strong className="text-base font-bold tabular-nums text-[#FF5A1F]">
                  ฿{activeAmount.toLocaleString("th-TH")}.00
                </strong>
              </p>
              <p className="mt-0.5 text-[11px] text-[#71717A]">
                สแกน PromptPay QR ด้วยแอปธนาคารใดก็ได้ (ไม่ต้องแนบสลิป)
              </p>
            </div>

            {/* Footer Action */}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={closeSupportModal}
                className="flex-1 rounded-[2px] bg-[#27272A] py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
              >
                ไว้โอกาสหน้า
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 rounded-[2px] bg-[#FF5A1F] py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
              >
                โอนสนับสนุนแล้ว
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
