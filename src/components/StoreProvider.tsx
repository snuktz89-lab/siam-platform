"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_LIBRARY, MOCK_USER } from "@/data/mockGames";
import type { Game, LibraryEntry, MockUser } from "@/types/game";

interface StoreContextValue {
  user: MockUser;
  toggleLogin: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  library: LibraryEntry[];
  isOwned: (gameId: string) => boolean;
  getLibraryEntry: (gameId: string) => LibraryEntry | undefined;
  addGameToLibrary: (
    game: Game,
    method: "PromptPay" | "Free Claim",
    orderRef: string
  ) => void;
  activeWebGLGame: Game | null;
  openWebGLDemo: (game: Game) => void;
  closeWebGLDemo: () => void;
  checkoutGame: Game | null;
  openCheckout: (game: Game) => void;
  closeCheckout: () => void;
  supportModalOpen: boolean;
  openSupportModal: () => void;
  closeSupportModal: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = "siam_library_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MockUser>(MOCK_USER);
  const [searchQuery, setSearchQuery] = useState("");
  const [library, setLibrary] = useState<LibraryEntry[]>(INITIAL_LIBRARY);
  const [hydrated, setHydrated] = useState(false);

  const [activeWebGLGame, setActiveWebGLGame] = useState<Game | null>(null);
  const [checkoutGame, setCheckoutGame] = useState<Game | null>(null);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LibraryEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLibrary(parsed);
        }
      }
    } catch {
      // Ignore storage read errors in restricted browsers
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // Ignore storage write errors
    }
  }, [library, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const toggleLogin = useCallback(() => {
    setUser((prev) => {
      const nextState = !prev.isLoggedIn;
      setToastMessage(
        nextState
          ? `ยินดีต้อนรับกลับ, ${prev.displayName}`
          : "ออกจากระบบเรียบร้อยแล้ว (โหมดผู้เยี่ยมชม)"
      );
      return { ...prev, isLoggedIn: nextState };
    });
  }, []);

  const isOwned = useCallback(
    (gameId: string) => library.some((entry) => entry.gameId === gameId),
    [library]
  );

  const getLibraryEntry = useCallback(
    (gameId: string) => library.find((entry) => entry.gameId === gameId),
    [library]
  );

  const addGameToLibrary = useCallback(
    (game: Game, method: "PromptPay" | "Free Claim", orderRef: string) => {
      setLibrary((prev) => {
        if (prev.some((item) => item.gameId === game.id)) return prev;
        const newEntry: LibraryEntry = {
          gameId: game.id,
          purchasedAt: new Date().toISOString().slice(0, 10),
          paymentMethod: method,
          orderRef,
          status: method === "Free Claim" ? "verified" : "pending_verification",
          playtimeHours: 0,
        };
        return [newEntry, ...prev];
      });
    },
    []
  );

  const openWebGLDemo = useCallback((game: Game) => {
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
      toggleLogin,
      searchQuery,
      setSearchQuery,
      library,
      isOwned,
      getLibraryEntry,
      addGameToLibrary,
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
      toggleLogin,
      searchQuery,
      library,
      isOwned,
      getLibraryEntry,
      addGameToLibrary,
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
          className="fixed bottom-4 right-4 z-[90] flex items-center gap-2.5 rounded-[2px] border-l-2 border-[#FF5A1F] bg-[#121215] px-4 py-2.5 text-sm text-[#FAFAFA] shadow-2xl shadow-black/80"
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
