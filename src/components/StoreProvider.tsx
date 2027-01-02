"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  addUserLibraryGameInSupabase,
  fetchUserLibraryFromSupabase,
  getBrowserSupabaseClient,
  getMergedApprovedGames,
  mapSupabaseUser,
  removeUserLibraryGameInSupabase,
} from "@/lib/supabase";
import type { AuthUser, Game, GameCategory, LibraryEntry } from "@/types/game";

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeCategory: GameCategory;
  setActiveCategory: (category: GameCategory) => void;
  catalogGames: Game[];
  refreshCatalogGames: () => Promise<void>;
  library: LibraryEntry[];
  libraryLoading: boolean;
  isOwned: (gameId: string) => boolean;
  getLibraryEntry: (gameId: string) => LibraryEntry | undefined;
  addGameToLibrary: (game: Game) => Promise<void>;
  removeGameFromLibrary: (game: Game) => Promise<void>;
  wishlist: string[];
  isWishlisted: (gameSlugOrId: string) => boolean;
  toggleWishlist: (game: Game) => void;
  activeWebGLGame: Game | null;
  openWebGLDemo: (game: Game) => void;
  closeWebGLDemo: () => void;
  // Retained for future PromptPay checkout reactivation
  checkoutGame: Game | null;
  openCheckout: (game: Game) => void;
  closeCheckout: () => void;
  supportModalOpen: boolean;
  openSupportModal: () => void;
  closeSupportModal: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = "siam_library_f2p_v1";
