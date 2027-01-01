import kidsSpecialData from "@/data/kids-special.json";
import kidsSubcategoriesData from "@/data/kids-subcategories.json";
import couplesSpecialData from "@/data/couples-special.json";
import adultsDecorationsData from "@/data/adults-decorations.json";
import weddingDecorationData from "@/data/wedding-decoration.json";
import extraSubcategories1Data from "@/data/extra-subcategories-1.json";
import extraSubcategories2Data from "@/data/extra-subcategories-2.json";
import exactInclusionsData from "@/data/exact-inclusions.json";

export interface Category {
  name: string;
  slug: string;
  isActive: boolean;
  subcategories: { name: string; slug: string; isActive: boolean }[];
}

export const CATEGORIES: Category[] = [
  {
    name: "Couple's Special",
    slug: "couples-special",
    isActive: true,
    subcategories: [
      { name: "Romantic Decoration", slug: "romantic-decoration", isActive: true },
      { name: "Romantic Proposal Decoration", slug: "romantic-proposal-decoration", isActive: true },
      { name: "Romantic Canopy Decoration", slug: "romantic-canopy-decoration", isActive: true },
      { name: "Anniversary Decoration", slug: "anniversary-decoration", isActive: true },
    ],
  },
  {
    name: "Kid's Special",
    slug: "kids-special",
    isActive: true,
    subcategories: [
      { name: "1st Birthday", slug: "1st-birthday", isActive: true },
      { name: "Naming Ceremony Decoration", slug: "naming-ceremony-decoration", isActive: true },
      { name: "Baby Shower", slug: "baby-shower", isActive: true },
      { name: "Kids Birthday Decoration", slug: "kids-birthday-decoration", isActive: true },
      { name: "Theme Decoration", slug: "theme-decoration", isActive: true },
      { name: "Balloon Entry Gate", slug: "balloon-entry-gate", isActive: true },
      { name: "Annaprashan", slug: "annaprashan", isActive: true },
    ],
  },
  {
    name: "Adults Decorations",
    slug: "adults-decorations",
    isActive: true,
    subcategories: [
      { name: "Adults Birthday Decoration", slug: "adults-birthday-decoration", isActive: true },
      { name: "Car Boot Decoration", slug: "car-boot-decoration", isActive: true },
      { name: "Bachelorette", slug: "bachelorette", isActive: true },
      { name: "Sequin Panel", slug: "sequin-panel", isActive: true },
      { name: "Ring Setup", slug: "ring-setup", isActive: true },
      { name: "Room Birthday Decoration", slug: "room-birthday-decoration", isActive: false },
      { name: "First Anniversary Decorations", slug: "first-anniversary-decorations", isActive: false },
      { name: "25th Anniversary Decoration", slug: "25th-anniversary-decoration", isActive: false },
    ],
  },
  {
    name: "Wedding Decoration",
    slug: "wedding-decoration",
    isActive: true,
    subcategories: [
      { name: "Just Married", slug: "just-married", isActive: true },
      { name: "Haldi Decoration", slug: "haldi-decoration", isActive: true },
      { name: "Mehndi Decoration", slug: "mehndi-decoration", isActive: true },
      { name: "Special Entry", slug: "special-entry", isActive: true },
      { name: "Wedding Car Decor", slug: "wedding-car-decor", isActive: true },
    ],
  },
  {
    name: "Premium Setup",
    slug: "premium-setup",
    isActive: true,
    subcategories: [
      { name: "Premium Decor", slug: "premium-decor", isActive: true },
    ],
  },
  {
    name: "Festival Decoration",
    slug: "festival-decoration",
    isActive: true,
    subcategories: [
      { name: "Diwali Decoration", slug: "diwali-decoration", isActive: false },
      { name: "Halloween Decoration", slug: "halloween-decoration", isActive: false },
    ],
  },
];

export interface ServiceItem {
  slug: string;
  title: string;
  categorySlug: string;
  subcategorySlug: string;
  categoryName: string;
  price: number;
  oldPrice: number;
  img: string;
  shortDesc: string;
  inclusions: string[];
}

