import type { Game, GameCategory, LibraryEntry } from "@/types/game";

export const CATEGORY_FILTERS: { id: GameCategory; label: string }[] = [
  { id: "All", label: "ทั้งหมด" },
  { id: "WebGL Demo", label: "เกมเล่นบนเว็บ" },
  { id: "AI-Assisted", label: "เกม AI" },
  { id: "In Development", label: "อยู่ระหว่างพัฒนา" },
  { id: "Action", label: "Action" },
  { id: "Dark Fantasy", label: "Dark Fantasy" },
];

export const UPCOMING_IN_DEV_SPOTLIGHT: Game[] = [
  {
    id: "upcoming-loss-of-ayothaya",
    slug: "loss-of-ayothaya",
    title: "Loss of Ayothaya",
    thaiTitle: "สูญสิ้นอโยธยา",
    tagline:
      "เกม Action Dark Fantasy ธีมอโยธยาโบราณ ผสานเรื่องราวประวัติศาสตร์และความลี้ลับ กำลังอยู่ในขั้นตอนพัฒนา",
    description:
      "Loss of Ayothaya (สูญสิ้นอโยธยา) เป็นโปรเจกต์เกมอินดี้ไทยแนว Action Dark Fantasy ที่ถ่ายทอดบรรยากาศโบราณสถานและตำนานแห่งกรุงศรีอยุธยา ปัจจุบันอยู่ระหว่างการพัฒนาและทดสอบระบบการต่อสู้ สามารถกดเพิ่มเข้า Wishlist เพื่อติดตามความคืบหน้าและวันเปิดให้ทดลองเล่นบน SIAM",
    highlights: [
      "งานภาพและบรรยากาศอโยธยายุคมืด ฝีมือนักพัฒนาเกมไทย",
      "กำลังพัฒนาอย่างต่อเนื่อง — กดเพิ่มเข้า Wishlist เพื่อติดตามอัปเดตล่าสุด",
      "เตรียมเปิดให้ทดลองเล่นเดโมบนพอร์ทัล SIAM เร็วๆ นี้",
    ],
    developer: "SIAM Indie Spotlight",
    developerLocation: "ประเทศไทย",
    releaseDate: "กำลังพัฒนา (TBA)",
    fileSize: "In Development",
    platforms: ["Windows", "WebGL"],
    categories: ["In Development", "Dark Fantasy", "Action"],
    badges: ["THAI DEV", "IN DEVELOPMENT"],
    priceTHB: 0,
    hasInGamePurchases: false,
    coverImage: "/images/games/ayutthaya-echoes.jpg",
    bannerImage: "/images/games/ayutthaya-echoes.jpg",
    screenshots: [
      {
        id: "loa-1",
        url: "/images/games/ayutthaya-echoes.jpg",
        caption: "Loss of Ayothaya — ภาพแนวคิดโบราณสถานอโยธยา",
      },
      {
        id: "loa-2",
        url: "/images/games/krung-thep-eclipse.jpg",
        caption: "บรรยากาศฉากต่อสู้กลางคืน (ภาพแนวคิดช่วงพัฒนา)",
      },
    ],
    hasWebGLDemo: false,
    isFeatured: false,
    isAIAssisted: false,
    isInDevelopment: true,
    rating: 5.0,
    reviewCount: 0,
    systemRequirements: {
      minimum: {
        os: "กำลังสรุปสเปกขั้นต่ำช่วง Beta",
        processor: "TBA",
        memory: "TBA",
        graphics: "TBA",
        storage: "TBA",
      },
      recommended: {
        os: "กำลังสรุปสเปกแนะนำช่วง Beta",
        processor: "TBA",
        memory: "TBA",
        graphics: "TBA",
        storage: "TBA",
      },
    },
    reviews: [],
  },
];

