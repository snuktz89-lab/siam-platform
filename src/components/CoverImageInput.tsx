"use client";

import React, { useRef, useState } from "react";
import { Upload, ClipboardPaste, Loader2, X } from "lucide-react";
import { uploadGameCoverImage } from "@/lib/admin";

interface CoverImageInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  onStatusMessage?: (msg: string) => void;
  labelClassName?: string;
}

export function CoverImageInput({
  id,
  label,
  value,
  onChange,
  onStatusMessage,
  labelClassName = "block text-xs font-semibold text-[#FAFAFA]",
}: CoverImageInputProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setLocalError(null);
    setUploading(true);
    const { url, error } = await uploadGameCoverImage(file);
    setUploading(false);

    if (error || !url) {
      setLocalError(error ?? "อัปโหลดรูปภาพไม่สำเร็จ");
      return;
    }

    onChange(url);
    onStatusMessage?.("อัปโหลดภาพปกเรียบร้อยแล้ว");
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    void handleFileUpload(file);
  };

  const handlePasteEvent = (e: React.ClipboardEvent<HTMLInputElement>) => {
    setLocalError(null);
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            void handleFileUpload(blob);
            return;
          }
        }
      }
    }
    // Otherwise let normal text paste run into the text input cleanly
  };

  const handlePasteButton = async () => {
    setLocalError(null);
    if (!navigator.clipboard) {
      setLocalError("เบราว์เซอร์ไม่รองรับปุ่มวางอัตโนมัติ กรุณากด Ctrl+V ในช่องด้านซ้าย");
      return;
    }

    try {
      // Try reading image or text from modern Clipboard API first
      if (typeof navigator.clipboard.read === "function") {
        const clipItems = await navigator.clipboard.read();
        for (const clipItem of clipItems) {
          const imgType = clipItem.types.find((t) => t.startsWith("image/"));
          if (imgType) {
            const blob = await clipItem.getType(imgType);
            const ext = imgType.split("/")[1] || "png";
            const file = new File([blob], `pasted-cover.${ext}`, {
              type: imgType,
            });
            await handleFileUpload(file);
            return;
          }
        }
      }

      const text = (await navigator.clipboard.readText()).trim();
      if (text) {
        onChange(text);
        onStatusMessage?.("วางลิงก์ภาพปกแล้ว");
      } else {
        setLocalError("ไม่พบลิงก์หรือรูปภาพในคลิปบอร์ด");
      }
    } catch {
      setLocalError("กรุณาคลิกในช่องแล้วกด Ctrl+V หรือกดปุ่ม 'อัปโหลดรูป' แทน");
    }
  };

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>

      <div className="mt-1.5 flex flex-col gap-1.5 sm:flex-row">
        <div className="relative flex-1">
          <input
            id={id}
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => {
              setLocalError(null);
              onChange(e.target.value);
            }}
            onPaste={handlePasteEvent}
            placeholder="วางลิงก์ภาพ (https://...) หรือกด Ctrl+V วางรูปภาพตรงๆ ได้เลย"
            className="h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] pl-3 pr-8 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setLocalError(null);
                onChange("");
              }}
              aria-label="ล้างลิงก์ภาพปก"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#FAFAFA]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            disabled={uploading}
            onClick={() => void handlePasteButton()}
            title="วางลิงก์หรือรูปภาพจากคลิปบอร์ด"
            className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#27272A] disabled:opacity-50"
          >
            <ClipboardPaste className="h-3.5 w-3.5 text-[#FF5A1F]" />
            <span>วาง</span>
          </button>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-[#27272A] px-3 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF5A1F]" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#FF5A1F]" />
            )}
            <span>{uploading ? "กำลังอัปโหลด..." : "อัปโหลดรูป"}</span>
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {localError ? (
        <p className="mt-1 text-[11px] text-rose-400">{localError}</p>
      ) : (
        <p className="mt-1 text-[11px] text-[#71717A]">
          รองรับ 3 วิธี: วางลิงก์ภาพ (JPG/PNG/Google Drive), กด Ctrl+V วางรูปที่ก๊อปมาตรงๆ, หรือกด &ldquo;อัปโหลดรูป&rdquo; (ไม่เกิน 5 MB)
        </p>
      )}
    </div>
  );
}
