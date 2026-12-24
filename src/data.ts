export type Pillar = {
  key: "media" | "brand" | "learn" | "ai";
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  cardDescription: string;
  cta: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  href: string;
  index: string;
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
  price: string;
  status: "Open" | "Pre-register" | "Coming soon";
  accent: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  description: string;
};

export const pillars: Pillar[] = [
  {
    key: "media",
    eyebrow: "Media",
    title: "Stories with movement.",
    description: "Commercials, films, and social campaigns built to hold attention.",
    detail: "Direction, production, and post in one room.",
    cardDescription: "Films, commercials, and social campaigns.",
    cta: "Explore media",
    image: "/assets/samples/media-production.jpg",
    imageAlt: "African creative director reviewing a commercial film shoot",
    objectPosition: "66% center",
    href: "/media",
    index: "01",
  },
  {
    key: "brand",
    eyebrow: "Brand & Marketing",
    title: "Clarity people feel.",
    description: "Strategy, identity systems, and campaigns with one clear signal.",
    detail: "Positioning, identity, and campaign direction.",
    cardDescription: "Strategy, identity, and campaign direction.",
    cta: "Explore brand",
    image: "/assets/samples/brand-strategy.jpg",
    imageAlt: "African brand strategist shaping a visual identity moodboard",
    objectPosition: "68% center",
    href: "/brand",
    index: "02",
  },
  {
    key: "learn",
    eyebrow: "Learn",
    title: "Learn by doing.",
    description: "Practical courses for creators, founders, and teams.",
    detail: "Preview a lesson, book a seat, and learn in the student hub.",
    cardDescription: "Practical courses for creators and founders.",
    cta: "Browse courses",
    image: "/assets/samples/learn-workshop.jpg",
    imageAlt: "African instructor leading a practical creative workshop",
    objectPosition: "68% center",
    href: "/learn",
    index: "03",
  },
  {
    key: "ai",
    eyebrow: "AI",
    title: "Useful intelligence.",
    description: "Human-led AI media, assistants, and creative workflows.",
    detail: "Practical automations designed around how your team works.",
    cardDescription: "AI media, assistants, and workflows.",
    cta: "Explore AI",
    image: "/assets/samples/ai-creative-lab.jpg",
    imageAlt: "African creative technologist building an AI media workflow",
    objectPosition: "70% center",
    href: "/ai",
    index: "04",
  },
];

export const primaryPillars = pillars.filter((pillar) => pillar.key !== "ai");

export const mediaItems: MediaItem[] = [
  { title: "Commercial films", type: "Video", tag: "Production", tone: "pink", image: "/assets/samples/media-production.jpg" },
  { title: "AI media experiments", type: "Series", tag: "AI Media", tone: "ink", image: "/assets/samples/ai-creative-lab.jpg" },
  { title: "Social content systems", type: "Campaign", tag: "Digital", tone: "cream", image: "/assets/samples/brand-strategy.jpg" },
  { title: "Creator workshops", type: "Film", tag: "Documentary", tone: "red", image: "/assets/samples/learn-workshop.jpg" },
];

export const courses: Course[] = [
  {
    id: "brand-direction-clearly",
    title: "Brand Direction, Clearly",
    category: "Brand strategy",
    level: "Founder-friendly",
    lessons: 8,
    price: "₦45,000",
    status: "Open",
    accent: "pink",
    image: "/assets/samples/course-brand-direction.jpg",
    imageAlt: "African brand strategist leading an identity workshop with moodboards",
    objectPosition: "center 42%",
    description: "Positioning, voice, and visual direction before you spend on content.",
  },
  {
    id: "shoot-social-first-video",
    title: "Shoot Social-First Video",
    category: "Media production",
    level: "Practical",
    lessons: 12,
    price: "₦65,000",
    status: "Pre-register",
    accent: "ink",
    image: "/assets/samples/course-social-video.jpg",
    imageAlt: "African creator filming a social-first video in a contemporary studio",
    objectPosition: "center 44%",
    description: "Plan, shoot, and edit native social video that looks deliberate.",
  },
  {
    id: "ai-for-the-creative-team",
    title: "AI for the Creative Team",
    category: "Applied AI",
    level: "Intermediate",
    lessons: 10,
    price: "₦80,000",
    status: "Coming soon",
    accent: "lime",
    image: "/assets/samples/course-ai-team.jpg",
    imageAlt: "African creative professional building an AI-assisted media workflow",
    objectPosition: "center 46%",
    description: "Practical AI workflows for research, concepts, and production.",
  },
];

export const brandServices = [
  {
    title: "Brand identity",
    kicker: "Visual branding",
    text: "Logos, colour, typography, and art direction built to travel.",
    image: "/assets/samples/brand-strategy.jpg",
    imageAlt: "African brand strategist shaping a visual identity system",
  },
  {
    title: "Brand PR",
    kicker: "Story & reputation",
    text: "Founder narratives and launches that earn attention.",
    image: "/assets/samples/brand-pr.jpg",
    imageAlt: "African public relations team preparing a spokesperson for an interview",
  },
  {
    title: "Social marketing",
    kicker: "Strategy & campaigns",
    text: "Content direction and campaigns built around real goals.",
    image: "/assets/samples/social-marketing.jpg",
    imageAlt: "African social media team reviewing campaign content",
  },
] as const;

export const faqs = [
  ["What can Dambam Studios do for my brand?", "Strategy, identity, production, and digital systems. Start a brief and we will recommend the smallest useful scope."],
  ["Can I book only a consultation?", "Yes. Focused brand and creative-direction consultations are available standalone."],
  ["How do courses work?", "Buy one or more seats and get access to course links and the student community once verified."],
  ["What is Dambam Next?", "Our technology company for software, websites, plugins, and business automations."],
] as const;
