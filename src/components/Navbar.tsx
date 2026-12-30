"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Menu, X, LogIn, LogOut, Shield } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { isAdminEmail } from "@/lib/admin";
import type { GameCategory } from "@/types/game";

interface NavItem {
  id: "home" | "webgl" | "demo" | "library" | "submit";
  href: string;
  label: string;
  category?: GameCategory;
  count?: number;
}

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

  // Clear optimistic pending indicator once navigation completes
  useEffect(() => {
    setPendingNavId(null);
  }, [pathname, categoryParam]);

  // Keep activeCategory synced when arriving via URL / browser back-forward
  useEffect(() => {
    if (pathname !== "/") return;
    if (categoryParam === "WebGL Demo") {
      setActiveCategory("WebGL Demo");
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
      id: "demo",
      href: "/?category=Demo",
      label: "เกมเดโม",
      category: "Free",
    },
    { id: "library", href: "/library", label: "คลังเกม", count: library.length },
    { id: "submit", href: "/submit", label: "ส่งเกม" },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    setMobileMenuOpen(false);

    // Same-page Home tab switch: 0ms instant React state + silent URL update (no server round-trip)
    if (item.category && pathname === "/") {
      e.preventDefault();
      setPendingNavId(null);
      setActiveCategory(item.category);
      window.history.replaceState(null, "", item.href);
      return;
    }

    // Same-page non-category tab (e.g., already on /library or /submit): no-op
    if (!item.category && pathname === item.href) {
      e.preventDefault();
      setPendingNavId(null);
      return;
    }

    // Cross-route switch: snap active underline immediately on mouse click (0ms optimistic feedback)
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
      case "demo":
        return pathname === "/" && activeCategory === "Free";
      case "library":
        return pathname === "/library";
      case "submit":
        return pathname === "/submit";
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Heavy Minimal Wordmark + Primary Nav */}
        <div className="flex h-full items-center gap-7">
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
            <span className="text-[21px] font-extrabold uppercase tracking-[0.24em] text-[#FF5A1F] transition-colors group-hover:text-[#E04810]">
              SIAM
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden h-full items-center gap-1 lg:flex" aria-label="เมนูหลัก">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item.id);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  prefetch={true}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`relative flex h-full items-center gap-1.5 px-3 text-sm font-medium transition-colors duration-75 ${
                    isActive
                      ? "text-[#FAFAFA]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === "number" && item.count > 0 && (
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isActive ? "text-[#FF5A1F]" : "text-[#A1A1AA]"
                      }`}
                    >
                      ({item.count})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#FF5A1F]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Search + Auth */}
        <div className="flex flex-1 items-center justify-end gap-2.5">
          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden w-full max-w-[260px] md:block lg:max-w-[280px]"
          >
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเกม, สตูดิโอ..."
              aria-label="ค้นหาเกม"
              className="h-8 w-full rounded-[2px] border border-[#27272A] bg-[#121215] pl-8 pr-7 text-xs text-[#FAFAFA] placeholder-[#A1A1AA]/75 transition-colors focus:border-[#52525B] focus:bg-[#18181B] focus:outline-none"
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
                  className="flex h-8 items-center gap-2 rounded-[2px] border border-[#27272A] bg-[#121215] px-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:bg-[#18181C]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#FF5A1F] text-[10px] font-bold text-[#09090B]">
                    {user.avatarInitials}
                  </span>
                  <span className="hidden max-w-[110px] truncate sm:inline">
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
                          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#FF5A1F] hover:bg-[#1F1F23]"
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
                className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#121215] px-3 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#FF5A1F]" />
                <span>เข้าสู่ระบบ</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="เปิดเมนูนำทาง"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#121215] text-[#FAFAFA] hover:bg-[#1F1F23] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#27272A] bg-[#09090B] px-4 py-3 lg:hidden">
          <div className="mb-2.5 flex items-center justify-between">
            <Link
              href="/"
              onClick={() => {
                setSearchQuery("");
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2"
            >
              <img
                src="/images/siam-mark.png"
                alt=""
                aria-hidden="true"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <span className="text-sm font-extrabold uppercase tracking-[0.24em] text-[#FF5A1F]">
                SIAM
              </span>
            </Link>
            <span className="text-[11px] text-[#71717A]">เมนู</span>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative mb-2.5">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเกม, สตูดิโอ..."
              className="h-8 w-full rounded-[2px] border border-[#27272A] bg-[#121215] pl-8 pr-3 text-xs text-[#FAFAFA] placeholder-[#A1A1AA] focus:border-[#52525B] focus:outline-none"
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
                      ? "border-l-2 border-[#FF5A1F] text-[#FAFAFA]"
                      : "border-l-2 border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === "number" && item.count > 0 && (
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? "text-[#FF5A1F]" : "text-[#A1A1AA]"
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
                    className="flex items-center gap-1.5 py-1.5 text-xs font-semibold text-[#FF5A1F]"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span>จัดการเกม (Admin)</span>
                  </Link>
                )}
                <div className="flex items-center justify-between py-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#FF5A1F] text-[10px] font-bold text-[#09090B]">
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
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#121215] text-xs font-semibold text-[#FAFAFA] hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#FF5A1F]" />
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
          <span className="text-[21px] font-extrabold uppercase tracking-[0.24em] text-[#FF5A1F]">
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
