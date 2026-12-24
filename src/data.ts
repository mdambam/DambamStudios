export type Pillar = {
  key: "media" | "brand" | "learn" | "ai" | "next";
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  cardTitle: string;
  cardDescription: string;
  cta: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  href: string;
  index: string;
  surface: "pink" | "coral" | "ink" | "violet" | "teal";
};

export type MediaItem = {
  title: string;
  type: string;
  tag: string;
  tone: "pink" | "ink" | "cream" | "red";
  url?: string;
  image?: string;
  managed?: boolean;
};

export type Course = {
  id: string;
  title: string;
  category: string;
  level: string;
  lessons: number;
  priceNgn: number;
  salePriceNgn?: number;
  status: "Open" | "Pre-register" | "Coming soon" | "Archived";
  accent: "pink" | "ink" | "lime" | "violet";
  image: string;
  imageAlt: string;
  objectPosition: string;
  description: string;
};

export type DiscountCode = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  courseId: "all" | string;
  active: boolean;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
};

export type StudentUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "Student" | "Team Lead" | "Admin";
  status: "Active" | "Suspended";
  enrolledCourseIds: string[];
  joinedAt: string;
  totalSpentNgn: number;
};

export type OrderRecord = {
  id: string;
  studentName: string;
  studentEmail: string;
  courseIds: string[];
  subtotalNgn: number;
  discountCode?: string;
  discountAmountNgn: number;
  totalNgn: number;
  createdAt: string;
};

export const formatNgn = (amount: number): string =>
  `₦${Math.max(0, Math.round(amount)).toLocaleString("en-NG")}`;

export const effectiveCoursePrice = (course: Course): number =>
  typeof course.salePriceNgn === "number" && course.salePriceNgn >= 0 && course.salePriceNgn < course.priceNgn
    ? course.salePriceNgn
    : course.priceNgn;

export const pillars: Pillar[] = [
  {
    key: "media",
    eyebrow: "Media",
    title: "Stories with movement.",
    description: "Commercials, films, and social campaigns built to hold attention.",
    detail: "Direction, production, and post in one room.",
    cardTitle: "For brands & campaigns",
    cardDescription: "Commercial films, original series, and social-first production built to hold attention.",
    cta: "Learn more",
    image: "/assets/samples/media-production.jpg",
    imageAlt: "Creative director reviewing a commercial film shoot",
    objectPosition: "64% center",
    href: "/media",
    index: "01",
    surface: "violet",
  },
  {
    key: "brand",
    eyebrow: "Brand & Marketing",
    title: "Clarity people feel.",
    description: "Strategy, identity systems, and campaigns with one clear signal.",
    detail: "Positioning, identity, and campaign direction.",
    cardTitle: "For founders & leaders",
    cardDescription: "Brand strategy, bilingual visual identity systems, PR, and clear creative direction.",
    cta: "Learn more",
    image: "/assets/samples/brand-strategy.jpg",
    imageAlt: "Brand strategist shaping a visual identity system",
    objectPosition: "64% center",
    href: "/brand",
    index: "02",
    surface: "pink",
  },
  {
    key: "learn",
    eyebrow: "Learn",
    title: "Learn by doing.",
    description: "Practical courses for creators, founders, and teams.",
    detail: "Book a seat, apply a promo code, and learn inside the student hub.",
    cardTitle: "For creators & teams",
    cardDescription: "Practical courses on brand direction, social video, and applied AI workflows.",
    cta: "Browse courses",
    image: "/assets/samples/learn-workshop.jpg",
    imageAlt: "Instructor leading a practical creative workshop",
    objectPosition: "64% center",
    href: "/learn",
    index: "03",
    surface: "teal",
  },
  {
    key: "ai",
    eyebrow: "AI",
    title: "Useful intelligence.",
    description: "Human-led AI media, assistants, and creative workflows.",
    detail: "Practical automations designed around how your team works.",
    cardTitle: "AI media & workflows",
    cardDescription: "Concept-led AI films, trained brand assistants, and repeatable creative systems.",
    cta: "Learn more",
    image: "/assets/samples/ai-creative-lab.jpg",
    imageAlt: "Creative technologist building an AI media workflow",
    objectPosition: "66% center",
    href: "/ai",
    index: "04",
    surface: "ink",
  },
  {
    key: "next",
    eyebrow: "Dambam Next",
    title: "Built for scale.",
    description: "Software, websites, plugins, and business automations.",
    detail: "Connected digital infrastructure from our sister technology company.",
    cardTitle: "Software & automation",
    cardDescription: "Websites, custom software, plugins, and connected digital infrastructure by Dambam Next.",
    cta: "Explore Next",
    image: "/assets/samples/dambam-next-tech.jpg",
    imageAlt: "Engineers collaborating on software and digital infrastructure",
    objectPosition: "center center",
    href: "/next",
    index: "05",
    surface: "coral",
  },
];

export const primaryPillars = pillars.slice(0, 3);

export const ecosystemBrands = [
  { name: "DAMBAM MEDIA", subtitle: "Films & Production", accent: "pink", href: "/media" },
  { name: "DAMBAM BRAND", subtitle: "Strategy & Identity", accent: "coral", href: "/brand" },
  { name: "DAMBAM LEARN", subtitle: "Creator Academy", accent: "ink", href: "/learn" },
  { name: "DAMBAM AI", subtitle: "Applied Workflows", accent: "lime", href: "/ai" },
  { name: "DAMBAM NEXT", subtitle: "Software & Scale", accent: "violet", href: "/next" },
] as const;

