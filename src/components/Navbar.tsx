"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Menu,
  X,
  LogIn,
  LogOut,
  Shield,
  Users,
  Newspaper,
  Download,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { isAdminEmail } from "@/lib/admin";
import type { GameCategory } from "@/types/game";

interface NavItem {
  id: "home" | "webgl" | "ai" | "indev" | "library" | "submit";
  href: string;
  label: string;
  category?: GameCategory;
  count?: number;
}

const SUBBAR_LINKS = [
  {
    label: "ชุมชน",
    href: "/community",
    icon: Users,
    matchPrefix: "/community",
  },
  {
    label: "ข่าวสาร",
    href: "/news",
    icon: Newspaper,
    matchPrefix: "/news",
  },
  {
    label: "ดาวน์โหลด Launcher",
    href: "/under-construction?feature=SIAM Desktop Launcher",
    icon: Download,
  },
  {
    label: "คู่มือนักพัฒนา",
    href: "/under-construction?feature=คู่มือนักพัฒนาและ SDK",
    icon: BookOpen,
  },
  {
    label: "หน้ารีวิวรวม",
    href: "/under-construction?feature=ศูนย์รวมรีวิวผู้เล่น",
    icon: MessageSquare,
  },
];

function NavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    openAuthModal,
    signOut,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    library,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [pendingNavId, setPendingNavId] = useState<NavItem["id"] | null>(null);

  const categoryParam = searchParams.get("category");

  useEffect(() => {
    setPendingNavId(null);
  }, [pathname, categoryParam]);

  useEffect(() => {
    if (pathname !== "/") return;
    if (categoryParam === "WebGL Demo") {
      setActiveCategory("WebGL Demo");
    } else if (categoryParam === "AI-Assisted") {
      setActiveCategory("AI-Assisted");
    } else if (categoryParam === "In Development") {
      setActiveCategory("In Development");
    } else if (categoryParam === "Demo" || categoryParam === "Free") {
      setActiveCategory("Free");
    } else if (!categoryParam) {
      setActiveCategory("All");
    }
  }, [pathname, categoryParam, setActiveCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/") {
      const q = searchQuery.trim();
      router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
    }
    setMobileMenuOpen(false);
  };

  const navItems: NavItem[] = [
    { id: "home", href: "/", label: "หน้าแรก", category: "All" },
    {
      id: "webgl",
      href: "/?category=WebGL+Demo",
      label: "เกมเล่นบนเว็บ",
      category: "WebGL Demo",
    },
    {
      id: "ai",
      href: "/?category=AI-Assisted",
      label: "เกม AI",
      category: "AI-Assisted",
    },
    {
      id: "indev",
      href: "/?category=In+Development",
      label: "อยู่ระหว่างพัฒนา",
      category: "In Development",
    },
    { id: "library", href: "/library", label: "คลังเกม", count: library.length },
    { id: "submit", href: "/submit", label: "ส่งเกม" },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    setMobileMenuOpen(false);

    if (item.category && pathname === "/") {
      e.preventDefault();
      setPendingNavId(null);
      setActiveCategory(item.category);
      window.history.replaceState(null, "", item.href);
      if (item.category === "In Development") {
        const el = document.getElementById("in-development-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    if (!item.category && pathname === item.href) {
      e.preventDefault();
      setPendingNavId(null);
      return;
    }

    setPendingNavId(item.id);
    if (item.category) {
      setActiveCategory(item.category);
    }
  };

  const isNavItemActive = (id: NavItem["id"]): boolean => {
    if (pendingNavId) {
      return pendingNavId === id;
    }
    switch (id) {
      case "home":
        return pathname === "/" && activeCategory === "All";
      case "webgl":
        return pathname === "/" && activeCategory === "WebGL Demo";
      case "ai":
        return pathname === "/" && activeCategory === "AI-Assisted";
      case "indev":
        return pathname === "/" && activeCategory === "In Development";
      case "library":
        return pathname === "/library";
      case "submit":
        return pathname === "/submit";
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-md">
      {/* Primary Top Bar */}
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: SIAM Brand + Primary Storefront Nav */}
        <div className="flex h-full min-w-0 items-center gap-5 xl:gap-6">
          <Link
            href="/"
            onClick={(e) => {
              setSearchQuery("");
              if (pathname === "/") {
                e.preventDefault();
                setPendingNavId(null);
                setActiveCategory("All");
                window.history.replaceState(null, "", "/");
              } else {
                setPendingNavId("home");
                setActiveCategory("All");
              }
            }}
            className="group flex shrink-0 items-center gap-2"
          >
            <img
              src="/images/siam-mark.png"
              alt=""
              aria-hidden="true"
              className="h-6 w-6 shrink-0 object-contain transition-opacity group-hover:opacity-90"
            />
            <span className="text-[20px] font-extrabold uppercase tracking-[0.24em] text-[#F97316] transition-colors group-hover:text-[#EA580C]">
              SIAM
            </span>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav
            className="hidden h-full items-center gap-0.5 xl:flex"
            aria-label="เมนูหลัก"
          >
            {navItems.map((item) => {
              const isActive = isNavItemActive(item.id);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  prefetch={true}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`relative flex h-full shrink-0 items-center gap-1.5 px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-75 ${
                    isActive
                      ? "text-[#FAFAFA]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === "number" && item.count > 0 && (
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isActive ? "text-[#F97316]" : "text-[#A1A1AA]"
                      }`}
                    >
                      ({item.count})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#F97316]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Search + Auth */}
        <div className="flex flex-1 items-center justify-end gap-2">
          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden w-full max-w-[220px] md:block lg:max-w-[250px]"
          >
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเกม, สตูดิโอ..."
              aria-label="ค้นหาเกม"
              className="h-8 w-full rounded-[2px] border border-[#27272A] bg-[#121215] pl-8 pr-7 text-xs text-[#FAFAFA] placeholder-[#A1A1AA]/75 transition-colors focus:border-[#F97316] focus:bg-[#18181B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#FAFAFA]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          {/* Auth Profile / Sign In */}
          <div className="relative">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex h-8 items-center gap-2 rounded-[2px] border border-[#27272A] bg-[#121215] px-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#F97316]/60 hover:bg-[#18181C]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#F97316] text-[10px] font-bold text-[#09090B]">
                    {user.avatarInitials}
                  </span>
                  <span className="hidden max-w-[100px] truncate sm:inline">
                    {user.displayName}
                  </span>
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-50 mt-1.5 w-52 rounded-[2px] border border-[#27272A] bg-[#121215] py-1 shadow-2xl shadow-black/90">
                      <div className="border-b border-[#27272A] px-3 py-2">
                        <p className="truncate text-xs font-semibold text-[#FAFAFA]">
                          {user.displayName}
                        </p>
                        {user.email && (
                          <p className="truncate text-[11px] text-[#A1A1AA]">
                            {user.email}
                          </p>
                        )}
                      </div>
                      <Link
                        href="/library"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 text-xs text-[#FAFAFA] hover:bg-[#1F1F23]"
                      >
                        <span>คลังเกมของฉัน</span>
                        <span className="tabular-nums text-[#A1A1AA]">
                          {library.length}
                        </span>
                      </Link>
                      {isAdminEmail(user.email) && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F97316] hover:bg-[#1F1F23]"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          <span>จัดการเกม (Admin)</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          void signOut();
                        }}
                        className="flex w-full items-center gap-2 border-t border-[#27272A] px-3 py-2 text-left text-xs text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-rose-400"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>ออกจากระบบ</span>
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#121215] px-3 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#F97316] hover:text-[#F97316]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#F97316]" />
                <span>เข้าสู่ระบบ</span>
              </button>
            )}
          </div>

          {/* Mobile / Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="เปิดเมนูนำทาง"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#121215] text-[#FAFAFA] hover:bg-[#1F1F23] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Steam-style Secondary Storefront Utility Bar */}
      <div className="border-t border-[#1E1E24] bg-[#101014]">
        <div className="no-scrollbar mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-[11px] font-medium whitespace-nowrap">
            {SUBBAR_LINKS.map((sub) => {
              const Icon = sub.icon;
              const isSubActive = Boolean(
                sub.matchPrefix && pathname.startsWith(sub.matchPrefix)
              );
              return (
                <Link
                  key={sub.label}
                  href={sub.href}
                  prefetch={true}
                  className={`inline-flex items-center gap-1.5 transition-colors ${
                    isSubActive
                      ? "font-bold text-[#F97316]"
                      : "text-[#A1A1AA] hover:text-[#F97316]"
                  }`}
                >
                  <Icon
                    className={`h-3 w-3 ${isSubActive ? "text-[#F97316]" : "text-[#71717A]"}`}
                  />
                  <span>{sub.label}</span>
                </Link>
              );
            })}
          </div>
          <Link
            href="/terms"
            className="hidden shrink-0 text-[11px] text-[#71717A] transition-colors hover:text-[#FAFAFA] md:inline-block"
          >
            0% GP Beta · นโยบายคุ้มครองนักพัฒนา
          </Link>
        </div>
      </div>

      {/* Compact Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#27272A] bg-[#09090B] px-4 py-3 xl:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-2.5 md:hidden">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเกม, สตูดิโอ..."
              className="h-8 w-full rounded-[2px] border border-[#27272A] bg-[#121215] pl-8 pr-3 text-xs text-[#FAFAFA] placeholder-[#A1A1AA] focus:border-[#F97316] focus:outline-none"
            />
          </form>

          <nav className="divide-y divide-[#1C1C20]">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item.id);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  prefetch={true}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`flex items-center justify-between py-2 pl-2.5 pr-1 text-sm font-medium ${
                    isActive
                      ? "border-l-2 border-[#F97316] text-[#FAFAFA]"
                      : "border-l-2 border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === "number" && item.count > 0 && (
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? "text-[#F97316]" : "text-[#A1A1AA]"
                      }`}
                    >
                      ({item.count})
                    </span>
                  )}
                </Link>
              );
            })}

            {user ? (
              <div className="space-y-1 py-2 pl-2.5 pr-1">
                {isAdminEmail(user.email) && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-1.5 py-1.5 text-xs font-semibold text-[#F97316]"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span>จัดการเกม (Admin)</span>
                  </Link>
                )}
                <div className="flex items-center justify-between py-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#F97316] text-[10px] font-bold text-[#09090B]">
                      {user.avatarInitials}
                    </span>
                    <span className="truncate text-xs font-medium text-[#FAFAFA]">
                      {user.displayName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void signOut();
                    }}
                    className="inline-flex shrink-0 items-center gap-1 text-xs text-[#A1A1AA] hover:text-rose-400"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>ออกจากระบบ</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal();
                  }}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#121215] text-xs font-semibold text-[#FAFAFA] hover:border-[#F97316] hover:text-[#F97316]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#F97316]" />
                  <span>เข้าสู่ระบบ</span>
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <img
            src="/images/siam-mark.png"
            alt=""
            aria-hidden="true"
            className="h-6 w-6 shrink-0 object-contain"
          />
          <span className="text-[20px] font-extrabold uppercase tracking-[0.24em] text-[#F97316]">
            SIAM
          </span>
        </Link>
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarInner />
    </Suspense>
  );
}
