"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Gamepad2,
  Library,
  Upload,
  Menu,
  X,
  LogIn,
  LogOut,
  User,
  Sparkles,
  Globe,
  Gift,
  Compass,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, toggleLogin, searchQuery, setSearchQuery, library } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/") {
      const q = searchQuery.trim();
      router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
    }
    setMobileMenuOpen(false);
  };

  const navItems = [
    { href: "/", label: "สำรวจ", sublabel: "Discover", icon: Compass },
    {
      href: "/?category=WebGL+Demo",
      label: "WebGL Demos",
      sublabel: "เล่นบนเว็บ",
      icon: Globe,
    },
    {
      href: "/?category=Free",
      label: "เกมฟรี",
      sublabel: "Free Games",
      icon: Gift,
    },
    {
      href: "/library",
      label: "คลังเกม",
      sublabel: "Library",
      icon: Library,
      badge: library.length,
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#232A38] bg-[#0B0D12]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link
            href="/"
            onClick={() => setSearchQuery("")}
            className="group flex items-center gap-2.5 shrink-0"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/60 bg-gradient-to-br from-[#D4AF37]/20 via-[#141821] to-[#0B0D12] shadow-inner transition-all duration-200 group-hover:border-[#D4AF37] group-hover:shadow-[0_0_20px_rgba(212,175,55,0.35)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-[#D4AF37]"
                aria-hidden="true"
              >
                <path
                  d="M12 2L14.8 8.2L21 10.5L15.8 14.5L17.2 21L12 17.5L6.8 21L8.2 14.5L3 10.5L9.2 8.2L12 2Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-[0.24em] text-[#D4AF37] transition-colors group-hover:text-[#E5C158] sm:text-[22px]">
                  SIAM
                </span>
                <span className="hidden rounded border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-widest text-[#D4AF37]/90 sm:inline-block">
                  BETA
                </span>
              </div>
              <span className="mt-0.5 hidden text-[10px] tracking-[0.12em] text-[#94A3B8] sm:block">
                สยาม • Thai Game Storefront
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="หลัก">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/library"
                    ? pathname === "/library"
                    : false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#141821] text-[#D4AF37]"
                      : "text-[#94A3B8] hover:bg-[#141821]/70 hover:text-[#F8FAFC]"
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-[#D4AF37]/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#D4AF37]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center/Right: Search + Dev Submit + Profile */}
        <div className="flex flex-1 items-center justify-end gap-3">
          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden w-full max-w-xs md:block lg:max-w-sm"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเกมไทย, แนวเกม, สตูดิโอ..."
              aria-label="ค้นหาเกม"
              className="h-9 w-full rounded-lg border border-[#232A38] bg-[#141821] pl-9 pr-8 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/80 transition-all focus:border-[#D4AF37]/70 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          {/* Developer Submit CTA */}
          <Link
            href="/submit"
            className={`hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors xl:inline-flex ${
              pathname === "/submit"
                ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]"
                : "border-[#232A38] bg-[#141821] text-[#94A3B8] hover:border-[#D4AF37]/50 hover:text-[#F8FAFC]"
            }`}
          >
            <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
            ส่งเกมลงสโตร์
          </Link>

          {/* Mock Login / Profile Button */}
          <div className="relative">
            {user.isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg border border-[#232A38] bg-[#141821] py-1 pl-1.5 pr-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#D4AF37]/50"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[#D4AF37] to-[#A68320] text-xs font-bold text-[#0B0D12]">
                    {user.avatarInitials}
                  </span>
                  <span className="hidden max-w-[100px] truncate sm:inline">
                    {user.displayName.split(" ")[0]}
                  </span>
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-[#232A38] bg-[#141821] p-2 shadow-2xl shadow-black/80">
                      <div className="border-b border-[#232A38] px-3 py-2.5">
                        <p className="text-sm font-semibold text-[#F8FAFC]">
                          {user.displayName}
                        </p>
                        <p className="text-xs text-[#94A3B8]">{user.handle}</p>
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-[#D4AF37]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#D4AF37]">
                          <Sparkles className="h-2.5 w-2.5" />
                          Mock Profile (Supabase Ready)
                        </span>
                      </div>
                      <div className="mt-1.5 space-y-1">
                        <Link
                          href="/library"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-[#F8FAFC] transition-colors hover:bg-[#1E2533]"
                        >
                          <span className="flex items-center gap-2">
                            <Library className="h-4 w-4 text-[#D4AF37]" />
                            คลังเกมของฉัน
                          </span>
                          <span className="rounded bg-[#0B0D12] px-1.5 py-0.5 text-xs text-[#D4AF37]">
                            {library.length}
                          </span>
                        </Link>
                        <Link
                          href="/submit"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#F8FAFC] transition-colors hover:bg-[#1E2533]"
                        >
                          <Gamepad2 className="h-4 w-4 text-[#94A3B8]" />
                          สำหรับนักพัฒนา (ส่งเกม)
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            toggleLogin();
                            setProfileMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-400 transition-colors hover:bg-rose-500/10"
                        >
                          <LogOut className="h-4 w-4" />
                          ออกจากระบบ
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={toggleLogin}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#E5C158]"
              >
                <LogIn className="h-4 w-4" />
                <span>เข้าสู่ระบบ</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="เปิดเมนูนำทาง"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#232A38] bg-[#141821] text-[#F8FAFC] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#232A38] bg-[#0B0D12] px-4 pb-5 pt-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเกมไทย, แนวเกม, สตูดิโอ..."
              className="h-10 w-full rounded-lg border border-[#232A38] bg-[#141821] pl-9 pr-3 text-sm text-[#F8FAFC] placeholder-[#94A3B8] focus:border-[#D4AF37] focus:outline-none"
            />
          </form>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#F8FAFC] hover:bg-[#141821]"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#D4AF37]" />
                    <span>{item.label}</span>
                    <span className="text-xs text-[#94A3B8]">{item.sublabel}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-[#D4AF37]/15 px-2 py-0.5 text-xs font-semibold text-[#D4AF37]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              href="/submit"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#D4AF37] hover:bg-[#141821]"
            >
              <Upload className="h-4 w-4" />
              <span>ส่งเกมลงสโตร์ (0 บาท Beta)</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                toggleLogin();
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#94A3B8] hover:bg-[#141821] hover:text-[#F8FAFC]"
            >
              <User className="h-4 w-4" />
              <span>
                {user.isLoggedIn
                  ? `ออกจากระบบ (${user.handle})`
                  : "เข้าสู่ระบบ (Mock Profile)"}
              </span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