const BASE_SERVICES: ServiceItem[] = [
  {
    slug: "barbie-disco-party-theme",
    title: "Barbie Disco Party Theme",
    categorySlug: "kids-special",
    subcategorySlug: "theme-decoration",
    categoryName: "Kid's Special",
    price: 3999,
    oldPrice: 5499,
    img: "/uploads/services/barbie_disco.png",
    shortDesc:
      "Vibrant pink & shimmer Barbie disco balloon setup crafted to turn any birthday celebration into a magical party.",
    inclusions: [
      "200+ pink, white & chrome metallic balloons arch",
      "Happy Birthday neon / foil backdrop banner",
      "Silver shimmer foil curtains & disco ball props",
      "Free doorstep delivery & complete setup in 1.5–2 hours",
    ],
  },
  {
    slug: "blush-pink-gold-balloon-arch",
    title: "Blush Pink & Gold Balloon Arch",
    categorySlug: "kids-special",
    subcategorySlug: "kids-birthday-decoration",
    categoryName: "Kid's Special",
    price: 2999,
    oldPrice: 4199,
    img: "/uploads/services/blush_arch.png",
    shortDesc:
      "Elegant blush pink and metallic gold organic balloon arch ideal for birthdays, baby showers & intimate gatherings.",
    inclusions: [
      "150+ blush pink, pastel white & chrome gold balloons",
      "Organic arch framing for wall or cake table",
      "Fairy lights accent & clean finishing",
      "Hassle-free doorstep setup across Delhi NCR",
    ],
  },
  {
    slug: "mr-mrs-balloon-ring-decor",
    title: "Mr & Mrs Balloon Ring Decor",
    categorySlug: "couples-special",
    subcategorySlug: "anniversary-decoration",
    categoryName: "Couple's Special",
    price: 3499,
    oldPrice: 4999,
    img: "/uploads/services/ring_decor.png",
    shortDesc:
      "Classy circular ring balloon backdrop tailored for anniversaries, romantic surprises & milestone celebrations.",
    inclusions: [
      "Circular ring frame with 180+ pastel & chrome balloons",
      "Warm LED neon signage & fairy light highlights",
      "Artificial floral accents & ribbon tassels",
      "Complete installation & pickup support",
    ],
  },
  {
    slug: "romantic-rose-gold-bedroom-setup",
    title: "Romantic Rose Gold Bedroom Setup",
    categorySlug: "couples-special",
    subcategorySlug: "romantic-decoration",
    categoryName: "Couple's Special",
    price: 2499,
    oldPrice: 3499,
    img: "/uploads/services/bedroom_decor.png",
    shortDesc:
      "Cozy rose gold & red balloon surprise setup designed for romantic bedroom evenings, anniversaries & proposals.",
    inclusions: [
      "100+ ceiling & floor balloons with curling ribbons",
      "Heart foil balloons & Love foil letter banner",
      "Rose petals pathway & LED tea-light candles",
      "Quick 60–90 minute discreet setup",
    ],
  },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildInclusions(title: string, sub: string, price: number): string[] {
  const t = `${title} ${sub}`.toLowerCase();
  const balloonCount = price >= 3500 ? "250+" : price >= 2200 ? "180+" : "120+";

  if (t.includes("car boot")) {
    return [
      `${balloonCount} metallic & pastel balloons arranged inside car boot`,
      "Foil banner / message cutout matching the occasion",
      "Warm fairy LED lights & ribbon finishing",
      "Compact surprise setup completed in 45 – 60 minutes",
      "Free doorstep setup across Delhi NCR",
    ];
  }
  if (t.includes("canopy")) {
    return [
      "Romantic sheer canopy / cabana tent frame setup",
      `${balloonCount} balloons with matching color palette`,
      "Warm fairy lights, artificial rose petals & LED tea-light candles",
      "Clean doorstep setup & styling in 1.5 – 2 hours",
      "Free delivery across Delhi, Noida, Gurgaon, Ghaziabad & Faridabad",
    ];
  }
  if (t.includes("haldi")) {
    return [
      "Yellow & marigold-themed backdrop frame & drapes",
      `${balloonCount} coordinated pastel/yellow balloons & floral accents`,
      "Festive Haldi banner / cutout & seating props",
      "Professional doorstep setup & clean finishing",
      "Free delivery across Delhi NCR",
    ];
  }
  if (t.includes("ring")) {
    return [
      "Circular ring backdrop stand with organic balloon garland",
      `${balloonCount} chrome, pastel & latex balloons`,
      "Occasion-matched neon/foil signage & ribbon tassels",
      "Warm LED fairy light accents & clean installation",
      "Free delivery & setup in 1.5 – 2 hours across Delhi NCR",
    ];
  }
  if (t.includes("baby shower") || t.includes("welcome baby")) {
    return [
      `${balloonCount} soft pastel & metallic balloons (arch/cluster styling)`,
      "'Oh Baby' / 'Welcome Baby' foil banner or backdrop",
      "Curling ribbons, star/heart foil accents & clean floor balloons",
      "100% air-filled safe balloons — kid & home friendly",
      "Free doorstep delivery & setup across Delhi NCR",
    ];
  }
  if (t.includes("1st birthday") || t.includes("first birthday")) {
    return [
      `${balloonCount} theme-matched pastel & metallic balloons`,
      "Happy Birthday banner & large '1' foil number balloon",
      "Theme cutouts, star foils & coordinated ribbon finishing",
      "100% safe air-filled balloons — clean wall-safe taping",
      "Free delivery & setup in 1.5 – 2 hours across Delhi NCR",
    ];
  }
  if (t.includes("anniversary") || t.includes("romantic") || t.includes("love") || t.includes("just married")) {
    return [
      `${balloonCount} romantic ceiling, wall & floor balloons with ribbons`,
      "Heart-shaped foil balloons & 'Love' / 'Happy Anniversary' banner",
      "Artificial rose petals decoration & warm LED tea-light candles",
      "Discreet, clean doorstep setup in 1 – 1.5 hours",
      "Free delivery across Delhi, Noida, Gurgaon, Ghaziabad & Faridabad",
    ];
  }
  return [
    `${balloonCount} color-coordinated metallic & pastel balloons`,
    "Happy Birthday / occasion-matched foil banner & backdrop",
    "Curling ribbons, foil star accents & neat floor cluster",
    "100% safe air-filled balloons — clean installation in 1.5 hours",
    "Free delivery across Delhi, Noida, Gurgaon, Ghaziabad & Faridabad",
  ];
}

const EXACT_INCLUSIONS = exactInclusionsData as Record<string, string[]>;

const seenIds = new Set<number>();
const IMPORTED_SERVICES: ServiceItem[] = [
  ...kidsSpecialData,
  ...kidsSubcategoriesData,
  ...couplesSpecialData,
  ...adultsDecorationsData,
  ...weddingDecorationData,
  ...extraSubcategories1Data,
  ...extraSubcategories2Data,
]
  .filter((item) => {
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  })
  .map((item) => {
    const primaryCat = item.category.split(",")[0].trim();
    const primarySub = item.subcategory.split(",")[0].trim();
    const catSlug = primaryCat.toLowerCase().includes("couple")
      ? "couples-special"
      : primaryCat.toLowerCase().includes("wedding")
      ? "wedding-decoration"
      : primaryCat.toLowerCase().includes("premium")
      ? "premium-setup"
      : primaryCat.toLowerCase().includes("adult")
      ? "adults-decorations"
      : "kids-special";
    const price = item.sale_price || item.base_price || 1499;
    const oldPrice =
      item.base_price && item.base_price > price
        ? item.base_price
        : Math.round(price * 1.28);

    return {
      slug: `${slugify(item.title)}-${item.id}`,
      title: item.title,
      categorySlug: catSlug,
      subcategorySlug: slugify(primarySub),
      categoryName: primaryCat,
      price,
      oldPrice,
      img: item.image_url,
      shortDesc: `Premium ${primarySub} package by YoursDreamDecoration. Delivered & set up cleanly across Delhi NCR.`,
      inclusions:
        EXACT_INCLUSIONS[String(item.id)] ??
        buildInclusions(item.title, primarySub, price),
    };
  }
);

export const SERVICES: ServiceItem[] = [...BASE_SERVICES, ...IMPORTED_SERVICES];

export const SITE_INFO = {
  brandName: process.env.NEXT_PUBLIC_SITE_NAME || "YoursDreamDecoration",
  tagline: "Make Every Moment Magical",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919654861504",
  phone: process.env.NEXT_PUBLIC_PHONE_NUMBER || "+91-9654861504",
};