export const proofBadges = [
  { title: "Footprint", label: "Brand Partner" },
  { title: "Hausa + EN", label: "Bilingual Studio" },
  { title: "Dambam Next", label: "Tech Sister Co." },
  { title: "Dambam Learn", label: "Cohort Academy" },
  { title: "AI Creative Lab", label: "Human-Led AI" },
  { title: "Full-Stack Film", label: "Concept to Cut" },
] as const;

export const mediaItems: MediaItem[] = [
  { title: "Commercial films", type: "Video", tag: "Production", tone: "pink", image: "/assets/samples/media-production.jpg" },
  { title: "AI media experiments", type: "Series", tag: "AI Media", tone: "ink", image: "/assets/samples/ai-creative-lab.jpg" },
  { title: "Social content systems", type: "Campaign", tag: "Digital", tone: "cream", image: "/assets/samples/brand-strategy.jpg" },
  { title: "Creator workshops", type: "Film", tag: "Documentary", tone: "red", image: "/assets/samples/learn-workshop.jpg" },
];

export const defaultCourses: Course[] = [
  {
    id: "brand-direction-clearly",
    title: "Brand Direction, Clearly",
    category: "Brand strategy",
    level: "Founder-friendly",
    lessons: 8,
    priceNgn: 45000,
    salePriceNgn: 36000,
    status: "Open",
    accent: "pink",
    image: "/assets/samples/course-brand-direction.jpg",
    imageAlt: "Brand strategist leading an identity workshop with moodboards",
    objectPosition: "center 42%",
    description: "Positioning, voice, and visual direction before you spend on content.",
  },
  {
    id: "shoot-social-first-video",
    title: "Shoot Social-First Video",
    category: "Media production",
    level: "Practical",
    lessons: 12,
    priceNgn: 65000,
    status: "Open",
    accent: "ink",
    image: "/assets/samples/course-social-video.jpg",
    imageAlt: "Creator filming a social-first video in a contemporary studio",
    objectPosition: "center 44%",
    description: "Plan, shoot, and edit native social video that looks deliberate.",
  },
  {
    id: "ai-for-the-creative-team",
    title: "AI for the Creative Team",
    category: "Applied AI",
    level: "Intermediate",
    lessons: 10,
    priceNgn: 80000,
    status: "Pre-register",
    accent: "violet",
    image: "/assets/samples/course-ai-team.jpg",
    imageAlt: "Creative professional building an AI-assisted media workflow",
    objectPosition: "center 46%",
    description: "Practical AI workflows for research, concepts, and production.",
  },
];

export const defaultDiscounts: DiscountCode[] = [
  {
    id: "disc-welcome20",
    code: "DAMBAM20",
    type: "percent",
    value: 20,
    courseId: "all",
    active: true,
    maxUses: 100,
    usedCount: 14,
  },
  {
    id: "disc-founder10k",
    code: "FOUNDER10K",
    type: "fixed",
    value: 10000,
    courseId: "brand-direction-clearly",
    active: true,
    maxUses: 50,
    usedCount: 6,
  },
];

export const defaultStudents: StudentUser[] = [
  {
    id: "usr-amina",
    name: "Amina Bello",
    email: "amina.bello@example.com",
    phone: "+234 803 412 8890",
    role: "Student",
    status: "Active",
    enrolledCourseIds: ["brand-direction-clearly", "shoot-social-first-video"],
    joinedAt: "2026-11-04T10:15:00.000Z",
    totalSpentNgn: 101000,
  },
  {
    id: "usr-sadiq",
    name: "Sadiq Lawal",
    email: "sadiq@footprint.ng",
    phone: "+234 809 220 5512",
    role: "Team Lead",
    status: "Active",
    enrolledCourseIds: ["brand-direction-clearly"],
    joinedAt: "2026-11-18T14:30:00.000Z",
    totalSpentNgn: 36000,
  },
  {
    id: "usr-zainab",
    name: "Zainab Yusuf",
    email: "zainab.yusuf@example.com",
    phone: "+234 812 774 1903",
    role: "Student",
    status: "Active",
    enrolledCourseIds: ["ai-for-the-creative-team"],
    joinedAt: "2026-12-02T09:00:00.000Z",
    totalSpentNgn: 64000,
  },
  {
    id: "usr-demo",
    name: "Dambam Student",
    email: "student@dambam.demo",
    phone: "+234 800 000 0000",
    role: "Student",
    status: "Active",
    enrolledCourseIds: ["brand-direction-clearly"],
    joinedAt: "2026-12-10T11:20:00.000Z",
    totalSpentNgn: 36000,
  },
];

export const brandServices = [
  {
    title: "Brand identity",
    kicker: "Visual branding",
    text: "Logos, colour, typography, and art direction built to travel.",
    image: "/assets/samples/brand-strategy.jpg",
    imageAlt: "Brand strategist shaping a visual identity system",
  },
  {
    title: "Brand PR",
    kicker: "Story & reputation",
    text: "Founder narratives and launches that earn attention.",
    image: "/assets/samples/brand-pr.jpg",
    imageAlt: "Public relations team preparing a spokesperson for an interview",
  },
  {
    title: "Social marketing",
    kicker: "Strategy & campaigns",
    text: "Content direction and campaigns built around real goals.",
    image: "/assets/samples/social-marketing.jpg",
    imageAlt: "Social media team reviewing campaign content",
  },
] as const;

export const faqs = [
  ["What can Dambam Studios do for my brand?", "Strategy, identity, production, and digital systems. Start a brief and we will recommend the smallest useful scope."],
  ["Can I book only a consultation?", "Yes. Focused brand and creative-direction consultations are available standalone."],
  ["How do courses and discounts work?", "Pick a course in Dambam Learn, apply an active promo code at checkout, and access your lessons in the Student Hub."],
  ["What is Dambam Next?", "Our technology company for software, websites, plugins, and business automations."],
] as const;
