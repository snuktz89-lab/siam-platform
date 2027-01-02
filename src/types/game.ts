export type GameBadge =
  | "WebGL"
  | "THAI DEV"
  | "NEW"
  | "AI-ASSISTED"
  | "EARLY ACCESS"
  | "IN DEVELOPMENT";

export type GameCategory =
  | "All"
  | "WebGL Demo"
  | "Action"
  | "Dark Fantasy"
  | "AI-Assisted"
  | "In Development"
  | "Free";

export type Platform = "Windows" | "WebGL" | "macOS";

export type OrderStatus = "pending" | "approved" | "rejected";

export interface SystemRequirements {
  os: string;
  processor: string;
  memory: string;
  graphics: string;
  storage: string;
}

export interface GameReview {
  id: string;
  author: string;
  avatarInitials: string;
  rating: number; // 1-5
  hoursPlayed: number;
  date: string;
  recommended: boolean;
  comment: string;
}

export interface GameScreenshot {
  id: string;
  url: string;
  caption: string;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  thaiTitle: string;
  tagline: string;
  description: string;
  highlights: string[];
  developer: string;
  developerLocation: string;
  releaseDate: string;
  fileSize: string;
  platforms: Platform[];
  categories: Exclude<GameCategory, "All">[];
  badges: GameBadge[];
  priceTHB: number; // Retained for future monetization compatibility
  originalPriceTHB?: number;
  hasInGamePurchases: boolean;
  inGamePurchaseNote?: string;
  coverImage: string;
  bannerImage: string;
  screenshots: GameScreenshot[];
  hasWebGLDemo: boolean;
  webglDemoUrl?: string;
  openExternal?: boolean;
  webglThemeAccent?: string;
  downloadUrl?: string;
  isFeatured?: boolean;
  isAIAssisted?: boolean;
  isInDevelopment?: boolean;
  aiDisclosure?: string;
  rating: number;
  reviewCount: number;
  systemRequirements: {
    minimum: SystemRequirements;
    recommended: SystemRequirements;
  };
  reviews: GameReview[];
}

export interface LibraryEntry {
  gameId: string;
  gameSlug: string;
  addedAt: string;
  playtimeHours: number;
}

export interface AuthUser {
  id: string;
  displayName: string;
  email: string;
  avatarInitials: string;
  avatarUrl?: string;
}

/**
 * Supabase-ready Database schema definition matching `supabase/schema.sql`.
 */
export interface SupabaseDatabase {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          handle: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      games: {
        Row: {
          id: string;
          slug: string;
          title: string;
          thai_title: string;
          tagline: string;
          description: string;
          developer: string;
          developer_location: string;
          release_date: string;
          file_size: string;
          file_key: string; // Private R2 object key (server-side only)
          platforms: Platform[];
          categories: string[];
          badges: GameBadge[];
          price_thb: number;
          original_price_thb: number | null;
          cover_image: string;
          banner_image: string;
          has_webgl_demo: boolean;
          webgl_demo_url: string | null;
          open_external: boolean;
          is_featured: boolean;
          is_ai_assisted: boolean;
          created_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          amount_thb: number;
          slip_url: string | null;
          status: OrderStatus;
          order_ref: string;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
}
