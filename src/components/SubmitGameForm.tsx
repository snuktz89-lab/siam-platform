"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Send, Check, Loader2, Shield, RotateCcw } from "lucide-react";
import { getBrowserSupabaseClient } from "@/lib/supabase";
import { generateGameSlug, normalizeCoverImageUrl } from "@/lib/admin";
import { useStore } from "@/components/StoreProvider";
import { CoverImageInput } from "@/components/CoverImageInput";

interface SubmitState {
  title: string;
  developer: string;
  playUrl: string;
  coverImageUrl: string;
  screenshotsRaw: string;
  description: string;
  contactInfo: string;
  hasInGamePurchases: boolean;
  isAiAssisted: boolean;
  openExternal: boolean;
  agreedTerms: boolean;
  honeypot: string;
}

const INITIAL_STATE: SubmitState = {
  title: "",
  developer: "",
  playUrl: "",
  coverImageUrl: "",
  screenshotsRaw: "",
  description: "",
  contactInfo: "",
  hasInGamePurchases: false,
  isAiAssisted: false,
  openExternal: false,
  agreedTerms: true,
  honeypot: "",
};

export function SubmitGameForm() {
  const { showToast, user } = useStore();
  const [form, setForm] = useState<SubmitState>(() => ({
    ...INITIAL_STATE,
    contactInfo: user?.email ?? "",
  }));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);
  const [previewFailedUrl, setPreviewFailedUrl] = useState<string | null>(null);

  const previewCover = normalizeCoverImageUrl(form.coverImageUrl);
  const showPreviewError = Boolean(previewCover) && previewFailedUrl === previewCover;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Silent honeypot check for spam bots
    if (form.honeypot.trim()) {
      setSubmittedTitle(form.title.trim() || "เกมของคุณ");
      return;
    }

    const title = form.title.trim();
    const developer = form.developer.trim() || "Thai Indie Dev";
    const playUrl = form.playUrl.trim();
    const description = form.description.trim();
    const contactInfo = form.contactInfo.trim();

    if (title.length < 2) {
      setErrorMsg("กรุณากรอกชื่อเกมอย่างน้อย 2 ตัวอักษร");
      return;
    }
    if (!/^https?:\/\//i.test(playUrl)) {
      setErrorMsg("ลิงก์เข้าเล่นเกม (WebGL URL) ต้องขึ้นต้นด้วย https:// หรือ http://");
      return;
    }
    if (!contactInfo) {
      setErrorMsg("กรุณากรอกช่องทางติดต่อกลับ (อีเมล, Line หรือ Discord)");
      return;
    }
    if (!form.agreedTerms) {
      setErrorMsg("กรุณายืนยันการยอมรับนโยบายคุ้มครองนักพัฒนา");
      return;
    }

    const supabase = getBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg("ระบบฐานข้อมูลยังไม่พร้อมใช้งาน กรุณาลองใหม่ภายหลัง");
      return;
    }

    setSubmitting(true);
    try {
      const slug = generateGameSlug(title);
      const coverUrl = normalizeCoverImageUrl(form.coverImageUrl);
      const screenshotUrls = form.screenshotsRaw
        .split(/[\n,]+/)
        .map((line) => normalizeCoverImageUrl(line))
        .filter((u) => /^https?:\/\//i.test(u));

      const tagline =
        description.length > 140
          ? `${description.slice(0, 137)}...`
          : description ||
            "เกมอินดี้ฝีมือคนไทย เล่นฟรีบนเบราว์เซอร์ผ่านพอร์ทัล SIAM";

      const descLower = description.toLowerCase();
      const badges = ["THAI DEV", "WebGL", "NEW"];
      if (form.isAiAssisted) badges.push("AI-ASSISTED");

      const categories = ["WebGL Demo", "Free"];
      if (
        descLower.includes("action") ||
        descLower.includes("แอคชัน") ||
        descLower.includes("แอ็กชัน")
      ) {
        categories.push("Action");
      }
      if (
        descLower.includes("fantasy") ||
        descLower.includes("แฟนตาซี") ||
        descLower.includes("horror") ||
        descLower.includes("สยองขวัญ")
      ) {
        categories.push("Dark Fantasy");
      }
      if (form.isAiAssisted) {
        categories.push("AI-Assisted");
      }

      // IMPORTANT: Do NOT chain `.select()` here — public submitters cannot read `status = 'pending'` rows (RLS enforced)
      const { error: gameError } = await supabase.from("games").insert({
        slug,
        title,
        thai_title: title,
        developer,
        tagline,
        description,
        play_url: playUrl,
        webgl_demo_url: playUrl,
        cover_image_url: coverUrl,
        cover_image: coverUrl,
        banner_image: coverUrl,
        screenshot_urls: screenshotUrls,
        status: "pending",
        has_webgl_demo: true,
        has_in_game_purchases: form.hasInGamePurchases,
        is_ai_assisted: form.isAiAssisted,
        open_external: form.openExternal,
        is_featured: false,
        platforms: ["WebGL"],
        categories,
        badges,
        price_thb: 0,
      });

      if (gameError) {
        setErrorMsg(`ส่งข้อมูลไม่สำเร็จ: ${gameError.message}`);
        return;
      }

      // Save developer contact privately in admin-only table
      await supabase.from("submission_contacts").insert({
        game_slug: slug,
        contact_info: contactInfo,
      });

      setSubmittedTitle(title);
      showToast(`ส่งเกม "${title}" เข้าคิวรอตรวจสอบเรียบร้อยแล้ว!`);
    } catch {
      setErrorMsg("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedTitle) {
    return (
      <section className="mt-5 rounded-[2px] border border-[#27272A] bg-[#121215] p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[2px] bg-[#FF5A1F] text-[#09090B]">
          <Check className="h-6 w-6 stroke-[2.5]" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#FAFAFA]">
          ส่งเกม &ldquo;{submittedTitle}&rdquo; เรียบร้อยแล้ว!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          ข้อมูลเกมของคุณเข้าสู่คิวรอตรวจสอบ (<strong className="text-[#FAFAFA]">Pending</strong>)
          บนระบบ SIAM เรียบร้อยแล้ว ทีมงานจะตรวจสอบลิงก์และความปลอดภัยก่อนกดอนุมัติขึ้นหน้าแรกภายใน 48 ชม.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSubmittedTitle(null);
              setForm({
                ...INITIAL_STATE,
                contactInfo: user?.email ?? "",
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#27272A] px-4 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#3F3F46]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ส่งเกมอื่นเพิ่ม</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-[2px] bg-[#FF5A1F] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
          >
            กลับหน้าแรก SIAM
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      id="submit-form"
      className="mt-5 rounded-[2px] border border-[#27272A] bg-[#121215] p-5 sm:p-7"
    >
      <div className="border-b border-[#27272A] pb-3.5">
        <h2 className="text-base font-bold uppercase tracking-wider text-[#FAFAFA]">
          แบบฟอร์มส่งเกมขึ้นพอร์ทัล SIAM
        </h2>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          กรอกข้อมูลด้านล่าง เกมจะเข้าคิวรอตรวจสอบโดยทีมงานและเปิดขึ้นหน้าแรกทันทีเมื่อได้รับการอนุมัติ
        </p>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-[2px] border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Hidden Honeypot */}
        <input
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={form.honeypot}
          onChange={(e) => setForm((f) => ({ ...f, honeypot: e.target.value }))}
          className="hidden"
          aria-hidden="true"
        />

        {/* Left 8 cols */}
        <div className="space-y-4 lg:col-span-8">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="submit-title"
                className="block text-xs font-semibold text-[#FAFAFA]"
              >
                ชื่อเกม <span className="text-[#FF5A1F]">*</span>
              </label>
              <input
                id="submit-title"
                type="text"
                required
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="เช่น Krung Thep: Eclipse"
                className="mt-1.5 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="submit-dev"
                className="block text-xs font-semibold text-[#FAFAFA]"
              >
                ชื่อสตูดิโอ / ผู้พัฒนา <span className="text-[#FF5A1F]">*</span>
              </label>
              <input
                id="submit-dev"
                type="text"
                required
                maxLength={100}
                value={form.developer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, developer: e.target.value }))
                }
                placeholder="เช่น Naga Forge Studio"
                className="mt-1.5 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="submit-play-url"
              className="block text-xs font-semibold text-[#FAFAFA]"
            >
              ลิงก์เข้าเล่นเกม (WebGL URL) <span className="text-[#FF5A1F]">*</span>
            </label>
            <input
              id="submit-play-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              required
              value={form.playUrl}
              onChange={(e) => setForm((f) => ({ ...f, playUrl: e.target.value }))}
              placeholder="https://your-game.itch.io/... หรือลิงก์ WebGL Build"
              className="mt-1.5 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
            />
          </div>

          <CoverImageInput
            id="submit-cover"
            label="ภาพปก Key Art (อัตราส่วน 16:9)"
            value={form.coverImageUrl}
            onChange={(nextUrl) => {
              setPreviewFailedUrl(null);
              setForm((f) => ({ ...f, coverImageUrl: nextUrl }));
            }}
            onStatusMessage={(msg) => showToast(msg)}
          />

          <div>
            <label
              htmlFor="submit-screenshots"
              className="block text-xs font-semibold text-[#FAFAFA]"
            >
              ลิงก์ภาพ Screenshot เพิ่มเติม (ไม่บังคับ — บรรทัดละ 1 ลิงก์)
            </label>
            <textarea
              id="submit-screenshots"
              rows={2}
              value={form.screenshotsRaw}
              onChange={(e) =>
                setForm((f) => ({ ...f, screenshotsRaw: e.target.value }))
              }
              placeholder="https://.../shot-1.jpg&#10;https://.../shot-2.jpg"
              className="mt-1.5 w-full resize-none rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="submit-desc"
              className="block text-xs font-semibold text-[#FAFAFA]"
            >
              ลักษณะเกม / คำอธิบายเกม <span className="text-[#FF5A1F]">*</span>
            </label>
            <textarea
              id="submit-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="อธิบายแนวเกม เรื่องย่อ วิธีควบคุม หรือจุดเด่นของเกม..."
              className="mt-1.5 w-full resize-none rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="submit-contact"
              className="block text-xs font-semibold text-[#FAFAFA]"
            >
              ช่องทางติดต่อกลับ (อีเมล / Line / Discord){" "}
              <span className="text-[#FF5A1F]">*</span>
            </label>
            <input
              id="submit-contact"
              type="text"
              required
              maxLength={240}
              value={form.contactInfo}
              onChange={(e) =>
                setForm((f) => ({ ...f, contactInfo: e.target.value }))
              }
              placeholder="เช่น dev@studio.com หรือ Line ID: @mystudio"
              className="mt-1.5 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#71717A]">
              ข้อมูลติดต่อเก็บเป็นความลับ เห็นเฉพาะผู้ดูแลระบบ SIAM เท่านั้น
            </p>
          </div>
        </div>

        {/* Right 4 cols: Preview + Options + Submit */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#FAFAFA]">
                ตัวอย่างภาพปก (16:9)
              </p>
              <div className="mt-1.5 aspect-video w-full overflow-hidden rounded-[2px] border border-[#27272A] bg-[#09090B]">
                {previewCover && !showPreviewError ? (
                  <img
                    src={previewCover}
                    alt="ตัวอย่างภาพปก"
                    onError={() => setPreviewFailedUrl(previewCover)}
                    className="h-full w-full object-cover"
                  />
                ) : showPreviewError ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center text-[11px] text-amber-300">
                    <span>โหลดภาพจากลิงก์นี้ไม่ได้ (อาจไม่ใช่ลิงก์ไฟล์รูปตรง)</span>
                    <span className="text-[#A1A1AA]">
                      ลองกดปุ่ม &ldquo;อัปโหลดรูป&rdquo; หรือ Ctrl+V รูปภาพแทนได้เลย
                    </span>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center px-4 text-center text-[11px] text-[#52525B]">
                    วางลิงก์ภาพปก 16:9 หรืออัปโหลดรูปเพื่อดูตัวอย่าง
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2.5 rounded-[2px] bg-[#09090B] p-3.5 text-xs text-[#D4D4D8]">
              <label className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={form.hasInGamePurchases}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, hasInGamePurchases: e.target.checked }))
                  }
                  className="mt-0.5 accent-[#FF5A1F]"
                />
                <span>เกมนี้มีการซื้อขายในเกม (In-Game Purchases)</span>
              </label>

              <label className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={form.isAiAssisted}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isAiAssisted: e.target.checked }))
                  }
                  className="mt-0.5 accent-[#FF5A1F]"
                />
                <span>พัฒนาด้วย AI-Assisted Workflow (แสดงป้าย AI-ASSISTED)</span>
              </label>

              <label className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={form.openExternal}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, openExternal: e.target.checked }))
                  }
                  className="mt-0.5 accent-[#FF5A1F]"
                />
                <span>เปิดเล่นในแท็บใหม่ตรงไปที่เซิร์ฟเวอร์เกมของฉัน (ไม่ฝังใน iframe)</span>
              </label>

              <label className="flex cursor-pointer items-start gap-2 border-t border-[#27272A] pt-2.5">
                <input
                  type="checkbox"
                  required
                  checked={form.agreedTerms}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, agreedTerms: e.target.checked }))
                  }
                  className="mt-0.5 accent-[#FF5A1F]"
                />
                <span className="text-[11px] leading-relaxed text-[#A1A1AA]">
                  ยืนยันว่าเป็นผลงานของตนเองหรือได้รับสิทธิ์ และรับทราบ{" "}
                  <Link href="/terms" className="text-[#FF5A1F] hover:underline">
                    นโยบายคุ้มครองนักพัฒนา
                  </Link>
                </span>
              </label>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#FF5A1F] px-5 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#E04810] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A]"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{submitting ? "กำลังส่งข้อมูล..." : "ส่งเกมให้ทีมงานตรวจสอบ"}</span>
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
              <Shield className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>ส่งตรงเข้าระบบ SIAM · ตรวจและอนุมัติภายใน 48 ชม.</span>
            </p>
          </div>
        </div>
      </form>
    </section>
  );
}
