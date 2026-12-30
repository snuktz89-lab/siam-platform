import type { Game, GameCategory, LibraryEntry, MockUser } from "@/types/game";

export const CATEGORY_FILTERS: { id: GameCategory; label: string }[] = [
  { id: "All", label: "ทั้งหมด" },
  { id: "WebGL Demo", label: "WebGL Demo" },
  { id: "Action", label: "Action" },
  { id: "Dark Fantasy", label: "Dark Fantasy" },
  { id: "AI-Assisted", label: "AI-Assisted" },
  { id: "Free", label: "เล่นฟรี (Free)" },
];

export const MOCK_USER: MockUser = {
  id: "usr_siam_001",
  displayName: "กิตติพศ (Kittipot)",
  handle: "@kittipot_th",
  email: "kittipot.indie@example.com",
  avatarInitials: "KP",
  isLoggedIn: true,
};

export const INITIAL_LIBRARY: LibraryEntry[] = [
  {
    gameId: "game-krung-thep-eclipse",
    purchasedAt: "2026-12-18",
    paymentMethod: "PromptPay",
    orderRef: "SI-261218-8841",
    status: "verified",
    playtimeHours: 6.4,
  },
  {
    gameId: "game-suvarnabhumi-drifter",
    purchasedAt: "2026-12-22",
    paymentMethod: "Free Claim",
    orderRef: "SI-FREE-3092",
    status: "verified",
    playtimeHours: 2.1,
  },
];