export const INITIAL_LIBRARY: LibraryEntry[] = [
  {
    gameId: "game-krung-thep-eclipse",
    gameSlug: "krung-thep-eclipse",
    addedAt: "2026-12-18",
    playtimeHours: 6.4,
  },
  {
    gameId: "game-suvarnabhumi-drifter",
    gameSlug: "suvarnabhumi-drifter",
    addedAt: "2026-12-22",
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
      "เกม Action RPG แนว Dark Fantasy เล่นฟรีบนเบราว์เซอร์ ปลดปล่อยคมกริชโบราณกลางกรุงเทพฯ ยุคจันทรคราส",
    description:
      "เมื่อปรากฏการณ์จันทรคราสสีเลือดทาบลงเหนือพระปรางค์กลางกรุง วิญญาณบรรพชนและอสูรในตำนานต่างตื่นขึ้นจากเงามืด คุณคือ 'ขุนพยัคฆ์' นักล่าเงาคนสุดท้ายที่ต้องผสานศาสตร์อาคมไทยโบราณเข้ากับระบบต่อสู้แบบ Parry จังหวะแม่นยำ เข้าเล่นฟรีผ่าน WebGL บนเบราว์เซอร์ได้ทันทีโดยไม่ต้องติดตั้ง",
    highlights: [
      "เข้าเล่นฟรีผ่าน WebGL บนเบราว์เซอร์ได้ทันที ไม่ต้องดาวน์โหลดไฟล์ขนาดใหญ่",
      "ระบบต่อสู้ Parry & Counter ความเร็วสูง ผสานอาคม 4 ธาตุจากคัมภีร์โบราณ",
      "มีระบบสกินอาวุธและชุดแฟชั่นให้สนับสนุนผู้พัฒนาภายในเกม (ไม่ Pay-to-Win)",
      "รองรับภาษาไทยเต็มรูปแบบทั้ง UI ซับไตเติล และเสียงพากย์ตัวละครหลัก",
    ],
    developer: "Naga Forge Studio",
    developerLocation: "กรุงเทพมหานคร",
    releaseDate: "15 ธ.ค. 2026",
    fileSize: "WebGL Instant Play",
    platforms: ["WebGL", "Windows"],
    categories: ["WebGL Demo", "Action", "Dark Fantasy", "Free"],
    badges: ["THAI DEV", "WebGL", "NEW"],
    priceTHB: 0,
    hasInGamePurchases: true,
    inGamePurchaseNote: "มีสกินอาวุธ ชุดแฟชั่น และ Supporter Pack ภายในเกม",
    coverImage: "/images/games/krung-thep-eclipse.jpg",
    bannerImage: "/images/games/krung-thep-eclipse.jpg",
    screenshots: [
      {
        id: "kte-1",
        url: "/images/games/krung-thep-eclipse.jpg",
        caption: "ลานพระปรางค์กลางสายฝนใต้จันทรคราส — ฉากเปิดบทที่ 1",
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
    webglThemeAccent: "#FF5A1F",
    isFeatured: true,
    isAIAssisted: false,
    rating: 4.9,
    reviewCount: 184,
    systemRequirements: {
      minimum: {
        os: "Chrome / Edge / Safari (WebGL 2.0)",
        processor: "Dual Core 2.4 GHz",
        memory: "4 GB RAM",
        graphics: "Integrated GPU ที่รองรับ WebGL 2.0",
        storage: "ไม่ต้องติดตั้ง (เล่นบนเบราว์เซอร์)",
      },
      recommended: {
        os: "Chrome / Edge เวอร์ชันล่าสุด (64-bit)",
        processor: "Intel Core i5 / AMD Ryzen 5",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1060 / Apple M1 หรือสูงกว่า",
        storage: "ไม่ต้องติดตั้ง (Hardware Acceleration เปิดใช้งาน)",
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
          "จังหวะ Parry โคตรมันส์! งานภาพพระปรางค์ตอนฝนตกคือสวยขนลุก กดเข้าเล่นบนเว็บได้เลยไม่ต้องโหลด รออัปเดตบอสตัวใหม่ครับ",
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
          "ดีใจมากที่เห็นเกม Dark Fantasy ฝีมือคนไทยทำฟีลลิ่งการตีหนักแน่นขนาดนี้ เล่นฟรีแถมลื่นมากบนเบราว์เซอร์",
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
      "ปี พ.ศ. 2620 ระบบป้องกันภัย AI รูปทรงพญานาคจักรกล 'NAGA-09' เกิดความคลั่งและปิดผนึกสะพานลอยฟ้ากลางกรุงเทพฯ คุณต้องสวมบทนักรบไซเบอร์ตะลุยด่านแบบ Roguelite บนเบราว์เซอร์ที่ปรับเปลี่ยนรูปแบบการโจมตีของศัตรูตามสไตล์การเล่นของคุณแบบเรียลไทม์",
    highlights: [
      "เล่นฟรีบนเว็บได้ทันทีด้วย WebGL 2.0 เฟรมเรตลื่นไหล",
      "ระบบบอสปรับตัวตามสไตล์ผู้เล่นด้วย AI-Assisted Behavior Director",
      "อาวุธคู่ไซเบอร์และชิปอัปเกรดกว่า 60 แบบ สร้างคอมโบไม่ซ้ำกันในทุกรอบ",
    ],
    developer: "Siam Synth Labs",
    developerLocation: "เชียงใหม่",
    releaseDate: "28 พ.ย. 2026",
    fileSize: "WebGL Instant Play",
    platforms: ["WebGL", "Windows"],
    categories: ["WebGL Demo", "Action", "AI-Assisted", "Free"],
    badges: ["WebGL", "AI-ASSISTED", "THAI DEV"],
    priceTHB: 0,
    hasInGamePurchases: true,
    inGamePurchaseNote: "มี Cyber Pass และสกินอาวุธเสริมภายในเกม",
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
    isFeatured: true,
    isAIAssisted: true,
    aiDisclosure:
      "เกมนี้ใช้ AI ช่วยสร้างคอนเซ็ปต์ฉากเบื้องต้นและระบบปรับสมดุลพฤติกรรมศัตรู โดยงานศิลป์หลัก โค้ดเกมเพลย์ และดนตรีประกอบทั้งหมดได้รับการปรับแต่งและกำกับโดยทีมพัฒนาไทย",
    rating: 4.7,
    reviewCount: 112,
    systemRequirements: {
      minimum: {
        os: "Chrome / Edge / Firefox (WebGL 2.0)",
        processor: "Intel Core i3 / AMD Ryzen 3",
        memory: "4 GB RAM",
        graphics: "Integrated GPU (WebGL 2.0)",
        storage: "ไม่ต้องติดตั้ง",
      },
      recommended: {
        os: "Chrome / Edge เวอร์ชันล่าสุด",
        processor: "Intel Core i5 / AMD Ryzen 5",
        memory: "8 GB RAM",
        graphics: "Dedicated GPU หรือ Apple Silicon",
        storage: "ไม่ต้องติดตั้ง",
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
          "เล่นเพลินจัด จังหวะ Dash หลบเลเซอร์พญานาคสะใจมาก เปิดเว็บเล่นกับเพื่อนได้ทันทีเลย",
      },
    ],
  },
  {
    id: "game-suvarnabhumi-drifter",
    slug: "suvarnabhumi-drifter",
    title: "Suvarnabhumi Drifter",
    thaiTitle: "สุวรรณภูมิ ดริฟเตอร์",
    tagline:
      "ซิ่งตุ๊กตุ๊กเทอร์โบดริฟต์ฝ่าสายฝนกลางเยาวราชยามค่ำคืน เล่นฟรี 100% บนเบราว์เซอร์!",
    description:
      "ปลุกตำนานตุ๊กตุ๊กแต่งซิ่งแห่งมหานคร! ดริฟต์เข้าโค้งไฟแลบกลางถนนเยาวราช ถนนราชดำเนิน และทางด่วนริมน้ำ ทำคอมโบ Drift Multiplier แข่งทำเวลาบน Leaderboard ระดับประเทศ ปรับแต่งเครื่องยนต์ ท่อไอเสีย และสีรถได้เต็มที่ เล่นฟรี 100% ไม่มี Pay-to-Win",
    highlights: [
      "เล่นฟรี 100% บนเบราว์เซอร์ ไม่มีระบบเติมเงิน",
      "สนามแข่ง 5 เส้นทางแลนด์มาร์กกรุงเทพฯ ยามค่ำคืนพร้อมฟิสิกส์ดริฟต์สุดลื่น",
      "ซาวด์แทร็ก Synthwave ผสมหมอลำเบสหนักเร่งอะดรีนาลีน",
    ],
    developer: "TukTuk Turbo Collective",
    developerLocation: "นนทบุรี",
    releaseDate: "05 ธ.ค. 2026",
    fileSize: "WebGL Instant Play",
    platforms: ["WebGL"],
    categories: ["WebGL Demo", "Action", "Free"],
    badges: ["WebGL", "THAI DEV"],
    priceTHB: 0,
    hasInGamePurchases: false,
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
    webglThemeAccent: "#FF5A1F",
    isFeatured: true,
    isAIAssisted: false,
    rating: 4.8,
    reviewCount: 245,
    systemRequirements: {
      minimum: {
        os: "Modern WebGL2 Browser",
        processor: "Dual Core 2.4 GHz",
        memory: "4 GB RAM",
        graphics: "Integrated GPU (WebGL2 supported)",
        storage: "ไม่ต้องติดตั้ง",
      },
      recommended: {
        os: "Chrome / Edge Latest",
        processor: "Quad Core 3.0 GHz+",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1050 Ti หรือเทียบเท่า",
        storage: "ไม่ต้องติดตั้ง",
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
      "เกมสยองขวัญเอาชีวิตรอดคติชนไทย เล่นฟรีบนเบราว์เซอร์ ท่ามกลางเรือนไม้ใต้ถุนสูงยามเที่ยงคืน",
    description:
      "เมื่อรถของคุณเสียกลางหมู่บ้านเก่าในชนบทอีสานพร้อมพายุฝนที่ตัดขาดสัญญาณโทรศัพท์ สิ่งเดียวที่นำทางคือตะเกียงน้ำมันและเสียงลมหวีดหวิวท่ามกลางกอไผ่ ไขปริศนาคำสาปเรือนไม้โบราณ หลบซ่อนจากแสงสีแดงเรืองรอง และเอาชีวิตรอดให้ถึงรุ่งสาง เข้าเล่นบทนำฟรีผ่าน WebGL ได้ทันที",
    highlights: [
      "เล่นบทที่ 1 ฟรีผ่าน WebGL บนเบราว์เซอร์ พร้อมเสียง 3D Spatial Audio",
      "ระบบจัดการน้ำมันตะเกียงและเสียงฝีเท้า ยิ่งสว่างยิ่งเห็นชัด แต่ยิ่งตกเป็นเป้า",
      "ฉากจบ 3 รูปแบบขึ้นอยู่กับเบาะแสที่ผู้เล่นค้นพบในหมู่บ้าน",
    ],
    developer: "Baan Phee Interactive",
    developerLocation: "ขอนแก่น",
    releaseDate: "20 ธ.ค. 2026",
    fileSize: "WebGL Instant Play",
    platforms: ["WebGL", "Windows"],
    categories: ["WebGL Demo", "Dark Fantasy", "Free"],
    badges: ["THAI DEV", "WebGL", "NEW"],
    priceTHB: 0,
    hasInGamePurchases: true,
    inGamePurchaseNote: "ปลดล็อกบทเสริมและโหมดเนื้อเรื่องพิเศษภายในเกม",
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
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-krasue-nocturne",
    webglThemeAccent: "#EF4444",
    isFeatured: false,
    isAIAssisted: false,
    rating: 4.8,
    reviewCount: 93,
    systemRequirements: {
      minimum: {
        os: "Chrome / Edge / Safari (WebGL 2.0)",
        processor: "Intel Core i5 / AMD Ryzen 3",
        memory: "4 GB RAM",
        graphics: "WebGL 2.0 Compatible GPU",
        storage: "ไม่ต้องติดตั้ง",
      },
      recommended: {
        os: "Chrome / Edge เวอร์ชันล่าสุด",
        processor: "Intel Core i5 / AMD Ryzen 5",
        memory: "8 GB RAM",
        graphics: "NVIDIA GTX 1060 หรือเทียบเท่า",
        storage: "ไม่ต้องติดตั้ง",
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
      "เกมวางแผนกลยุทธ์ Dark Fantasy ประวัติศาสตร์ บัญชาการกองทัพช้างศึกและเวทมนตร์โบราณบนเว็บ",
    description:
      "ก้าวสู่สมรภูมิอารยธรรมกรุงเก่าในโลกคู่ขนานที่ศาสตร์พิชัยสงครามผสานพลังเร้นลับ บัญชาการกองทัพช้างศึก ทหารดาบคู่ และนักพรตอาคมแบบ Tactical Turn-Based พร้อมระบบ AI-Assisted Dynamic Campaign ที่สร้างเหตุการณ์การทูตตามการตัดสินใจของคุณ เข้าเล่นโหมด Skirmish และแคมเปญเริ่มต้นฟรีบนเบราว์เซอร์",
    highlights: [
      "การต่อสู้เชิงกลยุทธ์บนแผนที่กรุงศรีอยุธยาที่ออกแบบอิงสถาปัตยกรรมจริง",
      "ระบบ AI-Assisted Dynamic Lore & Diplomacy ทำให้แคมเปญแต่ละรอบมีเนื้อเรื่องเฉพาะตัว",
      "เข้าเล่นโหมด Tactical Skirmish ผ่าน WebGL ได้ทันทีบนหน้าเว็บ",
    ],
    developer: "Phra Nakhon Foundry",
    developerLocation: "พระนครศรีอยุธยา",
    releaseDate: "10 พ.ย. 2026",
    fileSize: "WebGL Instant Play",
    platforms: ["WebGL", "Windows"],
    categories: ["WebGL Demo", "Dark Fantasy", "AI-Assisted", "Free"],
    badges: ["AI-ASSISTED", "WebGL", "THAI DEV"],
    priceTHB: 0,
    hasInGamePurchases: true,
    inGamePurchaseNote: "มีชุดแคมเปญเสริมและสกินแม่ทัพภายในเกม",
    coverImage: "/images/games/ayutthaya-echoes.jpg",
    bannerImage: "/images/games/ayutthaya-echoes.jpg",
    screenshots: [
      {
        id: "ae-1",
        url: "/images/games/ayutthaya-echoes.jpg",
        caption: "กองทัพช้างศึกหุ้มเกราะเคลื่อนพลข้ามสะพานหินโบราณ",
      },
      {
        id: "ae-2",
        url: "/images/games/krung-thep-eclipse.jpg",
        caption: "แนวป้องกันหน้าวิหารหลวงใต้ฟ้าอัสดง",
      },
    ],
    hasWebGLDemo: true,
    webglDemoUrl: "#interactive-webgl-ayutthaya",
    webglThemeAccent: "#FF5A1F",
    isFeatured: false,
    isAIAssisted: true,
    aiDisclosure:
      "ใช้ AI-Assisted Workflow ในการสร้างกิ่งบทสนทนาการทูตและปรับสมดุลแผนที่ยุทธศาสตร์ ผ่านการตรวจสอบภาษาไทยและเนื้อหาประวัติศาสตร์โดยนักเขียนเกม",
    rating: 4.9,
    reviewCount: 78,
    systemRequirements: {
      minimum: {
        os: "Modern Browser (WebGL 2.0)",
        processor: "Intel Core i5 / Ryzen 5",
        memory: "4 GB RAM",
        graphics: "WebGL 2.0 Compatible GPU",
        storage: "ไม่ต้องติดตั้ง",
      },
      recommended: {
        os: "Chrome / Edge เวอร์ชันล่าสุด",
        processor: "Intel Core i5 / Ryzen 5 ขึ้นไป",
        memory: "8 GB RAM",
        graphics: "Dedicated GPU หรือ Apple Silicon",
        storage: "ไม่ต้องติดตั้ง",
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
      "เปิดร้านชงชานมเวทมนตร์ยามค่ำคืนกลางตลาดโต้รุ่ง พร้อมลูกค้า AI ที่มีเรื่องราวไม่ซ้ำกัน เล่นฟรี 100%!",
    description:
      "พักจากการต่อสู้มาสวมบทนักปรุงยาชานมไข่มุกในซอยฝนพรำแห่งเยาวราช ผสมสมุนไพรไทยและวัตถุดิบเวทมนตร์เพื่อปรุงเครื่องดื่มคลายความเหนื่อยล้าให้เหล่านักเดินทาง พ่อค้า และวิญญาณผู้หลงทางในยามราตรี โดยมีเจ้าแมวดำผู้ช่วยคอยเฝ้าหน้าร้าน เล่นฟรีทันทีบนเบราว์เซอร์",
    highlights: [
      "เกม Cozy Narrative ผสมการปรุงสูตรเครื่องดื่มกว่า 40 ชนิด",
      "ระบบ AI-Assisted Story Customers ที่ตอบโต้ตามรสชาติแก้วที่คุณชงให้จริง",
      "เล่นฟรี 100% ผ่าน WebGL ไม่มีระบบเติมเงิน เหมาะสำหรับเล่นผ่อนคลาย",
    ],
    developer: "Mekong Pixel Co.",
    developerLocation: "ภูเก็ต",
    releaseDate: "01 ธ.ค. 2026",
    fileSize: "WebGL Instant Play",
    platforms: ["WebGL"],
    categories: ["WebGL Demo", "AI-Assisted", "Free"],
    badges: ["WebGL", "AI-ASSISTED", "THAI DEV"],
    priceTHB: 0,
    hasInGamePurchases: false,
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
    isFeatured: false,
    isAIAssisted: true,
    aiDisclosure:
      "ใช้โมเดลภาษาขนาดเล็กช่วยสร้างบทสนทนาตอบรับรสชาติเครื่องดื่มของลูกค้าแต่ละคน โดยมีทีมงานคัดกรองเนื้อหาให้ปลอดภัยและอบอุ่นทุกบทสนทนา",
    rating: 4.9,
    reviewCount: 168,
    systemRequirements: {
      minimum: {
        os: "Modern Browser (WebGL 2.0)",
        processor: "Any Dual-Core CPU",
        memory: "4 GB RAM",
        graphics: "WebGL2 Compatible GPU",
        storage: "ไม่ต้องติดตั้ง",
      },
      recommended: {
        os: "Chrome / Edge / Safari Latest",
        processor: "Intel Core i3 / Apple M1 or newer",
        memory: "8 GB RAM",
        graphics: "Any Dedicated or Modern Integrated GPU",
        storage: "ไม่ต้องติดตั้ง",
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
  if (price <= 0) return "เล่นฟรี";
  return `฿${price.toLocaleString("th-TH")}`;
}
