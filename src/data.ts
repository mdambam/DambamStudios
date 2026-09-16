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
    eyebrow: "Dambam Studios / Media",
    title: "Stories with movement.",
    description: "Commercials, original content, social-first campaigns and AI-powered production built to hold attention.",
    detail: "From the first idea to the final cut — creative direction, shooting, editing and distribution thinking in one room.",
    cardDescription: "Films, commercials and social content built to hold attention.",
    cta: "Explore media",
    image: "/assets/samples/media-production.jpg",
    imageAlt: "African creative director reviewing a commercial film shoot",
    objectPosition: "66% center",
    href: "/media",
    index: "01",
  },
  {
    key: "brand",
    eyebrow: "Dambam Studios / Brand & Marketing",
    title: "Clarity people can feel.",
    description: "Brand strategy, identity systems, digital marketing and creative direction that turn scattered ideas into one unmistakable signal.",
    detail: "Positioning, naming, visual identity, campaign strategy, consultation and the playbook your team can actually use.",
    cardDescription: "Strategy, identity and campaigns that give brands clear direction.",
    cta: "Shape your brand",
    image: "/assets/samples/brand-strategy.jpg",
    imageAlt: "African brand strategist shaping a visual identity moodboard",
    objectPosition: "68% center",
    href: "/brand",
    index: "02",
  },
  {
    key: "learn",
    eyebrow: "Dambam Studios / Learn",
    title: "Learn the work by doing it.",
    description: "Focused courses for creators and founders who want practical skills, live feedback and a clear path forward.",
    detail: "Preview a lesson, reserve upcoming classes, buy a seat for yourself or your team, then learn inside the student hub.",
    cardDescription: "Practical courses for creators, founders and growing teams.",
    cta: "Browse courses",
    image: "/assets/samples/learn-workshop.jpg",
    imageAlt: "African instructor leading a practical creative workshop",
    objectPosition: "68% center",
    href: "/learn",
    index: "03",
  },
  {
    key: "ai",
    eyebrow: "Dambam Studios / AI",
    title: "Intelligence, made useful.",
    description: "AI media, assistants and creative workflows that save time without sanding away what makes a brand human.",
    detail: "AI films, content systems, customer assistants and repeatable automations designed around the way your business works.",
    cardDescription: "Human-led AI media, assistants and workflows that save time.",
    cta: "Explore Dambam AI",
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
    description: "Build the positioning, voice and visual direction your brand needs before you spend on content.",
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
    description: "Plan, shoot and edit content that feels native to the feed while still looking deliberately made.",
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
    description: "Create useful AI workflows for research, concepts, production and customer support without the generic output.",
  },
];

export const brandServices = [
  {
    title: "Brand identity",
    kicker: "Visual branding",
    text: "Logo systems, colour, typography and art direction that make the brand recognisable wherever it appears.",
    image: "/assets/samples/brand-strategy.jpg",
    imageAlt: "African brand strategist shaping a visual identity system",
  },
  {
    title: "Brand PR",
    kicker: "Story & reputation",
    text: "Founder stories, launches and public-facing narratives that help the right people understand why the brand matters.",
    image: "/assets/samples/brand-pr.jpg",
    imageAlt: "African public relations team preparing a spokesperson for an interview",
  },
  {
    title: "Social media marketing",
    kicker: "Strategy & campaigns",
    text: "Content direction, campaigns and community thinking designed around attention, trust and a real commercial goal.",
    image: "/assets/samples/social-marketing.jpg",
    imageAlt: "African social media team reviewing campaign content",
  },
] as const;

export const faqs = [
  ["What can Dambam Studios do for my brand?", "We can shape the strategy, design the identity, produce the campaign and build the digital system around it. Start with an enquiry and we will recommend the smallest useful scope."],
  ["Can I book only a consultation?", "Yes. Brand and creative-direction consultations can be booked as focused sessions before a larger engagement."],
  ["How do courses work?", "You can preview a public lesson, buy one or multiple seats, and receive gated access to the student community and course links after payment is verified."],
  ["What is Dambam Next?", "Dambam Next is the technology company in the wider Dambam ecosystem, building software, websites, plugins and business automations."],
] as const;