const WISHLIST_STORAGE_KEY = "siam_wishlist_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<GameCategory>("All");
  const [catalogGames, setCatalogGames] = useState<Game[]>([]);
  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistHydrated, setWishlistHydrated] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [activeWebGLGame, setActiveWebGLGame] = useState<Game | null>(null);
  const [checkoutGame, setCheckoutGame] = useState<Game | null>(null);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 1. Sync live Supabase Auth session when configured
  useEffect(() => {
    const supabase = getBrowserSupabaseClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.session?.user ? mapSupabaseUser(data.session.user) : null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (active) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ? mapSupabaseUser(session.user) : null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const refreshCatalogGames = useCallback(async () => {
    try {
      const merged = await getMergedApprovedGames();
      setCatalogGames(merged);
    } catch {
      // Keep current catalogGames on transient error
    }
  }, []);

  // Load live approved games from Supabase so / and /library stay fresh immediately
  useEffect(() => {
    void refreshCatalogGames();
  }, [refreshCatalogGames]);

  // 2. Hydrate library: from Supabase `public.user_library` when signed in, else localStorage
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      let cancelled = false;
      setLibraryLoading(true);
      fetchUserLibraryFromSupabase()
        .then((rows) => {
          if (cancelled) return;
          const entries: LibraryEntry[] = [];
          for (const row of rows) {
            const game = catalogGames.find((g) => g.slug === row.game_slug);
            entries.push({
              gameId: game ? game.id : row.game_slug,
              gameSlug: row.game_slug,
              addedAt: row.added_at.slice(0, 10),
              playtimeHours: 0,
            });
          }
          setLibrary(entries);
        })
        .catch(() => {
          // Keep current state on transient error
        })
        .finally(() => {
          if (!cancelled) {
            setLibraryLoading(false);
            setHydrated(true);
          }
        });

      return () => {
        cancelled = true;
      };
    }

    // Guest fallback: localStorage
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LibraryEntry[];
        if (Array.isArray(parsed)) {
          setLibrary(parsed);
        }
      } else {
        setLibrary([]);
      }
    } catch {
      setLibrary([]);
    } finally {
      setHydrated(true);
    }
  }, [authLoading, user, catalogGames]);

  // Persist guest library changes in localStorage
  useEffect(() => {
    if (!hydrated || user) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // Ignore storage write errors
    }
  }, [library, hydrated, user]);

  // Hydrate & persist Wishlist in localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setWishlistHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!wishlistHydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage errors
    }
  }, [wishlist, wishlistHydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openAuthModal = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setToastMessage("ออกจากระบบเรียบร้อยแล้ว");
  }, []);

  const isOwned = useCallback(
    (gameId: string) =>
      library.some(
        (entry) => entry.gameId === gameId || entry.gameSlug === gameId
      ),
    [library]
  );

  const getLibraryEntry = useCallback(
    (gameId: string) =>
      library.find(
        (entry) => entry.gameId === gameId || entry.gameSlug === gameId
      ),
    [library]
  );

  const addGameToLibrary = useCallback(
    async (game: Game) => {
      const alreadyIn = library.some((item) => item.gameId === game.id);
      if (alreadyIn) {
        setToastMessage(`"${game.title}" อยู่ในคลังเกมของคุณแล้ว`);
        return;
      }

      const newEntry: LibraryEntry = {
        gameId: game.id,
        gameSlug: game.slug,
        addedAt: new Date().toISOString().slice(0, 10),
        playtimeHours: 0,
      };
      setLibrary((prev) => [newEntry, ...prev]);

      if (user) {
        const ok = await addUserLibraryGameInSupabase(user.id, game.slug);
        if (!ok) {
          setToastMessage("บันทึกเข้าคลังบนเบราว์เซอร์แล้ว (ซิงก์ Supabase ไม่สำเร็จ)");
          return;
        }
      }

      setToastMessage(`เพิ่ม "${game.title}" เข้าคลังเกมเรียบร้อยแล้ว`);
    },
    [library, user]
  );

  const removeGameFromLibrary = useCallback(
    async (game: Game) => {
      setLibrary((prev) => prev.filter((item) => item.gameId !== game.id));

      if (user) {
        await removeUserLibraryGameInSupabase(user.id, game.slug);
      }

      setToastMessage(`นำ "${game.title}" ออกจากคลังเกมแล้ว`);
    },
    [user]
  );

  const isWishlisted = useCallback(
    (gameSlugOrId: string) => wishlist.includes(gameSlugOrId),
    [wishlist]
  );

  const toggleWishlist = useCallback((game: Game) => {
    setWishlist((prev) => {
      const exists = prev.includes(game.slug) || prev.includes(game.id);
      if (exists) {
        setToastMessage(`นำ "${game.title}" ออกจาก Wishlist แล้ว`);
        return prev.filter((item) => item !== game.slug && item !== game.id);
      }
      setToastMessage(`เพิ่ม "${game.title}" เข้า Wishlist เรียบร้อยแล้ว`);
      return [game.slug, ...prev];
    });
  }, []);

  const openWebGLDemo = useCallback((game: Game) => {
    if (
      game.openExternal &&
      game.webglDemoUrl &&
      /^https?:\/\//i.test(game.webglDemoUrl)
    ) {
      window.open(game.webglDemoUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setActiveWebGLGame(game);
  }, []);

  const closeWebGLDemo = useCallback(() => {
    setActiveWebGLGame(null);
  }, []);

  const openCheckout = useCallback((game: Game) => {
    setCheckoutGame(game);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutGame(null);
  }, []);

  const openSupportModal = useCallback(() => {
    setSupportModalOpen(true);
  }, []);

  const closeSupportModal = useCallback(() => {
    setSupportModalOpen(false);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      user,
      authLoading,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signOut,
      searchQuery,
      setSearchQuery,
      activeCategory,
      setActiveCategory,
      catalogGames,
      refreshCatalogGames,
      library,
      libraryLoading,
      isOwned,
      getLibraryEntry,
      addGameToLibrary,
      removeGameFromLibrary,
      wishlist,
      isWishlisted,
      toggleWishlist,
      activeWebGLGame,
      openWebGLDemo,
      closeWebGLDemo,
      checkoutGame,
      openCheckout,
      closeCheckout,
      supportModalOpen,
      openSupportModal,
      closeSupportModal,
      toastMessage,
      showToast,
    }),
    [
      user,
      authLoading,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signOut,
      searchQuery,
      activeCategory,
      catalogGames,
      refreshCatalogGames,
      library,
      libraryLoading,
      isOwned,
      getLibraryEntry,
      addGameToLibrary,
      removeGameFromLibrary,
      wishlist,
      isWishlisted,
      toggleWishlist,
      activeWebGLGame,
      openWebGLDemo,
      closeWebGLDemo,
      checkoutGame,
      openCheckout,
      closeCheckout,
      supportModalOpen,
      openSupportModal,
      closeSupportModal,
      toastMessage,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[90] flex items-center gap-2.5 rounded-[2px] border-l-2 border-[#F97316] bg-[#121215] px-4 py-2.5 text-sm text-[#FAFAFA] shadow-2xl shadow-black/80"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
