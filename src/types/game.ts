export type GameBadge = "WebGL" | "THAI DEV" | "NEW" | "AI-ASSISTED" | "EARLY ACCESS";

export type GameCategory =
  | "All"
  | "WebGL Demo"
  | "Action"
  | "Dark Fantasy"
  | "AI-Assisted"
  | "Free";

export type Platform = "Windows" | "WebGL" | "macOS";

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
  priceTHB: number; // 0 = Free
  originalPriceTHB?: number;
  coverImage: string;
  bannerImage: string;
  screenshots: GameScreenshot[];
  hasWebGLDemo: boolean;
  webglDemoUrl?: string;
  webglThemeAccent?: string;
  downloadUrl?: string;
  isFeatured?: boolean;
  isAIAssisted?: boolean;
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
  purchasedAt: string;
  paymentMethod: "PromptPay" | "Free Claim";
  orderRef: string;
  status: "verified" | "pending_verification";
  playtimeHours: number;
}

export interface MockUser {
  id: string;
  displayName: string;
  handle: string;
  email: string;
  avatarInitials: string;
  isLoggedIn: boolean;
}

/**
 * Supabase-ready Database schema definition for future integration.
 * Matches tables defined in `supabase/schema.sql`.
 */
export interface SupabaseDatabase {
  public: {
    Tables: {
      games: {
        Row: {
          id: string;
          slug: string;
          title: string;
          thai_title: string;
          tagline: string;
          description: string;
          developer: string;
          release_date: string;
          file_size: string;
          platforms: Platform[];
          categories: string[];
          badges: GameBadge[];
          price_thb: number;
          original_price_thb: number | null;
          cover_image: string;
          banner_image: string;
          has_webgl_demo: boolean;
          webgl_demo_url: string | null;
          download_url: string | null;
          is_featured: boolean;
          created_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          amount_thb: number;
          order_ref: string;
          slip_url: string | null;
          status: "pending_verification" | "verified" | "rejected";
          created_at: string;
        };
      };
      user_library: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          order_id: string | null;
          acquired_at: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          game_id: string;
          user_id: string;
          rating: number;
          recommended: boolean;
          comment: string;
          created_at: string;
        };
      };
    };
  };
}