export const MOCK_GAMES: Game[] = [
  {
    id: "game-krung-thep-eclipse",
    slug: "krung-thep-eclipse",
    title: "Krung Thep: Eclipse",
    thaiTitle: "กรุงเทพฯ จันทรคราส",
    tagline:
      "เกม Action RPG แนว Dark Fantasy กลางกรุงเทพฯ ยุคสุริยคราสสีเลือด ปลดปล่อยคมกริชโบราณทวงคืนแสงสุดท้าย",
    description:
      "เมื่อปรากฏการณ์จันทรคราสสีทองทาบลงเหนือพระปรางค์กลางกรุง วิญญาณบรรพชนและอสูรในตำนานต่างตื่นขึ้นจากเงามืด คุณคือ 'ขุนพยัคฆ์' นักล่าเงาคนสุดท้ายที่ต้องผสานศาสตร์อาคมไทยโบราณเข้ากับระบบต่อสู้แบบ Parry จังหวะแม่นยำ สำรวจตรอกฝนพรำ วัดร้างริมเจ้าพระยา และปราบบอสยักษ์ในโลกที่ออกแบบด้วยงานศิลป์ไทยร่วมสมัยระดับ AAA Indie",
    highlights: [
      "ระบบต่อสู้ Parry & Counter ความเร็วสูง ผสานอาคม 4 ธาตุจากคัมภีร์โบราณ",
      "รองรับ WebGL Demo เล่นฉากบอสฝึกหัดได้ทันทีบนเบราว์เซอร์โดยไม่ต้องติดตั้ง",
      "งานเสียงดนตรีไทยร่วมสมัยผสม Dark Orchestral บันทึกเสียงจริงโดยนักดนตรีไทย",
      "รองรับภาษาไทยเต็มรูปแบบทั้ง UI ซับไตเติล และเสียงพากย์ตัวละครหลัก",
    ],
    developer: "Naga Forge Studio",
    developerLocation: "กรุงเทพมหานคร",
    releaseDate: "15 ธ.ค. 2026",
    fileSize: "4.8 GB",
    platforms: ["Windows", "WebGL"],
    categories: ["WebGL Demo", "Action", "Dark Fantasy"],
    badges: ["THAI DEV", "WebGL", "NEW"],
    priceTHB: 249,
    originalPriceTHB: 299,
    coverImage: "/images/games/krung-thep-eclipse.jpg",
    bannerImage: "/images/games/krung-thep-eclipse.jpg",
    screenshots: [
      {
        id: "kte-1",
        url: "/images/games/krung-thep-eclipse.jpg",
        caption: "ลานพระปรางค์กลางสายฝนใต้จันทรคราสสีทอง — ฉากเปิดบทที่ 1",
      },
      {
        id: "kte-2",
        url: "/images/games/ayutthaya-echoes.jpg",
        caption: "วิหารบรรพชนและเขตแดนต้องห้ามก่อนเผชิญหน้าบอสผู้พิทักษ์",
      },
      {
        id: "kte-3",
        url: "/images/games/krasue-nocturne.jpg",
        caption: "ตรอกหมอกรัตติกาลในเขตชานเมืองที่เต็มไปด้วยเงาวิญญาณ",
      },
    ],
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-krung-thep",
    webglThemeAccent: "#D4AF37",
    downloadUrl: "#download-krung-thep-eclipse-win64.exe",
    isFeatured: true,
    isAIAssisted: false,
    rating: 4.9,
    reviewCount: 184,
    systemRequirements: {
      minimum: {
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-8400 / AMD Ryzen 5 2600",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1060 6GB / Radeon RX 580",
        storage: "6 GB available space",
      },
      recommended: {
        os: "Windows 11 (64-bit)",
        processor: "Intel Core i7-10700 / AMD Ryzen 5 5600X",
        memory: "16 GB RAM",
        graphics: "NVIDIA RTX 2060 / Radeon RX 6600 XT",
        storage: "6 GB SSD space",
      },
    },
    reviews: [
      {
        id: "rev-1",
        author: "Phattarapol_GG",
        avatarInitials: "PG",
        rating: 5,
        hoursPlayed: 14.2,
        date: "26 ธ.ค. 2026",
        recommended: true,
        comment:
          "จังหวะ Parry โคตรมันส์! งานภาพพระปรางค์ตอนฝนตกคือสวยขนลุก ลองเล่น WebGL Demo แค่ 5 นาทีต้องกดโอน PromptPay ซื้อตัวเต็มทันที คุ้มเกินราคา 249 บาทมากครับ",
      },
      {
        id: "rev-2",
        author: "NamoDarkSouls",
        avatarInitials: "ND",
        rating: 5,
        hoursPlayed: 9.8,
        date: "21 ธ.ค. 2026",
        recommended: true,
        comment:
          "ดีใจมากที่เห็นเกม Dark Fantasy ฝีมือคนไทยทำฟีลลิ่งการตีหนักแน่นขนาดนี้ บอสตัวที่สองโหดกำลังดีเลย รออัปเดต DLC นะครับ",
      },
    ],
  },
  {
    id: "game-naga-protocol",
    slug: "naga-protocol",
    title: "Naga Protocol",
    thaiTitle: "นาคา โปรโตคอล",
    tagline:
      "Action Roguelite ไซเบอร์พังก์เหนือแม่น้ำเจ้าพระยา พัฒนาด้วย AI-Assisted Procedural Boss & Combat",
    description:
      "ปี พ.ศ. 2620 ระบบป้องกันภัย AI รูปทรงพญานาคจักรกล 'NAGA-09' เกิดความคลั่งและปิดผนึกสะพานลอยฟ้ากลางกรุงเทพฯ คุณต้องสวมบทนักรบไซเบอร์ตะลุยด่านแบบ Roguelite ที่ปรับเปลี่ยนโครงสร้างฉากและรูปแบบการโจมตีของศัตรูตามสไตล์การเล่นของคุณแบบเรียลไทม์",
    highlights: [
      "ระบบบอสปรับตัวตามสไตล์ผู้เล่นด้วย AI-Assisted Behavior Director",
      "อาวุธคู่ไซเบอร์และชิปอัปเกรดกว่า 60 แบบ สร้างคอมโบไม่ซ้ำกันในทุกรอบ",
      "ทดลองเล่น WebGL Demo ด่าน Arena โหมดจับเวลาได้ทันทีบนหน้าเว็บ",
    ],
    developer: "Siam Synth Labs",
    developerLocation: "เชียงใหม่",
    releaseDate: "28 พ.ย. 2026",
    fileSize: "1.9 GB",
    platforms: ["Windows", "WebGL"],
    categories: ["WebGL Demo", "Action", "AI-Assisted"],
    badges: ["WebGL", "AI-ASSISTED", "THAI DEV"],
    priceTHB: 149,
    coverImage: "/images/games/naga-protocol.jpg",
    bannerImage: "/images/games/naga-protocol.jpg",
    screenshots: [
      {
        id: "np-1",
        url: "/images/games/naga-protocol.jpg",
        caption: "พญานาคจักรกล NAGA-09 บนสะพานลอยฟ้ากลางพายุฝน",
      },
      {
        id: "np-2",
        url: "/images/games/suvarnabhumi-drifter.jpg",
        caption: "ทางด่วนนีออนโซนชั้นล่างที่เต็มไปด้วยโดรนลาดตระเวน",
      },
    ],
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-naga-protocol",
    webglThemeAccent: "#38BDF8",
    downloadUrl: "#download-naga-protocol-win64.exe",
    isFeatured: true,
    isAIAssisted: true,
    aiDisclosure:
      "เกมนี้ใช้ AI ช่วยสร้างคอนเซ็ปต์ฉากเบื้องต้นและระบบปรับสมดุลพฤติกรรมศัตรู โดยงานศิลป์หลัก โค้ดเกมเพลย์ และดนตรีประกอบทั้งหมดได้รับการปรับแต่งและกำกับโดยทีมพัฒนาไทย",
    rating: 4.7,
    reviewCount: 112,
    systemRequirements: {
      minimum: {
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i3-10100 / AMD Ryzen 3 3100",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 960 / Intel Iris Xe",
        storage: "2.5 GB available space",
      },
      recommended: {
        os: "Windows 11 (64-bit)",
        processor: "Intel Core i5-11400 / AMD Ryzen 5 3600",
        memory: "16 GB RAM",
        graphics: "NVIDIA GTX 1660 Super / RX 5600 XT",
        storage: "3 GB SSD space",
      },
    },
    reviews: [
      {
        id: "rev-np-1",
        author: "CyberMekong",
        avatarInitials: "CM",
        rating: 5,
        hoursPlayed: 8.5,
        date: "19 ธ.ค. 2026",
        recommended: true,
        comment:
          "เล่นเพลินจัด จังหวะ Dash หลบเลเซอร์พญานาคสะใจมาก ราคาแค่ 149 บาทเหมือนซื้อกาแฟสองแก้วแต่เล่นได้เป็นสิบชั่วโมง",
      },
    ],
  },
  {
    id: "game-suvarnabhumi-drifter",
    slug: "suvarnabhumi-drifter",
    title: "Suvarnabhumi Drifter",
    thaiTitle: "สุวรรณภูมิ ดริฟเตอร์",
    tagline:
      "ซิ่งตุ๊กตุ๊กเทอร์โบดริฟต์ฝ่าสายฝนกลางเยาวราชยามค่ำคืน เล่นฟรีทั้งบน WebGL และ Windows!",
    description:
      "ปลุกตำนานตุ๊กตุ๊กแต่งซิ่งแห่งมหานคร! ดริฟต์เข้าโค้งไฟแลบกลางถนนเยาวราช ถนนราชดำเนิน และทางด่วนริมน้ำ ทำคอมโบ Drift Multiplier แข่งทำเวลาบน Leaderboard ระดับประเทศ ปรับแต่งเครื่องยนต์ ท่อไอเสีย และสีทองเมทัลลิกได้เต็มที่ ไม่มี Pay-to-Win เล่นฟรี 100%",
    highlights: [
      "เล่นฟรี 100% ทั้งเวอร์ชัน WebGL บนเบราว์เซอร์และไฟล์ติดตั้ง Windows",
      "สนามแข่ง 5 เส้นทางแลนด์มาร์กกรุงเทพฯ ยามค่ำคืนพร้อมฟิสิกส์ดริฟต์สุดลื่น",
      "ซาวด์แทร็ก Synthwave ผสมหมอลำเบสหนักเร่งอะดรีนาลีน",
    ],
    developer: "TukTuk Turbo Collective",
    developerLocation: "นนทบุรี",
    releaseDate: "05 ธ.ค. 2026",
    fileSize: "860 MB",
    platforms: ["WebGL", "Windows"],
    categories: ["WebGL Demo", "Action", "Free"],
    badges: ["WebGL", "THAI DEV"],
    priceTHB: 0,
    coverImage: "/images/games/suvarnabhumi-drifter.jpg",
    bannerImage: "/images/games/suvarnabhumi-drifter.jpg",
    screenshots: [
      {
        id: "sd-1",
        url: "/images/games/suvarnabhumi-drifter.jpg",
        caption: "โค้งหักศอกถนนเยาวราชหลังฝนตก พร้อมระบบ Nitro Spark",
      },
      {
        id: "sd-2",
        url: "/images/games/boba-alchemist.jpg",
        caption: "โซนตลาดโต้รุ่งจุดเช็กพอยต์เติมเทอร์โบ",
      },
    ],
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-suvarnabhumi",
    webglThemeAccent: "#F59E0B",
    downloadUrl: "#download-suvarnabhumi-drifter-win64.zip",
    isFeatured: true,
    isAIAssisted: false,
    rating: 4.8,
    reviewCount: 245,
    systemRequirements: {
      minimum: {
        os: "Windows 10 / Modern WebGL2 Browser",
        processor: "Dual Core 2.4 GHz",
        memory: "4 GB RAM",
        graphics: "Integrated GPU (WebGL2 supported)",
        storage: "1 GB available space",
      },
      recommended: {
        os: "Windows 11 / Chrome or Edge Latest",
        processor: "Quad Core 3.0 GHz+",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1050 Ti หรือเทียบเท่า",
        storage: "1 GB SSD space",
      },
    },
    reviews: [
      {
        id: "rev-sd-1",
        author: "DriftKing_BKK",
        avatarInitials: "DK",
        rating: 5,
        hoursPlayed: 5.3,
        date: "24 ธ.ค. 2026",
        recommended: true,
        comment:
          "เล่นผ่าน WebGL ในเบราว์เซอร์ลื่นหัวแตก! เพลงหมอลำ Synthwave คือทีเด็ด อยากให้ทีมงานทำโหมด Multiplayer กับเพื่อนมากครับ",
      },
    ],
  },
  {
    id: "game-krasue-nocturne",
    slug: "krasue-nocturne",
    title: "Krasue Nocturne",
    thaiTitle: "กระสือ รัตติกาล",
    tagline:
      "เกมสยองขวัญเอาชีวิตรอดคติชนไทย ท่ามกลางสวนกล้วยและเรือนไม้ใต้ถุนสูงยามเที่ยงคืน",
    description:
      "เมื่อรถของคุณเสียกลางหมู่บ้านเก่าในชนบทอีสานพร้อมพายุฝนที่ตัดขาดสัญญาณโทรศัพท์ สิ่งเดียวที่นำทางคือตะเกียงน้ำมันทองเหลืองและเสียงลมหวีดหวิวท่ามกลางกอไผ่ ไขปริศนาคำสาปเรือนไม้โบราณ หลบซ่อนจากแสงสีแดงเรืองรองที่ลอยผ่านหน้าต่าง และเอาชีวิตรอดให้ถึงรุ่งสาง",
    highlights: [
      "บรรยากาศสยองขวัญแบบไทยแท้ ใช้ระบบเสียง 3D Spatial Audio จับทิศทางได้สมจริง",
      "ระบบจัดการน้ำมันตะเกียงและเสียงฝีเท้า ยิ่งสว่างยิ่งเห็นชัด แต่ยิ่งตกเป็นเป้า",
      "ฉากจบ 3 รูปแบบขึ้นอยู่กับเบาะแสที่ผู้เล่นค้นพบในหมู่บ้าน",
    ],
    developer: "Baan Phee Interactive",
    developerLocation: "ขอนแก่น",
    releaseDate: "20 ธ.ค. 2026",
    fileSize: "3.4 GB",
    platforms: ["Windows"],
    categories: ["Dark Fantasy"],
    badges: ["THAI DEV", "NEW"],
    priceTHB: 189,
    originalPriceTHB: 229,
    coverImage: "/images/games/krasue-nocturne.jpg",
    bannerImage: "/images/games/krasue-nocturne.jpg",
    screenshots: [
      {
        id: "kn-1",
        url: "/images/games/krasue-nocturne.jpg",
        caption: "เรือนไม้ใต้ถุนสูงและแสงประหลาดหลังดงกล้วยยามเที่ยงคืน",
      },
      {
        id: "kn-2",
        url: "/images/games/krung-thep-eclipse.jpg",
        caption: "ศาลาร้างท้ายหมู่บ้านจุดไขปริศนาคาถาคุ้มกัน",
      },
    ],
    hasWebGLDemo: false,
    downloadUrl: "#download-krasue-nocturne-win64.exe",
    isFeatured: false,
    isAIAssisted: false,
    rating: 4.8,
    reviewCount: 93,
    systemRequirements: {
      minimum: {
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-7400 / AMD Ryzen 3 3200G",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1050 Ti 4GB / RX 570",
        storage: "4 GB available space",
      },
      recommended: {
        os: "Windows 11 (64-bit)",
        processor: "Intel Core i5-10400 / AMD Ryzen 5 3600",
        memory: "16 GB RAM",
        graphics: "NVIDIA RTX 2060 / RX 6600",
        storage: "4 GB SSD space",
      },
    },
    reviews: [
      {
        id: "rev-kn-1",
        author: "PloyHorrorFan",
        avatarInitials: "PH",
        rating: 5,
        hoursPlayed: 4.7,
        date: "27 ธ.ค. 2026",
        recommended: true,
        comment:
          "ใส่หูฟังเล่นตอนดึกเกือบโยนเมาส์ทิ้งครับ 555 บรรยากาศบ้านไม้กับเสียงจิ้งหรีดมันสมจริงเกินไป งานแสงตะเกียงทำดีมาก",
      },
    ],
  },
  {
    id: "game-ayutthaya-echoes",
    slug: "ayutthaya-echoes",
    title: "Ayutthaya: Echoes of Gold",
    thaiTitle: "อยุธยา: เสียงสะท้อนแห่งทองคำ",
    tagline:
      "เกมวางแผนกลยุทธ์ Dark Fantasy ประวัติศาสตร์ บัญชาการกองทัพช้างศึกหุ้มเกราะทองและเวทมนตร์โบราณ",
    description:
      "ก้าวสู่สมรภูมิอารยธรรมกรุงเก่าในโลกคู่ขนานที่ศาสตร์พิชัยสงครามผสานพลังเร้นลับ บัญชาการกองทัพช้างศึก ทหารดาบคู่ และนักพรตอาคมแบบ Tactical Turn-Based พร้อมระบบ AI-Assisted Dynamic Campaign ที่สร้างเหตุการณ์การทูตและบทสนทนาของแม่ทัพตามการตัดสินใจของคุณ",
    highlights: [
      "การต่อสู้เชิงกลยุทธ์บนแผนที่กรุงศรีอยุธยาที่ออกแบบอิงสถาปัตยกรรมจริง",
      "ระบบ AI-Assisted Dynamic Lore & Diplomacy ทำให้แคมเปญแต่ละรอบมีเนื้อเรื่องเฉพาะตัว",
      "มี WebGL Tactical Skirmish Demo ให้ทดลองบัญชาการรบ 1 สมรภูมิฟรี",
    ],
    developer: "Phra Nakhon Foundry",
    developerLocation: "พระนครศรีอยุธยา",
    releaseDate: "10 พ.ย. 2026",
    fileSize: "5.2 GB",
    platforms: ["Windows", "WebGL"],
    categories: ["WebGL Demo", "Dark Fantasy", "AI-Assisted"],
    badges: ["AI-ASSISTED", "WebGL", "THAI DEV"],
    priceTHB: 299,
    coverImage: "/images/games/ayutthaya-echoes.jpg",
    bannerImage: "/images/games/ayutthaya-echoes.jpg",
    screenshots: [
      {
        id: "ae-1",
        url: "/images/games/ayutthaya-echoes.jpg",
        caption: "กองทัพช้างศึกหุ้มเกราะทองเคลื่อนพลข้ามสะพานหินโบราณ",
      },
      {
        id: "ae-2",
        url: "/images/games/krung-thep-eclipse.jpg",
        caption: "แนวป้องกันหน้าวิหารหลวงใต้ฟ้าอัสดง",
      },
    ],
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-ayutthaya",
    webglThemeAccent: "#D4AF37",
    downloadUrl: "#download-ayutthaya-echoes-win64.exe",
    isFeatured: false,
    isAIAssisted: true,
    aiDisclosure:
      "ใช้ AI-Assisted Workflow ในการสร้างกิ่งบทสนทนาการทูตและปรับสมดุลแผนที่ยุทธศาสตร์ ผ่านการตรวจสอบภาษาไทยและเนื้อหาประวัติศาสตร์โดยนักเขียนเกม",
    rating: 4.9,
    reviewCount: 78,
    systemRequirements: {
      minimum: {
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-8400 / Ryzen 5 2600",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1060 / RX 580",
        storage: "6 GB available space",
      },
      recommended: {
        os: "Windows 11 (64-bit)",
        processor: "Intel Core i7-11700 / Ryzen 7 5700X",
        memory: "16 GB RAM",
        graphics: "NVIDIA RTX 3060 / RX 6700 XT",
        storage: "6 GB SSD space",
      },
    },
    reviews: [
      {
        id: "rev-ae-1",
        author: "TacticianSiam",
        avatarInitials: "TS",
        rating: 5,
        hoursPlayed: 22.0,
        date: "14 ธ.ค. 2026",
        recommended: true,
        comment:
          "สายเกมวางแผนห้ามพลาดเลย งานภาพช้างศึกกับเจดีย์อิฐแดงสวยอลังการมาก ระบบยูนิตสมดุลดีและภาษาไทยสละสลวยสุดๆ",
      },
    ],
  },
  {
    id: "game-boba-alchemist",
    slug: "boba-alchemist",
    title: "Boba Alchemist: Yaowarat Nights",
    thaiTitle: "นักเล่นแร่ชานมเยาวราช",
    tagline:
      "เปิดร้านชงชานมเวทมนตร์ยามค่ำคืนกลางตลาดโต้รุ่ง พร้อมลูกค้า AI ที่มีเรื่องราวไม่ซ้ำกัน เล่นฟรีบน WebGL!",
    description:
      "พักจากการต่อสู้มาสวมบทนักปรุงยาชานมไข่มุกในซอยฝนพรำแห่งเยาวราช ผสมสมุนไพรไทยและวัตถุดิบเวทมนตร์เพื่อปรุงเครื่องดื่มคลายความเหนื่อยล้าให้เหล่านักเดินทาง พ่อค้า และวิญญาณผู้หลงทางในยามราตรี โดยมีเจ้าแมวดำผู้ช่วยคอยเฝ้าหน้าร้าน เล่นได้ฟรีทันทีบนเบราว์เซอร์",
    highlights: [
      "เกม Cozy Narrative ผสมการปรุงสูตรเครื่องดื่มกว่า 40 ชนิด",
      "ระบบ AI-Assisted Story Customers ที่ตอบโต้ตามรสชาติแก้วที่คุณชงให้จริง",
      "เล่นฟรีผ่าน WebGL ไม่ต้องดาวน์โหลด เหมาะสำหรับเล่นผ่อนคลายหลังเลิกงาน",
    ],
    developer: "Mekong Pixel Co.",
    developerLocation: "ภูเก็ต",
    releaseDate: "01 ธ.ค. 2026",
    fileSize: "420 MB",
    platforms: ["WebGL", "Windows"],
    categories: ["WebGL Demo", "AI-Assisted", "Free"],
    badges: ["WebGL", "AI-ASSISTED", "THAI DEV"],
    priceTHB: 0,
    coverImage: "/images/games/boba-alchemist.jpg",
    bannerImage: "/images/games/boba-alchemist.jpg",
    screenshots: [
      {
        id: "ba-1",
        url: "/images/games/boba-alchemist.jpg",
        caption: "เคาน์เตอร์ร้านชงชานมเวทมนตร์และเจ้าแมวดำผู้ช่วยกลางซอยฝนพรำ",
      },
      {
        id: "ba-2",
        url: "/images/games/suvarnabhumi-drifter.jpg",
        caption: "บรรยากาศตลาดกลางคืนเยาวราชยามลูกค้าเริ่มทยอยมาเยือน",
      },
    ],
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-boba-alchemist",
    webglThemeAccent: "#10B981",
    downloadUrl: "#download-boba-alchemist-win64.zip",
    isFeatured: false,
    isAIAssisted: true,
    aiDisclosure:
      "ใช้โมเดลภาษาขนาดเล็กช่วยสร้างบทสนทนาตอบรับรสชาติเครื่องดื่มของลูกค้าแต่ละคน โดยมีทีมงานคัดกรองเนื้อหาให้ปลอดภัยและอบอุ่นทุกบทสนทนา",
    rating: 4.9,
    reviewCount: 168,
    systemRequirements: {
      minimum: {
        os: "Windows 10 / Modern Browser",
        processor: "Any Dual-Core CPU",
        memory: "4 GB RAM",
        graphics: "WebGL2 Compatible GPU",
        storage: "500 MB available space",
      },
      recommended: {
        os: "Windows 11 / Modern Browser",
        processor: "Intel Core i3 / Apple M1 or newer",
        memory: "8 GB RAM",
        graphics: "Any Dedicated or Modern Integrated GPU",
        storage: "500 MB SSD space",
      },
    },
    reviews: [
      {
        id: "rev-ba-1",
        author: "MookCozyGamer",
        avatarInitials: "MC",
        rating: 5,
        hoursPlayed: 3.6,
        date: "25 ธ.ค. 2026",
        recommended: true,
        comment:
          "น่ารักและอบอุ่นมากกก เสียงฝนตกกับเพลงชิลๆ คือฮีลใจสุดๆ ชอบตอนเจ้าแมวดำขยับหูเวลาชงสูตรสำเร็จค่ะ",
      },
    ],
  },
];

export function getGameBySlug(slug: string): Game | undefined {
  return MOCK_GAMES.find((game) => game.slug === slug);
}

export function getGameById(id: string): Game | undefined {
  return MOCK_GAMES.find((game) => game.id === id);
}

export function formatPriceTHB(price: number): string {
  if (price <= 0) return "Free";
  return `฿${price.toLocaleString("th-TH")}`;
}
