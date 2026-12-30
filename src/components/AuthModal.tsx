"use client";

import React, { useEffect, useState } from "react";
import { X, Mail, Loader2, Check, KeyRound, Info } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { getBrowserSupabaseClient, supabaseConfig } from "@/lib/supabase";

export function AuthModal() {
  const { authModalOpen, closeAuthModal, showToast } = useStore();
  const isConfigured = supabaseConfig.isConfigured;

  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<"choose" | "otp_sent">("choose");
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authModalOpen) {
      setStep("choose");
      setOtpCode("");
      setErrorMessage(null);
      setLoadingGoogle(false);
      setLoadingEmail(false);
      setLoadingVerify(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleGoogleSignIn = async () => {
    const supabase = getBrowserSupabaseClient();
    if (!supabase) return;

    setErrorMessage(null);
    setLoadingGoogle(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) {
        setErrorMessage(error.message);
        setLoadingGoogle(false);
      }
    } catch {
      setErrorMessage("ไม่สามารถเชื่อมต่อ Google Sign-In ได้ในขณะนี้");
      setLoadingGoogle(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabaseClient();
    if (!supabase) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    setErrorMessage(null);
    setLoadingEmail(true);
    try {
      const emailRedirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: { emailRedirectTo },
      });
      if (error) {
        setErrorMessage(error.message);
      } else {
        setStep("otp_sent");
      }
    } catch {
      setErrorMessage("ไม่สามารถส่งลิงก์เข้าสู่ระบบได้ในขณะนี้");
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabaseClient();
    if (!supabase) return;

    const token = otpCode.trim();
    if (!token) return;

    setErrorMessage(null);
    setLoadingVerify(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token,
        type: "email",
      });
      if (error) {
        setErrorMessage("รหัส OTP ไม่ถูกต้องหรือหมดอายุแล้ว");
      } else {
        showToast("เข้าสู่ระบบเรียบร้อยแล้ว");
        closeAuthModal();
      }
    } catch {
      setErrorMessage("ไม่สามารถยืนยันรหัส OTP ได้ในขณะนี้");
    } finally {
      setLoadingVerify(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="เข้าสู่ระบบ SIAM"
      onClick={closeAuthModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] shadow-2xl shadow-black/90"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-[#09090B] px-4 py-3">
          <div className="flex items-center gap-2">
            <img
              src="/images/siam-mark.png"
              alt=""
              aria-hidden="true"
              className="h-4 w-4 shrink-0 object-contain"
            />
            <h2 className="text-sm font-bold text-[#FAFAFA]">
              เข้าสู่ระบบ SIAM
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="ปิดหน้าต่าง"
            className="rounded-[2px] bg-[#121215] p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Graceful Notice when Supabase env vars are not yet configured */}
          {!isConfigured && (
            <div className="mb-4 flex items-start gap-2.5 rounded-[2px] border-l-2 border-[#FF5A1F] bg-[#09090B] p-3 text-xs leading-relaxed text-[#D4D4D8]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5A1F]" />
              <span>
                ระบบเข้าสู่ระบบกำลังเชื่อมต่อฐานข้อมูล — สามารถลองเล่นเดโมได้ทันที
              </span>
            </div>
          )}

          {errorMessage && (
            <div className="mb-4 rounded-[2px] border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {errorMessage}
            </div>
          )}

          {step === "otp_sent" ? (
            <div>
              <div className="flex items-center gap-2.5 rounded-[2px] bg-[#09090B] p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-[#FF5A1F] text-[#09090B]">
                  <Check className="h-4 w-4 stroke-[2.5]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FAFAFA]">
                    ส่งลิงก์และรหัส OTP ไปที่อีเมลแล้ว
                  </p>
                  <p className="truncate text-[11px] text-[#A1A1AA]">{email}</p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#A1A1AA]">
                คลิกลิงก์ Magic Link ในกล่องจดหมายเพื่อเข้าสู่ระบบทันที
                หรือกรอกรหัส OTP 6 หลักด้านล่าง:
              </p>

              <form onSubmit={handleVerifyOtp} className="mt-3.5 space-y-3">
                <div>
                  <label
                    htmlFor="auth-otp"
                    className="block text-[11px] font-medium text-[#A1A1AA]"
                  >
                    รหัส OTP 6 หลัก
                  </label>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="mt-1 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 font-mono text-sm tracking-[0.25em] text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("choose");
                      setOtpCode("");
                      setErrorMessage(null);
                    }}
                    className="flex-1 rounded-[2px] bg-[#27272A] py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
                  >
                    เปลี่ยนอีเมล
                  </button>
                  <button
                    type="submit"
                    disabled={loadingVerify || otpCode.trim().length < 6}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A]"
                  >
                    {loadingVerify ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <KeyRound className="h-3.5 w-3.5" />
                    )}
                    <span>ยืนยัน OTP</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                เข้าสู่ระบบเพื่อบันทึกคลังเกมและดาวน์โหลดตัวติดตั้งอย่างปลอดภัย
                ไม่ต้องจำรหัสผ่าน
              </p>

              {/* Continue with Google */}
              <button
                type="button"
                disabled={!isConfigured || loadingGoogle}
                onClick={handleGoogleSignIn}
                className="mt-4 flex h-10 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[#27272A] bg-[#09090B] px-4 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#52525B] hover:bg-[#18181C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingGoogle ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#FF5A1F]" />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                  </svg>
                )}
                <span>เข้าสู่ระบบด้วย Google (Continue with Google)</span>
              </button>

              {/* Divider */}
              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#27272A]" />
                <span className="text-[11px] text-[#71717A]">หรือใช้อีเมล</span>
                <div className="h-px flex-1 bg-[#27272A]" />
              </div>

              {/* Email Magic Link / OTP */}
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-[11px] font-medium text-[#A1A1AA]"
                  >
                    อีเมล (รับ Magic Link / OTP)
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    disabled={!isConfigured || loadingEmail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player@example.com"
                    className="mt-1 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!isConfigured || loadingEmail || !email.trim()}
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-[2px] bg-[#FF5A1F] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A]"
                >
                  {loadingEmail ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Mail className="h-3.5 w-3.5" />
                  )}
                  <span>ส่งลิงก์เข้าสู่ระบบ (Magic Link / OTP)</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
