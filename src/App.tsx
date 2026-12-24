import { FormEvent, ReactNode, type CSSProperties, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  CirclePlay,
  Download,
  ExternalLink,
  FileText,
  Film,
  Image,
  Layers,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  MessageCircle,
  Pencil,
  Percent,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  UserPlus,
  UserRound,
  Users,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import ServiceBriefDialog from "./ServiceBriefDialog";
import {
  brandServices,
  ecosystemBrands,
  effectiveCoursePrice,
  faqs,
  formatNgn,
  mediaItems,
  pillars,
  proofBadges,
  type Course,
  type DiscountCode,
  type MediaItem,
  type OrderRecord,
  type StudentUser,
} from "./data";
import {
  evaluateDiscount,
  loadCourses,
  loadDiscounts,
  loadOrders,
  loadStudents,
  saveCourses,
  saveDiscounts,
  saveOrders,
  saveStudents,
} from "./store";

type Overlay = "enquiry" | "login" | "assistant" | "cart" | "video" | null;
type LocalMedia = { id: string; title: string; url: string; kind: string };
type LocalDownload = { id: string; title: string; service: string; url: string };
type LocalServiceBrief = {
  id: string;
  createdAt: string;
  service: string;
  status: string;
  contactName: string;
  email: string;
  phone: string;
  brandName?: string;
  budget?: string;
  goals?: string;
};
type LearnSession = { name: string; email: string };
type AuraTheme = "home" | "media" | "brand" | "learn" | "work" | "next" | "ai";

const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

function App() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [coursesState, setCoursesState] = useState<Course[]>(loadCourses);
  const [discountsState, setDiscountsState] = useState<DiscountCode[]>(loadDiscounts);
  const [studentsState, setStudentsState] = useState<StudentUser[]>(loadStudents);
  const [ordersState, setOrdersState] = useState<OrderRecord[]>(loadOrders);
  const [cartIds, setCartIds] = useState<string[]>(readCartIds);
  const [learner, setLearner] = useState<LearnSession | null>(readLearnSession);
  const [loginIntent, setLoginIntent] = useState<"account" | "cart">("account");
  const [adminAuthenticated, setAdminAuthenticated] = useState(
    () => localStorage.getItem("dambam-admin-session") === "active"
  );
  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(mediaItems[0]);
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith("/admin");

  const visibleCourses = coursesState.filter((c) => c.status !== "Archived");
  const cart = cartIds
    .map((id) => visibleCourses.find((c) => c.id === id))
    .filter((c): c is Course => Boolean(c));

  const updateCourses = (next: Course[]) => {
    setCoursesState(next);
    saveCourses(next);
  };

  const updateDiscounts = (next: DiscountCode[]) => {
    setDiscountsState(next);
    saveDiscounts(next);
  };

  const updateStudents = (next: StudentUser[]) => {
    setStudentsState(next);
    saveStudents(next);
  };

  const updateOrders = (next: OrderRecord[]) => {
    setOrdersState(next);
    saveOrders(next);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOverlay(null);
    const titles: Record<string, string> = {
      "/": "Dambam Studios — Create. Shape. Scale.",
      "/media": "Media — Dambam Studios",
      "/brand": "Brand & Marketing — Dambam Studios",
      "/learn": "Learn — Dambam Studios",
      "/ai": "AI — Dambam Studios",
      "/next": "Dambam Next — Software & Automation",
      "/portfolio": "Work — Dambam Studios",
      "/account": "Student Hub — Dambam Learn",
      "/admin/login": "Admin Login — Dambam Studios",
      "/admin": "Studio Admin — Dambam Studios",
    };
    document.title = titles[location.pathname] ?? "Page not found — Dambam Studios";
  }, [location.pathname]);

  useEffect(() => {
    document.body.dataset.locked = overlay ? "true" : "false";
    return () => {
      delete document.body.dataset.locked;
    };
  }, [overlay]);

  useEffect(() => {
    localStorage.setItem("dambam-learn-cart-ids", JSON.stringify(cartIds));
  }, [cartIds]);

  const addToCart = (course: Course) => {
    if (course.status === "Coming soon" || course.status === "Archived") return;
    setCartIds((current) => (current.includes(course.id) ? current : [...current, course.id]));
    setOverlay("cart");
  };

  const openLogin = (intent: "account" | "cart" = "account") => {
    if (learner && intent === "account") {
      navigate("/account");
      return;
    }
    setLoginIntent(intent);
    setOverlay("login");
  };

  const finishLogin = (session: LearnSession) => {
    setLearner(session);
    localStorage.setItem("dambam-learn-session", JSON.stringify(session));
    const existing = studentsState.find(
      (s) => s.email.toLowerCase() === session.email.toLowerCase()
    );
    if (!existing) {
      const created: StudentUser = {
        id: `usr-${Date.now()}`,
        name: session.name,
        email: session.email,
        role: "Student",
        status: "Active",
        enrolledCourseIds: [],
        joinedAt: new Date().toISOString(),
        totalSpentNgn: 0,
      };
      updateStudents([created, ...studentsState]);
    }
    if (loginIntent === "cart") setOverlay("cart");
    else {
      setOverlay(null);
      navigate("/account");
    }
  };

  const completeDemoOrder = (appliedCode: string) => {
    if (!learner) {
      openLogin("cart");
      return;
    }
    const subtotal = cart.reduce((sum, c) => sum + effectiveCoursePrice(c), 0);
    const evalResult = evaluateDiscount(appliedCode, cart, discountsState);
    const discountAmount = evalResult.valid ? evalResult.amountNgn : 0;
    const finalTotal = Math.max(0, subtotal - discountAmount);
    const purchasedIds = cart.map((c) => c.id);

    const existingIdx = studentsState.findIndex(
      (s) => s.email.toLowerCase() === learner.email.toLowerCase()
    );
    if (existingIdx >= 0) {
      const updatedList = [...studentsState];
      const target = updatedList[existingIdx];
      const merged = Array.from(new Set([...target.enrolledCourseIds, ...purchasedIds]));
      updatedList[existingIdx] = {
        ...target,
        name: learner.name || target.name,
        enrolledCourseIds: merged,
        totalSpentNgn: target.totalSpentNgn + finalTotal,
      };
      updateStudents(updatedList);
    } else {
      const created: StudentUser = {
        id: `usr-${Date.now()}`,
        name: learner.name,
        email: learner.email,
        role: "Student",
        status: "Active",
        enrolledCourseIds: purchasedIds,
        joinedAt: new Date().toISOString(),
        totalSpentNgn: finalTotal,
      };
      updateStudents([created, ...studentsState]);
    }

    if (evalResult.valid && evalResult.discount) {
      updateDiscounts(
        discountsState.map((d) =>
          d.id === evalResult.discount!.id ? { ...d, usedCount: d.usedCount + 1 } : d
        )
      );
    }

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      studentName: learner.name,
      studentEmail: learner.email,
      courseIds: purchasedIds,
      subtotalNgn: subtotal,
      discountCode: evalResult.valid && evalResult.discount ? evalResult.discount.code : undefined,
      discountAmountNgn: discountAmount,
      totalNgn: finalTotal,
      createdAt: new Date().toISOString(),
    };
    updateOrders([newOrder, ...ordersState]);

    setCartIds([]);
    setOverlay(null);
    navigate("/account");
  };

  const openMedia = (item: MediaItem) => {
    setSelectedMedia(item);
    setOverlay("video");
  };

  return (
    <>
      <SkipLink />
      {!isAdmin && (
        <SiteHeader
          onEnquire={() => setBriefOpen(true)}
          onLogin={() => openLogin("account")}
          onCart={() => setOverlay("cart")}
          cartCount={cart.length}
          learner={learner}
        />
      )}
      <main id="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onEnquire={() => setBriefOpen(true)}
                courseCount={visibleCourses.length}
              />
            }
          />
          <Route
            path="/media"
            element={<MediaPage onOpen={openMedia} onEnquire={() => setBriefOpen(true)} />}
          />
          <Route path="/brand" element={<BrandPage onEnquire={() => setBriefOpen(true)} />} />
          <Route
            path="/learn"
            element={
              <LearnPage
                courses={visibleCourses}
                discounts={discountsState}
                onAddToCart={addToCart}
                onCart={() => setOverlay("cart")}
                cartCount={cart.length}
                onLogin={() => openLogin("account")}
                learner={learner}
              />
            }
          />
          <Route path="/ai" element={<AiPage onEnquire={() => setBriefOpen(true)} />} />
          <Route path="/next" element={<NextPage onEnquire={() => setBriefOpen(true)} />} />
          <Route
            path="/portfolio"
            element={<PortfolioPage onOpen={openMedia} onEnquire={() => setBriefOpen(true)} />}
          />
          <Route
            path="/account"
            element={
              <StudentHub
                learner={learner}
                courses={coursesState}
                students={studentsState}
                onLogin={() => openLogin("account")}
                onSignOut={() => {
                  localStorage.removeItem("dambam-learn-session");
                  setLearner(null);
                  navigate("/learn");
                }}
              />
            }
          />
          <Route
            path="/admin/login"
            element={
              adminAuthenticated ? (
                <Navigate to="/admin" replace />
              ) : (
                <AdminLogin
                  onSuccess={() => {
                    localStorage.setItem("dambam-admin-session", "active");
                    setAdminAuthenticated(true);
                    navigate("/admin");
                  }}
                />
              )
            }
          />
          <Route
            path="/admin"
            element={
              adminAuthenticated ? (
                <AdminDashboard
                  courses={coursesState}
                  onUpdateCourses={updateCourses}
                  discounts={discountsState}
                  onUpdateDiscounts={updateDiscounts}
                  students={studentsState}
                  onUpdateStudents={updateStudents}
                  orders={ordersState}
                  onSignOut={() => {
                    localStorage.removeItem("dambam-admin-session");
                    setAdminAuthenticated(false);
                    navigate("/admin/login");
                  }}
                />
              ) : (
                <Navigate to="/admin/login" replace />
              )
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <SiteFooter onEnquire={() => setBriefOpen(true)} />}
      {overlay === "enquiry" && <EnquiryDialog onClose={() => setOverlay(null)} />}
      {overlay === "login" && <LoginDialog onClose={() => setOverlay(null)} onSuccess={finishLogin} />}
      {overlay === "assistant" && <AssistantDialog onClose={() => setOverlay(null)} />}
      {overlay === "cart" && (
        <CartDialog
          cart={cart}
          discounts={discountsState}
          learner={learner}
          onRemove={(id) => setCartIds((current) => current.filter((item) => item !== id))}
          onClose={() => setOverlay(null)}
          onLogin={() => openLogin("cart")}
          onComplete={completeDemoOrder}
        />
      )}
      {overlay === "video" && <MediaDialog item={selectedMedia} onClose={() => setOverlay(null)} />}
      {briefOpen && <ServiceBriefDialog onClose={() => setBriefOpen(false)} />}
    </>
  );
}

/* =========================================================================
   SHARED BRAND LOCKUP, HEADER & UNIFIED AURA HERO
   ========================================================================= */

function SkipLink() {
  return (
    <a className="skip-link" href="#main-content">
      Skip to content
    </a>
  );
}

function BrandLockup({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      className={cx("brand-lockup", inverse && "brand-lockup--inverse")}
      aria-label="Dambam Studios home"
    >
      <img
        src="/assets/dambam-mark.png"
        alt=""
        className="brand-mark-img"
        width="34"
        height="56"
      />
      <span className="brand-wordmark">
        <strong>Dambam</strong>
        <small>Studios</small>
      </span>
    </Link>
  );
}

function SiteHeader({
  onEnquire,
  onLogin,
  onCart,
  cartCount,
  learner,
}: {
  onEnquire: () => void;
  onLogin: () => void;
  onCart: () => void;
  cartCount: number;
  learner: LearnSession | null;
}) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle("mobile-menu-open", open);
    return () => document.body.classList.remove("mobile-menu-open");
  }, [open]);

  return (
    <header className="site-header">
      <BrandLockup />
      <nav className="desktop-nav" aria-label="Primary navigation">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/media">Media</NavLink>
        <NavLink to="/brand">Brand</NavLink>
        <NavLink to="/learn">Learn</NavLink>
        <NavLink to="/portfolio">Work</NavLink>
        <NavLink to="/ai">AI</NavLink>
        <NavLink to="/next">Next</NavLink>
      </nav>
      <div className="header-actions">
        <button className="text-button login-button" onClick={onLogin}>
          <UserRound size={16} /> {learner ? "My Hub" : "Sign in"}
        </button>
        <button
          className="header-cart"
          onClick={onCart}
          aria-label={`Open course cart, ${cartCount} ${cartCount === 1 ? "course" : "courses"}`}
        >
          <ShoppingBag size={17} />
          {cartCount > 0 && <span aria-live="polite">{cartCount}</span>}
        </button>
        <button className="pill-button pill-button--white" onClick={onEnquire}>
          Contact us <ArrowUpRight size={17} />
        </button>
        <button
          className="menu-button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <div id="mobile-menu" className={cx("mobile-menu", open && "is-open")}>
        <Link to="/">Home</Link>
        <Link to="/media">Media</Link>
        <Link to="/brand">Brand &amp; Marketing</Link>
        <Link to="/learn">Learn</Link>
        <Link to="/portfolio">Work</Link>
        <Link to="/ai">Dambam AI</Link>
        <Link to="/next">Dambam Next</Link>
        <div className="mobile-menu-actions">
          <button
            onClick={() => {
              setOpen(false);
              onLogin();
            }}
          >
            {learner ? "My Hub" : "Sign in"}
          </button>
          <button
            onClick={() => {
              setOpen(false);
              onCart();
            }}
          >
            Cart{cartCount > 0 ? ` (${cartCount})` : ""}
          </button>
          <button
            onClick={() => {
              setOpen(false);
              onEnquire();
            }}
          >
            Contact us
          </button>
        </div>
      </div>
    </header>
  );
}

function PageAuraHero({
  theme,
  title,
  subtitle,
  stats,
  actions,
  extra,
}: {
  theme: AuraTheme;
  title: string;
  subtitle: string;
  stats?: ReadonlyArray<{ value: string; label: string }>;
  actions?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <section className={`soul-hero soul-hero--${theme}`} data-enter>
      <div className="section-shell soul-hero__inner">
        <h1 className="soul-hero__title">{title}</h1>
        <p className="soul-hero__subtitle">{subtitle}</p>
        {extra}
        {actions && <div className="soul-hero__actions">{actions}</div>}
        {stats && stats.length > 0 && (
          <div className="soul-hero__stats">
            {stats.map((item) => (
              <div className="soul-stat-card" key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================================
   TAB 1: HOME (/)
   ========================================================================= */

function HomePage({
  onEnquire,
  courseCount,
}: {
  onEnquire: () => void;
  courseCount: number;
}) {
  return (
    <>
      <PageAuraHero
        theme="home"
        title="Create. Shape. Scale."
        subtitle="We help brands, creators, and teams tell sharper stories through commercial media, brand direction, and practical courses."
        stats={[
          { value: "5", label: "connected practices" },
          { value: "HA / EN", label: "bilingual storytelling" },
          { value: String(courseCount).padStart(2, "0"), label: "practical courses" },
        ]}
      />
      <WhoWeAreSection />
      <StackedDivisionCards />
      <TeamCutoutSection onEnquire={onEnquire} />
      <ProofCirclesSection />
    </>
  );
}

function WhoWeAreSection() {
  const tickerItems = [...ecosystemBrands, ...ecosystemBrands];
  return (
    <section className="who-section section-shell" aria-labelledby="who-title">
      <div className="who-section__copy">
        <h2 id="who-title">Who we are</h2>
        <p>
          Dambam Studios is a multidisciplinary creative group driving clarity and momentum for
          brands, creators, and ambitious teams. Our ecosystem spans media production, brand
          direction, creator education, and software through Dambam Next.
        </p>
        <Link className="outline-pill" to="/portfolio">
          Explore our work <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="who-section__marquee" aria-label="Dambam ecosystem brands">
        <div className="who-marquee__track">
          {tickerItems.map((brand, idx) => (
            <Link
              to={brand.href}
              key={`${brand.name}-${idx}`}
              className={`who-brand-pill who-brand-pill--${brand.accent}`}
            >
              <strong>{brand.name}</strong>
              <span>{brand.subtitle}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function StackedDivisionCards() {
  return (
    <section className="soul-stack-section section-shell" aria-label="Studio services">
      <div className="soul-stack">
        {pillars.map((pillar, index) => (
          <article
            key={pillar.key}
            className={`soul-card soul-card--${pillar.surface}`}
            style={{ "--stack-index": index } as CSSProperties}
          >
            <div className="soul-card__copy">
              <h2>{pillar.cardTitle}</h2>
              <p>{pillar.cardDescription}</p>
              <Link className="soul-card__btn" to={pillar.href}>
                {pillar.cta}
              </Link>
            </div>
            <div className="soul-card__media">
              <img
                src={pillar.image}
                alt={pillar.imageAlt}
                width="1200"
                height="800"
                decoding="async"
                style={{ objectPosition: pillar.objectPosition }}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TeamCutoutSection({ onEnquire }: { onEnquire: () => void }) {
  return (
    <section className="team-story-section section-shell" aria-labelledby="team-story-title">
      <div className="team-story__header">
        <h2 id="team-story-title">Meet the studio behind the stories</h2>
        <p>
          Directors, brand strategists, educators, and engineers working under one roof to turn
          ambitious ideas into work people remember.
        </p>
      </div>
      <div className="team-story__stage">
        <img
          src="/assets/samples/dambam-team.jpg"
          alt="Dambam Studios creative team smiling together"
          width="1344"
          height="756"
          loading="lazy"
          decoding="async"
        />
        <button className="outline-pill outline-pill--filled" onClick={onEnquire}>
          Work with us <ArrowUpRight size={17} />
        </button>
      </div>
    </section>
  );
}

function ProofCirclesSection() {
  return (
    <section className="accolades-section section-shell" aria-labelledby="accolades-title">
      <div className="accolades__header">
        <h2 id="accolades-title">Built for lasting impact</h2>
        <p>
          Trusted across commercial production, bilingual brand systems, cohort learning, and
          software engineering.
        </p>
      </div>
      <div className="accolades__row">
        {proofBadges.map((badge) => (
          <div className="accolade-circle" key={badge.title}>
            <strong>{badge.title}</strong>
            <span>{badge.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================================
   TAB 2: MEDIA (/media)
   ========================================================================= */

function MediaPage({
  onOpen,
  onEnquire,
}: {
  onOpen: (item: MediaItem) => void;
  onEnquire: () => void;
}) {
  const [filter, setFilter] = useState("All");
  const [uploadedItems] = useState<MediaItem[]>(() =>
    readLocalMedia().map((item, index) => ({
      title: item.title,
      type: item.kind,
      tag: "Uploaded",
      tone: (["ink", "pink", "cream", "red"] as const)[index % 4],
      url: item.url,
      managed: true,
    }))
  );
  const allItems = [...uploadedItems, ...mediaItems];
  const tags = [
    "All",
    "Production",
    "AI Media",
    "Digital",
    "Documentary",
    ...(uploadedItems.length ? ["Uploaded"] : []),
  ];
  const visibleItems =
    filter === "All" ? allItems : allItems.filter((item) => item.tag === filter);

  const stages = [
    {
      title: "Concept & creative direction",
      text: "Treatments, storyboards, and bilingual scripts built to hook attention in the first three seconds.",
      surface: "violet" as const,
      image: "/assets/samples/media-production.jpg",
    },
    {
      title: "Production & cinema shoot",
      text: "Commercial sets, creator studios, and lean field crews engineered for crisp lighting and pacing.",
      surface: "pink" as const,
      image: "/assets/samples/course-social-video.jpg",
    },
    {
      title: "Edit, AI craft & rollout",
      text: "Cutdowns, color grading, motion graphics, and platform-native delivery across YouTube, Reels, and TV.",
      surface: "teal" as const,
      image: "/assets/samples/ai-creative-lab.jpg",
    },
  ];

  return (
    <>
      <PageAuraHero
        theme="media"
        title="Stories with movement."
        subtitle="Commercial films, social-first campaigns, and AI-assisted production directed from concept to final cut."
        actions={
          <>
            <button className="pill-button pill-button--dark" onClick={onEnquire}>
              Book a production <ArrowUpRight size={17} />
            </button>
            <Link className="outline-pill" to="/portfolio">
              View archive
            </Link>
          </>
        }
        stats={[
          { value: "4K", label: "cinema & social delivery" },
          { value: "Full-stack", label: "script to final grade" },
          { value: "HA / EN", label: "bilingual production" },
        ]}
      />

      <section className="page-band section-shell">
        <div className="section-head-row">
          <h2>Film library</h2>
          <div className="filter-tabs" role="tablist" aria-label="Filter media">
            {tags.map((tag) => (
              <button
                key={tag}
                role="tab"
                aria-selected={filter === tag}
                className={filter === tag ? "is-active" : ""}
                onClick={() => setFilter(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="showcase-grid">
          {visibleItems.map((item, index) => {
            const poster = youtubePoster(item.url) ?? item.image;
            return (
              <button
                className="showcase-tile"
                onClick={() => onOpen(item)}
                key={`${item.title}-${item.url ?? index}`}
              >
                <div className="showcase-tile__frame">
                  {poster ? (
                    <img src={poster} alt={item.title} loading="lazy" decoding="async" />
                  ) : (
                    <div className="showcase-tile__fallback">
                      <Film size={36} />
                    </div>
                  )}
                  <span className="showcase-tile__play" aria-hidden="true">
                    <CirclePlay size={26} />
                  </span>
                </div>
                <div className="showcase-tile__meta">
                  <span>{item.tag}</span>
                  <h3>{item.title}</h3>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="soul-stack-section section-shell" aria-label="Production workflow">
        <div className="section-head-row">
          <h2>How we produce</h2>
        </div>
        <div className="soul-stack">
          {stages.map((stage, index) => (
            <article
              key={stage.title}
              className={`soul-card soul-card--${stage.surface}`}
              style={{ "--stack-index": index } as CSSProperties}
            >
              <div className="soul-card__copy">
                <h2>{stage.title}</h2>
                <p>{stage.text}</p>
                <button className="soul-card__btn" onClick={onEnquire}>
                  Start a shoot
                </button>
              </div>
              <div className="soul-card__media">
                <img src={stage.image} alt={stage.title} loading="lazy" decoding="async" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

/* =========================================================================
   TAB 3: BRAND & MARKETING (/brand)
   ========================================================================= */

function BrandPage({ onEnquire }: { onEnquire: () => void }) {
  const [downloads] = useState<LocalDownload[]>(readLocalDownloads);
  const surfaces = ["pink", "violet", "teal"] as const;

  return (
    <>
      <PageAuraHero
        theme="brand"
        title="Make your brand clear."
        subtitle="Identity systems, brand PR, and social campaigns aligned around one unmistakable commercial direction."
        actions={
          <button className="pill-button pill-button--dark" onClick={onEnquire}>
            Request a custom rate <ArrowUpRight size={17} />
          </button>
        }
        stats={[
          { value: "Identity", label: "logos, type & guidelines" },
          { value: "Brand PR", label: "narratives & launches" },
          { value: "Social", label: "content & growth systems" },
        ]}
      />

      <section className="soul-stack-section section-shell" aria-label="Brand services">
        <div className="section-head-row">
          <h2>What we shape</h2>
        </div>
        <div className="soul-stack">
          {brandServices.map((service, index) => (
            <article
              key={service.title}
              className={`soul-card soul-card--${surfaces[index % surfaces.length]}`}
              style={{ "--stack-index": index } as CSSProperties}
            >
              <div className="soul-card__copy">
                <h2>{service.title}</h2>
                <p>{service.text}</p>
                <button className="soul-card__btn" onClick={onEnquire}>
                  Request service
                </button>
              </div>
              <div className="soul-card__media">
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  width="1200"
                  height="800"
                  decoding="async"
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-band section-shell">
        <div className="rate-panel">
          <div className="rate-panel__copy">
            <h2>Custom rates &amp; briefs</h2>
            <p>
              Tell us your scope—whether a focused strategy session, a full identity overhaul, or
              a campaign rollout—and we will send a tailored proposal.
            </p>
            <button className="pill-button pill-button--pink" onClick={onEnquire}>
              Start your brief <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="rate-panel__list">
            {downloads.length ? (
              downloads.map((item) => (
                <a
                  className="rate-download-row"
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  key={item.id}
                >
                  <div>
                    <small>{item.service}</small>
                    <strong>{item.title}</strong>
                  </div>
                  <Download size={19} />
                </a>
              ))
            ) : (
              <div className="rate-panel__card">
                <FileText size={26} />
                <h3>Tailored studio rate card</h3>
                <p>
                  Scoped to identity, PR, social campaigns, or commercial production so you only
                  pay for what moves the brand.
                </p>
                <button className="outline-pill" onClick={onEnquire}>
                  Open guided brief <ArrowUpRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

/* =========================================================================
   TAB 4: LEARN (/learn)
   ========================================================================= */

function LearnPage({
  courses,
  discounts,
  onAddToCart,
  onLogin,
  onCart,
  cartCount,
  learner,
}: {
  courses: Course[];
  discounts: DiscountCode[];
  onAddToCart: (course: Course) => void;
  onLogin: () => void;
  onCart: () => void;
  cartCount: number;
  learner: LearnSession | null;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(courses.map((c) => c.category)))];
  const filteredCourses =
    selectedCategory === "All"
      ? courses
      : courses.filter((c) => c.category === selectedCategory);

  const activeGlobalPromo = discounts.find((d) => d.active && d.courseId === "all");

  return (
    <>
      <PageAuraHero
        theme="learn"
        title="Learn it. Make it."
        subtitle="Practical, studio-tested courses for creators, founders, and growing teams ready to ship real work."
        extra={
          activeGlobalPromo ? (
            <div className="promo-callout">
              <Tag size={15} />
              <span>
                Use code <strong>{activeGlobalPromo.code}</strong> at checkout for{" "}
                {activeGlobalPromo.type === "percent"
                  ? `${activeGlobalPromo.value}% off`
                  : `${formatNgn(activeGlobalPromo.value)} off`}
              </span>
            </div>
          ) : null
        }
        actions={
          <>
            <button className="pill-button pill-button--dark" onClick={onLogin}>
              <UserRound size={17} /> {learner ? "Open Student Hub" : "Student login"}
            </button>
            <button className="outline-pill outline-pill--filled" onClick={onCart}>
              <ShoppingBag size={17} /> Course cart{cartCount > 0 ? ` (${cartCount})` : ""}
            </button>
          </>
        }
        stats={[
          { value: String(courses.length).padStart(2, "0"), label: "active courses" },
          {
            value: String(courses.reduce((sum, c) => sum + c.lessons, 0)),
            label: "structured lessons",
          },
          { value: "Teams", label: "individual & group seats" },
        ]}
      />

      <section className="page-band section-shell">
        <div className="section-head-row">
          <h2>Course catalogue</h2>
          <div className="filter-tabs" role="tablist" aria-label="Filter courses by category">
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={selectedCategory === cat}
                className={selectedCategory === cat ? "is-active" : ""}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="course-grid">
          {filteredCourses.map((course) => {
            const hasSale =
              typeof course.salePriceNgn === "number" &&
              course.salePriceNgn >= 0 &&
              course.salePriceNgn < course.priceNgn;
            const savePercent = hasSale
              ? Math.round(((course.priceNgn - course.salePriceNgn!) / course.priceNgn) * 100)
              : 0;

            return (
              <article className="course-card" key={course.id}>
                <div className="course-card__visual">
                  <img
                    src={course.image}
                    alt={course.imageAlt}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: course.objectPosition }}
                  />
                  <div className="course-card__badges">
                    <span className="course-pill">{course.status}</span>
                    {hasSale && (
                      <span className="course-pill course-pill--sale">Save {savePercent}%</span>
                    )}
                  </div>
                </div>
                <div className="course-card__body">
                  <span className="course-card__cat">
                    {course.category} / {course.level}
                  </span>
                  <h3>{course.title}</h3>
                  <p className="course-card__desc">{course.description}</p>
                  <div className="course-card__footer">
                    <span className="course-lessons">{course.lessons} lessons</span>
                    <div className="course-price-stack">
                      {hasSale && <del>{formatNgn(course.priceNgn)}</del>}
                      <strong>{formatNgn(effectiveCoursePrice(course))}</strong>
                    </div>
                  </div>
                  <button
                    className="course-action-btn"
                    disabled={course.status === "Coming soon"}
                    onClick={() => onAddToCart(course)}
                  >
                    <span>
                      {course.status === "Open"
                        ? "Add to cart"
                        : course.status === "Pre-register"
                          ? "Reserve seat"
                          : "Coming soon"}
                    </span>
                    {course.status !== "Coming soon" && <ShoppingBag size={17} />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

/* =========================================================================
   TAB 5: WORK / PORTFOLIO (/portfolio)
   ========================================================================= */

function PortfolioPage({
  onOpen,
  onEnquire,
}: {
  onOpen: (item: MediaItem) => void;
  onEnquire: () => void;
}) {
  const [openPdf, setOpenPdf] = useState(false);
  const [filter, setFilter] = useState("All");
  const [uploadedItems] = useState<LocalMedia[]>(readLocalMedia);

  const tabs = ["All", "Presentations", "Identity", "Campaigns", ...(uploadedItems.length ? ["Archive"] : [])];

  const showPresentation = filter === "All" || filter === "Presentations";
  const showIdentity = filter === "All" || filter === "Identity";
  const showCampaigns = filter === "All" || filter === "Campaigns";
  const showUploads = filter === "All" || filter === "Archive";

  return (
    <>
      <PageAuraHero
        theme="work"
        title="Selected work."
        subtitle="Presentations, bilingual brand systems, commercial campaigns, and studio releases."
        actions={
          <button className="pill-button pill-button--dark" onClick={onEnquire}>
            Start a project <ArrowUpRight size={17} />
          </button>
        }
        stats={[
          { value: "Deck", label: "Dambam Next interactive PDF" },
          { value: "Identity", label: "Hausa & English systems" },
          { value: "Archive", label: "Admin-published releases" },
        ]}
      />

      <section className="page-band section-shell">
        <div className="section-head-row">
          <h2>Case studies &amp; archive</h2>
          <div className="filter-tabs" role="tablist" aria-label="Filter work">
            {tabs.map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={filter === tab}
                className={filter === tab ? "is-active" : ""}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="work-archive-grid">
          {showPresentation && (
            <article className="archive-card">
              <button
                className="archive-card__visual archive-card__visual--violet"
                onClick={() => setOpenPdf(true)}
                aria-label="Open Dambam Next presentation"
              >
                <img
                  src="/portfolio/dambam-next-cover.png"
                  alt="Dambam Next company presentation cover"
                />
                <span className="archive-pill">
                  <FileText size={14} /> PDF Deck
                </span>
              </button>
              <div className="archive-card__body">
                <span>Dambam Next</span>
                <h3>Company presentation</h3>
                <button className="inline-link" onClick={() => setOpenPdf(true)}>
                  Read deck in browser <ArrowUpRight size={16} />
                </button>
              </div>
            </article>
          )}

          {showIdentity && (
            <article className="archive-card">
              <div className="archive-card__visual archive-card__visual--poster-dark">
                <img
                  src="/assets/dambam-logo-dark.jpg"
                  alt="Dambam Studios bilingual visual identity"
                  loading="lazy"
                />
                <span className="archive-pill">Identity</span>
              </div>
              <div className="archive-card__body">
                <span>Dambam Studios</span>
                <h3>Bilingual visual identity</h3>
                <p>Hausa and English typographic brand system.</p>
              </div>
            </article>
          )}

          {showCampaigns && (
            <article className="archive-card">
              <div className="archive-card__visual">
                <img
                  src="/assets/samples/social-marketing.jpg"
                  alt="Footprint brand campaign review"
                  loading="lazy"
                />
                <span className="archive-pill">Brand Partner</span>
              </div>
              <div className="archive-card__body">
                <span>Footprint</span>
                <h3>Brand direction &amp; campaign</h3>
                <button className="inline-link" onClick={onEnquire}>
                  Request similar scope <ArrowUpRight size={16} />
                </button>
              </div>
            </article>
          )}

          {showIdentity && (
            <article className="archive-card">
              <div className="archive-card__visual archive-card__visual--poster-pink">
                <img
                  src="/assets/dambam-logo-pink.jpg"
                  alt="Dambam Studios Hausa pink wordmark poster"
                  loading="lazy"
                />
                <span className="archive-pill">Hausa Mark</span>
              </div>
              <div className="archive-card__body">
                <span>Dambam Studios</span>
                <h3>Cultural brand expression</h3>
                <p>Signature warm cream and magenta identity posters.</p>
              </div>
            </article>
          )}

          {showUploads &&
            uploadedItems.map((item, index) => {
              const poster = item.kind === "Image" ? item.url : youtubePoster(item.url);
              const mediaItem: MediaItem = {
                title: item.title,
                type: item.kind,
                tag: "Uploaded",
                tone: (["ink", "pink", "cream", "red"] as const)[index % 4],
                url: item.url,
                managed: true,
              };
              return (
                <article className="archive-card" key={item.id}>
                  <button
                    className="archive-card__visual archive-card__visual--dark"
                    onClick={() => onOpen(mediaItem)}
                    aria-label={`Open ${item.title}`}
                  >
                    {poster ? (
                      <img src={poster} alt={item.title} loading="lazy" />
                    ) : (
                      <div className="showcase-tile__fallback">
                        {item.kind === "PDF" ? <FileText size={38} /> : <Film size={38} />}
                      </div>
                    )}
                    <span className="archive-pill">
                      <CirclePlay size={14} /> {item.kind}
                    </span>
                  </button>
                  <div className="archive-card__body">
                    <span>Studio Archive</span>
                    <h3>{item.title}</h3>
                    <button className="inline-link" onClick={() => onOpen(mediaItem)}>
                      Open project <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
        </div>
      </section>

      {openPdf && <PdfViewer onClose={() => setOpenPdf(false)} />}
    </>
  );
}

/* =========================================================================
   TAB 6: DAMBAM AI (/ai)
   ========================================================================= */

function AiPage({ onEnquire }: { onEnquire: () => void }) {
  const offers = [
    {
      icon: <Film size={22} />,
      title: "AI media production",
      text: "Concept-led AI films, campaign visuals, and visual prototypes guided by a human creative director.",
    },
    {
      icon: <Bot size={22} />,
      title: "Brand assistants",
      text: "Customer support and internal team assistants trained strictly on your approved brand knowledge.",
    },
    {
      icon: <Workflow size={22} />,
      title: "Creative workflows",
      text: "Repeatable automations for research, content ops, client briefs, and daily studio approvals.",
    },
  ];

  return (
    <>
      <PageAuraHero
        theme="ai"
        title="Useful intelligence."
        subtitle="Human-led AI media, brand assistants, and workflow systems that remove repetition without flattening your voice."
        actions={
          <button className="pill-button pill-button--dark" onClick={onEnquire}>
            Discuss an AI system <ArrowUpRight size={17} />
          </button>
        }
        stats={[
          { value: "Media", label: "concept-led AI visuals" },
          { value: "Assistants", label: "grounded brand knowledge" },
          { value: "Ops", label: "repeatable team workflows" },
        ]}
      />

      <section className="page-band section-shell">
        <div className="ai-diagram-banner" aria-label="How Dambam AI workflows operate">
          <div className="ai-diagram-banner__copy">
            <h2>One system, human-directed</h2>
            <p>
              Every AI system starts with your real brand assets, passes through structured guardrails,
              and outputs production-ready work across channels.
            </p>
          </div>
          <div className="ai-flow-nodes" aria-hidden="true">
            <div className="ai-node">
              <Layers size={18} />
              <span>Brand Inputs</span>
            </div>
            <div className="ai-flow-line">
              <span className="ai-pulse" />
            </div>
            <div className="ai-node ai-node--core">
              <Sparkles size={18} />
              <span>Dambam AI Core</span>
            </div>
            <div className="ai-flow-line">
              <span className="ai-pulse ai-pulse--delay" />
            </div>
            <div className="ai-node-stack">
              <div className="ai-node ai-node--sm">Media</div>
              <div className="ai-node ai-node--sm">Assistants</div>
              <div className="ai-node ai-node--sm">Automations</div>
            </div>
          </div>
        </div>

        <div className="feature-three-grid">
          {offers.map((offer) => (
            <article className="feature-card" key={offer.title}>
              <span className="feature-card__icon">{offer.icon}</span>
              <h3>{offer.title}</h3>
              <p>{offer.text}</p>
              <button className="inline-link" onClick={onEnquire}>
                Discuss scope <ArrowUpRight size={16} />
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

/* =========================================================================
   TAB 7: DAMBAM NEXT (/next)
   ========================================================================= */

function NextPage({ onEnquire }: { onEnquire: () => void }) {
  const [openPdf, setOpenPdf] = useState(false);

  const capabilities = [
    {
      title: "Software & web platforms",
      desc: "Fast, conversion-focused websites, client portals, and internal dashboards engineered to scale.",
    },
    {
      title: "AI-driven products",
      desc: "Custom assistants, workflow agents, and intelligent search integrated into your operations.",
    },
    {
      title: "Digital infrastructure",
      desc: "Payments, authentication, databases, and cloud deployments set up cleanly from day one.",
    },
    {
      title: "Plugins & integrations",
      desc: "Connecting CRM, WhatsApp, email, and analytics so your team stops moving data by hand.",
    },
  ];

  return (
    <>
      <PageAuraHero
        theme="next"
        title="Dambam Next."
        subtitle="Our sister technology company building software, websites, plugins, and intelligent automations for modern businesses."
        actions={
          <>
            <button className="pill-button pill-button--dark" onClick={onEnquire}>
              Build with Dambam Next <ArrowUpRight size={17} />
            </button>
            <button className="outline-pill outline-pill--filled" onClick={() => setOpenPdf(true)}>
              Read company deck <FileText size={16} />
            </button>
          </>
        }
        stats={[
          { value: "Web", label: "sites & custom apps" },
          { value: "AI", label: "assistants & agents" },
          { value: "Scale", label: "cloud & automations" },
        ]}
      />

      <section className="page-band section-shell">
        <div className="section-head-row">
          <h2>What Dambam Next builds</h2>
        </div>
        <div className="next-cap-list">
          {capabilities.map((cap) => (
            <div className="next-cap-row" key={cap.title}>
              <h3>{cap.title}</h3>
              <p>{cap.desc}</p>
              <button className="icon-circle-btn" onClick={onEnquire} aria-label={`Enquire about ${cap.title}`}>
                <ArrowUpRight size={19} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="page-band section-shell">
        <div className="deck-split-card">
          <div className="deck-split-card__visual">
            <img
              src="/portfolio/dambam-next-cover.png"
              alt="Dambam Next presentation cover"
              loading="lazy"
            />
          </div>
          <div className="deck-split-card__copy">
            <h2>See where Dambam Next is going</h2>
            <p>
              Open the full company presentation directly in your browser or download the PDF to
              share with your team.
            </p>
            <div className="button-row">
              <button className="pill-button pill-button--dark" onClick={() => setOpenPdf(true)}>
                Open presentation <ArrowUpRight size={17} />
              </button>
              <a
                className="outline-pill"
                href="/portfolio/dambam-next-presentation.pdf"
                download
              >
                <Download size={16} /> Download PDF
              </a>
            </div>
          </div>
        </div>
      </section>

      {openPdf && <PdfViewer onClose={() => setOpenPdf(false)} />}
    </>
  );
}

/* =========================================================================
   TAB 8: STUDENT HUB (/account)
   ========================================================================= */

function StudentHub({
  learner,
  courses,
  students,
  onLogin,
  onSignOut,
}: {
  learner: LearnSession | null;
  courses: Course[];
  students: StudentUser[];
  onLogin: () => void;
  onSignOut: () => void;
}) {
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);

  if (!learner) {
    return (
      <section className="soul-hero soul-hero--learn" data-enter>
        <div className="section-shell account-gate-wrap">
          <div className="account-gate-card">
            <LockKeyhole size={28} />
            <h1>Student Hub</h1>
            <p>Sign in to view your enrolled courses, lesson syllabus, and reservations.</p>
            <button className="pill-button pill-button--dark" onClick={onLogin}>
              Sign in to continue <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const studentRecord = students.find(
    (s) => s.email.toLowerCase() === learner.email.toLowerCase()
  );
  const ownedIds = studentRecord?.enrolledCourseIds ?? [];
  const ownedCourses = courses.filter((c) => ownedIds.includes(c.id));
  const totalLessons = ownedCourses.reduce((sum, c) => sum + c.lessons, 0);

  return (
    <>
      <PageAuraHero
        theme="learn"
        title={`Hi, ${studentRecord?.name ?? learner.name}.`}
        subtitle={`${learner.email}${studentRecord?.status === "Suspended" ? " — Account suspended" : ""}`}
        actions={
          <>
            <Link className="pill-button pill-button--dark" to="/learn">
              Browse courses <ArrowUpRight size={17} />
            </Link>
            <button className="outline-pill outline-pill--filled" onClick={onSignOut}>
              <LogOut size={16} /> Sign out
            </button>
          </>
        }
        stats={[
          { value: String(ownedCourses.length).padStart(2, "0"), label: "enrolled courses" },
          { value: String(totalLessons), label: "unlocked lessons" },
          { value: studentRecord?.status ?? "Active", label: "account status" },
        ]}
      />

      <section className="page-band section-shell">
        <div className="section-head-row">
          <h2>Your courses</h2>
        </div>

        {ownedCourses.length ? (
          <div className="course-grid">
            {ownedCourses.map((course) => (
              <article className="course-card" key={course.id}>
                <div className="course-card__visual">
                  <img src={course.image} alt={course.imageAlt} loading="lazy" />
                  <div className="course-card__badges">
                    <span className="course-pill">
                      {course.status === "Pre-register" ? "Reserved" : "Enrolled"}
                    </span>
                  </div>
                </div>
                <div className="course-card__body">
                  <span className="course-card__cat">{course.category}</span>
                  <h3>{course.title}</h3>
                  <p className="course-card__desc">
                    {course.status === "Pre-register"
                      ? "Your seat is confirmed. Lessons unlock when the cohort opens."
                      : `${course.lessons} lessons unlocked and ready to watch.`}
                  </p>
                  <button
                    className="course-action-btn"
                    onClick={() => setActiveCourse(course)}
                  >
                    <span>
                      {course.status === "Open" ? "Open course syllabus" : "View reservation"}
                    </span>
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <BookOpen size={30} />
            <h3>No courses enrolled yet</h3>
            <p>Explore Dambam Learn to enroll in a course or apply a promo code at checkout.</p>
            <Link className="pill-button pill-button--dark" to="/learn">
              Explore courses <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>

      {activeCourse && (
        <OverlayShell onClose={() => setActiveCourse(null)} label={activeCourse.title}>
          <div className="dialog-heading">
            <h2>{activeCourse.title}</h2>
            <p>{activeCourse.description}</p>
          </div>
          <div className="syllabus-list">
            {Array.from({ length: Math.min(6, activeCourse.lessons) }, (_, idx) => (
              <div className="syllabus-row" key={idx}>
                <span className="syllabus-index">0{idx + 1}</span>
                <strong>
                  {idx === 0
                    ? "Orientation & creative setup"
                    : idx === 1
                      ? "Core framework & real studio breakdown"
                      : idx === 2
                        ? "Hands-on production sprint"
                        : idx === 3
                          ? "Critique, pacing & polish"
                          : idx === 4
                            ? "Client delivery & positioning"
                            : "Final capstone project"}
                </strong>
                <CirclePlay size={18} />
              </div>
            ))}
          </div>
          <button
            className="pill-button pill-button--dark"
            onClick={() => setActiveCourse(null)}
          >
            Close syllabus
          </button>
        </OverlayShell>
      )}
    </>
  );
}

/* =========================================================================
   TAB 9: FULL STUDIO ADMIN DASHBOARD (/admin & /admin/login)
   ========================================================================= */

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("admin@dambam.studio");
  const [password, setPassword] = useState("dambam-admin");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (email.trim().toLowerCase() !== "admin@dambam.studio" || password !== "dambam-admin") {
      setError("Use the demo credentials shown below.");
      return;
    }
    onSuccess();
  };
  return (
    <section className="admin-login-page">
      <div className="admin-login-card">
        <BrandLockup />
        <div className="admin-login-card__intro">
          <h1>Studio Admin</h1>
          <p>Manage students, users, courses, prices, promo codes, and studio media.</p>
        </div>
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && (
            <p className="error-note" role="alert">
              {error}
            </p>
          )}
          <button className="pill-button pill-button--dark" type="submit">
            Open dashboard <ArrowRight size={18} />
          </button>
        </form>
        <div className="demo-credentials">
          <LockKeyhole size={18} />
          <div>
            <strong>Demo admin credentials</strong>
            <span>admin@dambam.studio / dambam-admin</span>
          </div>
        </div>
        <Link className="admin-back-link" to="/">
          <ArrowLeft size={16} /> Back to website
        </Link>
      </div>
    </section>
  );
}

type AdminSection =
  | "Overview"
  | "Courses & Pricing"
  | "Discounts"
  | "Students & Users"
  | "Media"
  | "Enquiries"
  | "Rate Cards";

function AdminDashboard({
  courses,
  onUpdateCourses,
  discounts,
  onUpdateDiscounts,
  students,
  onUpdateStudents,
  orders,
  onSignOut,
}: {
  courses: Course[];
  onUpdateCourses: (next: Course[]) => void;
  discounts: DiscountCode[];
  onUpdateDiscounts: (next: DiscountCode[]) => void;
  students: StudentUser[];
  onUpdateStudents: (next: StudentUser[]) => void;
  orders: OrderRecord[];
  onSignOut: () => void;
}) {
  const [section, setSection] = useState<AdminSection>("Overview");
  const [mediaList, setMediaList] = useState<LocalMedia[]>(readLocalMedia);
  const [briefs] = useState<LocalServiceBrief[]>(readLocalServiceBriefs);

  const navItems: AdminSection[] = [
    "Overview",
    "Courses & Pricing",
    "Discounts",
    "Students & Users",
    "Media",
    "Enquiries",
    "Rate Cards",
  ];

  return (
    <section className="admin-page">
      <aside className="admin-sidebar">
        <BrandLockup inverse />
        <small className="admin-sidebar__label">Admin console</small>
        <nav aria-label="Admin sections">
          {navItems.map((item) => (
            <button
              key={item}
              onClick={() => setSection(item)}
              className={section === item ? "is-active" : ""}
            >
              {adminIcon(item)}
              <span>{item}</span>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          <Link to="/">
            <ExternalLink size={17} /> <span>View website</span>
          </Link>
          <button onClick={onSignOut}>
            <LogOut size={17} /> <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-main__header">
          <div>
            <h1>{section}</h1>
            <p className="admin-subtitle">{sectionSubtitle(section)}</p>
          </div>
          <div className="admin-header-actions">
            <Link className="outline-pill admin-preview-btn" to="/learn">
              Preview Learn <ExternalLink size={15} />
            </Link>
            <div className="admin-profile" aria-label="Admin profile">
              DB
            </div>
          </div>
        </header>

        {section === "Overview" && (
          <AdminOverview
            courses={courses}
            discounts={discounts}
            students={students}
            orders={orders}
            briefCount={briefs.length}
            onNavigate={setSection}
          />
        )}
        {section === "Courses & Pricing" && (
          <AdminCoursePricingManager courses={courses} onUpdateCourses={onUpdateCourses} />
        )}
        {section === "Discounts" && (
          <AdminDiscountManager
            discounts={discounts}
            courses={courses}
            onUpdateDiscounts={onUpdateDiscounts}
          />
        )}
        {section === "Students & Users" && (
          <AdminStudentManager
            students={students}
            courses={courses}
            onUpdateStudents={onUpdateStudents}
          />
        )}
        {section === "Media" && (
          <AdminMediaManager items={mediaList} setItems={setMediaList} />
        )}
        {section === "Enquiries" && <BriefManager briefs={briefs} />}
        {section === "Rate Cards" && <DownloadManager />}
      </div>
    </section>
  );
}

function sectionSubtitle(section: AdminSection): string {
  const map: Record<AdminSection, string> = {
    Overview: "Track enrollments, revenue, active promo codes, and recent orders.",
    "Courses & Pricing": "Add courses, edit regular or sale prices, and control status.",
    Discounts: "Create percentage or fixed Naira promo codes for checkout.",
    "Students & Users": "Manage students, roles, account status, and course access.",
    Media: "Publish films, embeds, and visual projects to Media & Work.",
    Enquiries: "Review incoming client project briefs.",
    "Rate Cards": "Manage downloadable PDF service guides.",
  };
  return map[section];
}

function adminIcon(item: AdminSection): ReactNode {
  const icons: Record<AdminSection, ReactNode> = {
    Overview: <LayoutDashboard size={18} />,
    "Courses & Pricing": <BookOpen size={18} />,
    Discounts: <Percent size={18} />,
    "Students & Users": <Users size={18} />,
    Media: <Film size={18} />,
    Enquiries: <MessageCircle size={18} />,
    "Rate Cards": <Download size={18} />,
  };
  return icons[item];
}

function AdminOverview({
  courses,
  discounts,
  students,
  orders,
  briefCount,
  onNavigate,
}: {
  courses: Course[];
  discounts: DiscountCode[];
  students: StudentUser[];
  orders: OrderRecord[];
  briefCount: number;
  onNavigate: (section: AdminSection) => void;
}) {
  const totalRevenue = students.reduce((sum, s) => sum + (s.totalSpentNgn || 0), 0);
  const totalEnrollments = students.reduce((sum, s) => sum + s.enrolledCourseIds.length, 0);
  const activeDiscounts = discounts.filter((d) => d.active).length;
  const openCourses = courses.filter(
    (c) => c.status === "Open" || c.status === "Pre-register"
  ).length;

  return (
    <div className="admin-stack">
      <div className="metric-grid">
        <article>
          <span>Total revenue</span>
          <strong>{formatNgn(totalRevenue)}</strong>
          <small>{totalEnrollments} active course seats</small>
        </article>
        <article>
          <span>Students &amp; users</span>
          <strong>{students.length}</strong>
          <small>{students.filter((s) => s.status === "Active").length} active accounts</small>
        </article>
        <article>
          <span>Active courses</span>
          <strong>{openCourses}</strong>
          <small>{courses.length} total in catalogue</small>
        </article>
        <article>
          <span>Active promo codes</span>
          <strong>{activeDiscounts}</strong>
          <small>{briefCount} client briefs saved</small>
        </article>
      </div>

      <div className="admin-quick-actions">
        <button className="admin-action-tile" onClick={() => onNavigate("Courses & Pricing")}>
          <BookOpen />
          <div>
            <strong>Manage courses &amp; prices</strong>
            <span>Add courses, set sale prices, or change status</span>
          </div>
          <ArrowRight size={17} />
        </button>
        <button className="admin-action-tile" onClick={() => onNavigate("Discounts")}>
          <Tag />
          <div>
            <strong>Create a discount code</strong>
            <span>Launch % or fixed Naira promos for checkout</span>
          </div>
          <ArrowRight size={17} />
        </button>
        <button className="admin-action-tile" onClick={() => onNavigate("Students & Users")}>
          <UserPlus />
          <div>
            <strong>Manage students &amp; access</strong>
            <span>Add users, assign roles, or grant courses</span>
          </div>
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <h2>Recent checkout orders</h2>
          <span>{orders.length} recorded</span>
        </div>
        {orders.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Courses</th>
                  <th>Promo</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 8).map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.studentName}</strong>
                      <small>{order.studentEmail}</small>
                    </td>
                    <td>{order.courseIds.length} course(s)</td>
                    <td>
                      {order.discountCode ? (
                        <span className="admin-badge admin-badge--pink">{order.discountCode}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <strong>{formatNgn(order.totalNgn)}</strong>
                    </td>
                    <td>
                      {new Date(order.createdAt).toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-muted">
            Orders completed through the Dambam Learn cart will appear here automatically.
          </p>
        )}
      </div>
    </div>
  );
}

function AdminCoursePricingManager({
  courses,
  onUpdateCourses,
}: {
  courses: Course[];
  onUpdateCourses: (next: Course[]) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Brand strategy");
  const [level, setLevel] = useState("Practical");
  const [lessons, setLessons] = useState(8);
  const [priceNgn, setPriceNgn] = useState(45000);
  const [salePriceInput, setSalePriceInput] = useState("");
  const [status, setStatus] = useState<Course["status"]>("Open");
  const [image, setImage] = useState("/assets/samples/course-brand-direction.jpg");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Brand strategy");
    setLevel("Practical");
    setLessons(8);
    setPriceNgn(45000);
    setSalePriceInput("");
    setStatus("Open");
    setImage("/assets/samples/course-brand-direction.jpg");
    setDescription("");
  };

  const startEdit = (course: Course) => {
    setEditingId(course.id);
    setTitle(course.title);
    setCategory(course.category);
    setLevel(course.level);
    setLessons(course.lessons);
    setPriceNgn(course.priceNgn);
    setSalePriceInput(typeof course.salePriceNgn === "number" ? String(course.salePriceNgn) : "");
    setStatus(course.status);
    setImage(course.image);
    setDescription(course.description);
    setNotice("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedSale = salePriceInput.trim() === "" ? undefined : Number(salePriceInput);
    const validSale =
      typeof parsedSale === "number" && !Number.isNaN(parsedSale) && parsedSale < priceNgn
        ? Math.max(0, Math.round(parsedSale))
        : undefined;

    if (editingId) {
      const next = courses.map((c) =>
        c.id === editingId
          ? {
              ...c,
              title: title.trim(),
              category: category.trim(),
              level: level.trim(),
              lessons: Math.max(1, lessons),
              priceNgn: Math.max(0, Math.round(priceNgn)),
              salePriceNgn: validSale,
              status,
              image: image.trim() || "/assets/samples/course-brand-direction.jpg",
              description: description.trim() || "Practical Dambam Learn course.",
            }
          : c
      );
      onUpdateCourses(next);
      setNotice("Course and pricing updated.");
      resetForm();
    } else {
      const created: Course = {
        id: `course-${Date.now()}`,
        title: title.trim(),
        category: category.trim(),
        level: level.trim(),
        lessons: Math.max(1, lessons),
        priceNgn: Math.max(0, Math.round(priceNgn)),
        salePriceNgn: validSale,
        status,
        accent: "pink",
        image: image.trim() || "/assets/samples/course-brand-direction.jpg",
        imageAlt: `${title.trim()} course cover`,
        objectPosition: "center",
        description: description.trim() || "Practical Dambam Learn course.",
      };
      onUpdateCourses([created, ...courses]);
      setNotice("New course published to Learn.");
      resetForm();
    }
  };

  const quickClearSale = (id: string) => {
    onUpdateCourses(courses.map((c) => (c.id === id ? { ...c, salePriceNgn: undefined } : c)));
  };

  const removeCourse = (id: string) => {
    onUpdateCourses(courses.filter((c) => c.id !== id));
    if (editingId === id) resetForm();
  };

  return (
    <div className="manager-grid">
      <form className="manager-form" onSubmit={handleSubmit}>
        <div className="dashboard-section-title">
          <h2>{editingId ? "Edit course & price" : "Add new course"}</h2>
          {editingId && (
            <button type="button" className="admin-link-btn" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>

        <label>
          Course title
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Brand Direction, Clearly"
          />
        </label>

        <div className="form-two">
          <label>
            Category
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Brand strategy"
            />
          </label>
          <label>
            Level
            <input
              required
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              placeholder="Practical"
            />
          </label>
        </div>

        <div className="form-two">
          <label>
            Regular price (₦)
            <input
              required
              type="number"
              min={0}
              step={500}
              value={priceNgn}
              onChange={(e) => setPriceNgn(Number(e.target.value))}
            />
          </label>
          <label>
            Sale price (₦, optional)
            <input
              type="number"
              min={0}
              step={500}
              value={salePriceInput}
              onChange={(e) => setSalePriceInput(e.target.value)}
              placeholder="Leave blank if none"
            />
          </label>
        </div>

        <div className="form-two">
          <label>
            Lessons
            <input
              required
              type="number"
              min={1}
              value={lessons}
              onChange={(e) => setLessons(Number(e.target.value))}
            />
          </label>
          <label>
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Course["status"])}
            >
              <option value="Open">Open</option>
              <option value="Pre-register">Pre-register</option>
              <option value="Coming soon">Coming soon</option>
              <option value="Archived">Archived (hidden)</option>
            </select>
          </label>
        </div>

        <label>
          Short description
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What students will learn…"
          />
        </label>

        <label>
          Cover image path or URL
          <input required value={image} onChange={(e) => setImage(e.target.value)} />
        </label>

        <button className="pill-button pill-button--pink" type="submit">
          {editingId ? "Save price & changes" : "Publish course"} <Check size={17} />
        </button>
        {notice && (
          <p className="success-note">
            <Check size={16} /> {notice}
          </p>
        )}
      </form>

      <div className="manager-list">
        <div className="dashboard-section-title">
          <h2>Course catalogue</h2>
          <span>{courses.length} courses</span>
        </div>
        <div className="admin-course-cards">
          {courses.map((course) => {
            const onSale =
              typeof course.salePriceNgn === "number" && course.salePriceNgn < course.priceNgn;
            return (
              <article className="admin-course-row" key={course.id}>
                <img className="manager-thumb" src={course.image} alt="" />
                <div className="admin-course-row__info">
                  <div className="admin-row-badges">
                    <span
                      className={cx(
                        "admin-badge",
                        course.status === "Open"
                          ? "admin-badge--green"
                          : course.status === "Archived"
                            ? "admin-badge--muted"
                            : "admin-badge--violet"
                      )}
                    >
                      {course.status}
                    </span>
                    <small>
                      {course.category} ({course.lessons} lessons)
                    </small>
                  </div>
                  <strong>{course.title}</strong>
                  <div className="admin-price-line">
                    {onSale ? (
                      <>
                        <del>{formatNgn(course.priceNgn)}</del>
                        <strong className="sale-highlight">
                          {formatNgn(course.salePriceNgn!)}
                        </strong>
                        <button
                          type="button"
                          className="admin-link-btn"
                          onClick={() => quickClearSale(course.id)}
                        >
                          Remove sale
                        </button>
                      </>
                    ) : (
                      <strong>{formatNgn(course.priceNgn)}</strong>
                    )}
                  </div>
                </div>
                <div className="admin-row-actions">
                  <button
                    className="icon-button"
                    onClick={() => startEdit(course)}
                    aria-label={`Edit ${course.title}`}
                    title="Edit course & price"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button"
                    onClick={() => removeCourse(course.id)}
                    aria-label={`Delete ${course.title}`}
                    title="Delete course"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AdminDiscountManager({
  discounts,
  courses,
  onUpdateDiscounts,
}: {
  discounts: DiscountCode[];
  courses: Course[];
  onUpdateDiscounts: (next: DiscountCode[]) => void;
}) {
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState(15);
  const [courseId, setCourseId] = useState("all");
  const [maxUsesInput, setMaxUsesInput] = useState("100");
  const [error, setError] = useState("");

  const createCode = (event: FormEvent) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase().replace(/\s+/g, "");
    if (!normalized) {
      setError("Enter a valid promo code.");
      return;
    }
    if (discounts.some((d) => d.code.toUpperCase() === normalized)) {
      setError("That promo code already exists.");
      return;
    }
    const maxUses = maxUsesInput.trim() ? Math.max(1, Number(maxUsesInput)) : undefined;
    const item: DiscountCode = {
      id: `disc-${Date.now()}`,
      code: normalized,
      type,
      value: type === "percent" ? Math.min(100, Math.max(1, value)) : Math.max(100, value),
      courseId,
      active: true,
      maxUses,
      usedCount: 0,
    };
    onUpdateDiscounts([item, ...discounts]);
    setCode("");
    setError("");
  };

  const toggleActive = (id: string) => {
    onUpdateDiscounts(discounts.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
  };

  const deleteDiscount = (id: string) => {
    onUpdateDiscounts(discounts.filter((d) => d.id !== id));
  };

  return (
    <div className="manager-grid">
      <form className="manager-form" onSubmit={createCode}>
        <div className="dashboard-section-title">
          <h2>Create promo code</h2>
          <span>Checkout discount</span>
        </div>

        <label>
          Promo code
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. LAUNCH25"
          />
        </label>

        <div className="form-two">
          <label>
            Discount type
            <select
              value={type}
              onChange={(e) => {
                const nextType = e.target.value as "percent" | "fixed";
                setType(nextType);
                setValue(nextType === "percent" ? 15 : 5000);
              }}
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed amount (₦)</option>
            </select>
          </label>
          <label>
            {type === "percent" ? "Percentage off (%)" : "Amount off (₦)"}
            <input
              required
              type="number"
              min={1}
              max={type === "percent" ? 100 : undefined}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
            />
          </label>
        </div>

        <label>
          Applies to
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            <option value="all">All courses</option>
            {courses.map((c) => (
              <option value={c.id} key={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          Usage limit (optional)
          <input
            type="number"
            min={1}
            value={maxUsesInput}
            onChange={(e) => setMaxUsesInput(e.target.value)}
            placeholder="Unlimited if blank"
          />
        </label>

        {error && <p className="error-note">{error}</p>}
        <button className="pill-button pill-button--pink" type="submit">
          Create discount <Plus size={17} />
        </button>
      </form>

      <div className="manager-list">
        <div className="dashboard-section-title">
          <h2>Promo codes</h2>
          <span>{discounts.length} total</span>
        </div>
        {discounts.length ? (
          discounts.map((d) => {
            const targetName =
              d.courseId === "all"
                ? "All courses"
                : courses.find((c) => c.id === d.courseId)?.title ?? "Specific course";
            return (
              <article key={d.id} className="admin-discount-row">
                <span
                  className={cx(
                    "admin-badge",
                    d.active ? "admin-badge--pink" : "admin-badge--muted"
                  )}
                >
                  {d.code}
                </span>
                <div>
                  <strong>
                    {d.type === "percent" ? `${d.value}% off` : `${formatNgn(d.value)} off`} —{" "}
                    {targetName}
                  </strong>
                  <small>
                    Used {d.usedCount}
                    {typeof d.maxUses === "number" ? ` / ${d.maxUses}` : ""} times (
                    {d.active ? "Active" : "Paused"})
                  </small>
                </div>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="admin-toggle-btn"
                    onClick={() => toggleActive(d.id)}
                  >
                    {d.active ? "Pause" : "Activate"}
                  </button>
                  <button
                    className="icon-button"
                    onClick={() => deleteDiscount(d.id)}
                    aria-label={`Delete ${d.code}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="empty-state">
            <Percent />
            <h3>No discount codes yet</h3>
            <p>Create a promo code to reward early students or team bookings.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminStudentManager({
  students,
  courses,
  onUpdateStudents,
}: {
  students: StudentUser[];
  courses: Course[];
  onUpdateStudents: (next: StudentUser[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(students[0]?.id ?? null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StudentUser["role"]>("Student");
  const [initialCourseId, setInitialCourseId] = useState("");
  const [formError, setFormError] = useState("");

  const filtered = students.filter((s) => {
    const matchesRole = roleFilter === "All" || s.role === roleFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.phone ?? "").toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  const selectedUser = students.find((s) => s.id === selectedUserId) ?? filtered[0] ?? null;

  const addStudent = (event: FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (students.some((s) => s.email.toLowerCase() === cleanEmail)) {
      setFormError("A user with this email already exists.");
      return;
    }
    const created: StudentUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim() || undefined,
      role,
      status: "Active",
      enrolledCourseIds: initialCourseId ? [initialCourseId] : [],
      joinedAt: new Date().toISOString(),
      totalSpentNgn: 0,
    };
    onUpdateStudents([created, ...students]);
    setSelectedUserId(created.id);
    setName("");
    setEmail("");
    setPhone("");
    setInitialCourseId("");
    setFormError("");
  };

  const toggleEnrollment = (userId: string, courseId: string) => {
    onUpdateStudents(
      students.map((s) => {
        if (s.id !== userId) return s;
        const enrolled = s.enrolledCourseIds.includes(courseId)
          ? s.enrolledCourseIds.filter((id) => id !== courseId)
          : [...s.enrolledCourseIds, courseId];
        return { ...s, enrolledCourseIds: enrolled };
      })
    );
  };

  const toggleStatus = (userId: string) => {
    onUpdateStudents(
      students.map((s) =>
        s.id === userId
          ? { ...s, status: s.status === "Active" ? "Suspended" : "Active" }
          : s
      )
    );
  };

  const changeRole = (userId: string, nextRole: StudentUser["role"]) => {
    onUpdateStudents(students.map((s) => (s.id === userId ? { ...s, role: nextRole } : s)));
  };

  const deleteStudent = (userId: string) => {
    const remaining = students.filter((s) => s.id !== userId);
    onUpdateStudents(remaining);
    if (selectedUserId === userId) {
      setSelectedUserId(remaining[0]?.id ?? null);
    }
  };

  return (
    <div className="admin-stack">
      <div className="manager-grid">
        <form className="manager-form" onSubmit={addStudent}>
          <div className="dashboard-section-title">
            <h2>Add student or user</h2>
            <span>Instant access</span>
          </div>

          <label>
            Full name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Musa Ibrahim"
            />
          </label>

          <label>
            Email address
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="musa@example.com"
            />
          </label>

          <div className="form-two">
            <label>
              Phone / WhatsApp
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234…"
              />
            </label>
            <label>
              Role
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StudentUser["role"])}
              >
                <option value="Student">Student</option>
                <option value="Team Lead">Team Lead</option>
                <option value="Admin">Admin</option>
              </select>
            </label>
          </div>

          <label>
            Enroll in course (optional)
            <select
              value={initialCourseId}
              onChange={(e) => setInitialCourseId(e.target.value)}
            >
              <option value="">No initial course</option>
              {courses.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>

          {formError && <p className="error-note">{formError}</p>}
          <button className="pill-button pill-button--pink" type="submit">
            Add user <UserPlus size={17} />
          </button>
        </form>

        <div className="manager-list">
          <div className="dashboard-section-title">
            <h2>Directory</h2>
            <span>{filtered.length} shown</span>
          </div>

          <div className="admin-filter-bar">
            <div className="admin-search-box">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email, or phone…"
                aria-label="Search students and users"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
            >
              <option value="All">All roles</option>
              <option value="Student">Students</option>
              <option value="Team Lead">Team Leads</option>
              <option value="Admin">Admins</option>
            </select>
          </div>

          <div className="admin-user-list">
            {filtered.map((user) => (
              <article
                key={user.id}
                className={cx(
                  "admin-user-row",
                  selectedUser?.id === user.id && "is-selected"
                )}
                onClick={() => setSelectedUserId(user.id)}
              >
                <div className="admin-user-avatar">
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="admin-user-meta">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                  <div className="admin-row-badges">
                    <span className="admin-badge admin-badge--violet">{user.role}</span>
                    <span
                      className={cx(
                        "admin-badge",
                        user.status === "Active" ? "admin-badge--green" : "admin-badge--muted"
                      )}
                    >
                      {user.status}
                    </span>
                    <small>{user.enrolledCourseIds.length} course(s)</small>
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-toggle-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedUserId(user.id);
                  }}
                >
                  Manage
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>

      {selectedUser && (
        <div className="admin-panel admin-user-inspector">
          <div className="admin-inspector__head">
            <div>
              <h2>{selectedUser.name}</h2>
              <p className="admin-muted">
                {selectedUser.email}
                {selectedUser.phone ? ` — ${selectedUser.phone}` : ""} — Total spent:{" "}
                <strong>{formatNgn(selectedUser.totalSpentNgn)}</strong>
              </p>
            </div>
            <div className="admin-row-actions">
              <select
                value={selectedUser.role}
                onChange={(e) =>
                  changeRole(selectedUser.id, e.target.value as StudentUser["role"])
                }
                aria-label="User role"
                className="admin-inline-select"
              >
                <option value="Student">Student</option>
                <option value="Team Lead">Team Lead</option>
                <option value="Admin">Admin</option>
              </select>
              <button
                type="button"
                className="admin-toggle-btn"
                onClick={() => toggleStatus(selectedUser.id)}
              >
                {selectedUser.status === "Active" ? "Suspend user" : "Reactivate user"}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => deleteStudent(selectedUser.id)}
                aria-label={`Delete ${selectedUser.name}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="admin-enrollments-box">
            <h3>Course enrollments (click to grant or revoke access)</h3>
            <div className="admin-enrollment-pills">
              {courses.map((course) => {
                const enrolled = selectedUser.enrolledCourseIds.includes(course.id);
                return (
                  <button
                    key={course.id}
                    type="button"
                    className={cx("enrollment-chip", enrolled && "is-enrolled")}
                    onClick={() => toggleEnrollment(selectedUser.id, course.id)}
                  >
                    {enrolled ? <Check size={15} /> : <Plus size={15} />}
                    <span>{course.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminMediaManager({
  items,
  setItems,
}: {
  items: LocalMedia[];
  setItems: (next: LocalMedia[]) => void;
}) {
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState("YouTube");

  const addItem = (event: FormEvent) => {
    event.preventDefault();
    if (!safePublicUrl(url)) {
      setFormError("Use a complete public http:// or https:// URL.");
      return;
    }
    const updated = [
      ...items,
      {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
        title: title.trim(),
        url: url.trim(),
        kind,
      },
    ];
    setItems(updated);
    localStorage.setItem("dambam-media", JSON.stringify(updated));
    setTitle("");
    setUrl("");
    setFormError("");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const removeItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem("dambam-media", JSON.stringify(updated));
  };

  return (
    <div className="manager-grid">
      <form className="manager-form" onSubmit={addItem}>
        <div className="dashboard-section-title">
          <h2>Add media</h2>
          <span>Media &amp; Work</span>
        </div>
        <label>
          Title
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="AI campaign film"
          />
        </label>
        <label>
          Media type
          <select value={kind} onChange={(event) => setKind(event.target.value)}>
            <option>YouTube</option>
            <option>Instagram</option>
            <option>Vimeo</option>
            <option>PDF</option>
            <option>Image</option>
          </select>
        </label>
        <label>
          Public URL
          <input
            required
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://…"
          />
        </label>
        <button className="pill-button pill-button--pink" type="submit">
          Save media <Plus size={17} />
        </button>
        {formError && <p className="error-note">{formError}</p>}
        {saved && (
          <p className="success-note">
            <Check size={16} /> Saved to Media &amp; Work
          </p>
        )}
      </form>
      <div className="manager-list">
        <div className="dashboard-section-title">
          <h2>Library</h2>
          <span>{items.length} added</span>
        </div>
        {items.length ? (
          items.map((item) => (
            <article className="admin-discount-row" key={item.id}>
              <span className="admin-badge admin-badge--violet">{item.kind}</span>
              <div>
                <strong>{item.title}</strong>
                <a className="admin-url" href={item.url} target="_blank" rel="noreferrer">
                  {item.url}
                </a>
              </div>
              <button
                className="icon-button"
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.title}`}
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <Image />
            <h3>No custom media yet</h3>
            <p>Add a YouTube, Instagram, PDF, or image URL to publish it.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function BriefManager({ briefs }: { briefs: LocalServiceBrief[] }) {
  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <h2>Service briefs</h2>
        <span>{briefs.length} received</span>
      </div>
      {briefs.length ? (
        <div className="brief-manager__list">
          {[...briefs].reverse().map((brief) => (
            <article className="brief-card" key={brief.id}>
              <div className="brief-card__top">
                <span className="admin-badge admin-badge--pink">{brief.service}</span>
                <time dateTime={brief.createdAt}>
                  {new Date(brief.createdAt).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </div>
              <h3>{brief.brandName || brief.contactName}</h3>
              <p>{brief.goals || "Client project enquiry."}</p>
              <dl>
                <div>
                  <dt>Contact</dt>
                  <dd>{brief.contactName}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{brief.email}</dd>
                </div>
                <div>
                  <dt>WhatsApp</dt>
                  <dd>{brief.phone || "—"}</dd>
                </div>
                <div>
                  <dt>Budget</dt>
                  <dd>{brief.budget || "Not supplied"}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <MessageCircle />
          <h3>No service briefs yet</h3>
          <p>Requests submitted through Contact us will appear here.</p>
        </div>
      )}
    </div>
  );
}

function DownloadManager() {
  const [items, setItems] = useState<LocalDownload[]>(readLocalDownloads);
  const [title, setTitle] = useState("");
  const [service, setService] = useState("Media production");
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!safePublicUrl(url)) {
      setMessage("Use a complete public http:// or https:// PDF URL.");
      return;
    }
    const updated = [
      ...items,
      {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
        title: title.trim(),
        service,
        url: url.trim(),
      },
    ];
    setItems(updated);
    localStorage.setItem("dambam-downloads", JSON.stringify(updated));
    setTitle("");
    setUrl("");
    setMessage("Saved — now visible on Brand & Marketing.");
  };

  const remove = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem("dambam-downloads", JSON.stringify(updated));
  };

  return (
    <div className="manager-grid">
      <form className="manager-form" onSubmit={save}>
        <div className="dashboard-section-title">
          <h2>Add rate card</h2>
          <span>Public PDF</span>
        </div>
        <label>
          Title
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="2026 Media production rate card"
          />
        </label>
        <label>
          Service
          <select value={service} onChange={(event) => setService(event.target.value)}>
            <option>Media production</option>
            <option>Brand &amp; marketing</option>
            <option>Consultation</option>
            <option>AI &amp; automation</option>
            <option>Dambam Next</option>
          </select>
        </label>
        <label>
          Public PDF URL
          <input
            required
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://…/rate-card.pdf"
          />
        </label>
        <button className="pill-button pill-button--pink" type="submit">
          Publish guide <Upload size={17} />
        </button>
        {message && (
          <p className={message.startsWith("Saved") ? "success-note" : "error-note"}>{message}</p>
        )}
      </form>
      <div className="manager-list">
        <div className="dashboard-section-title">
          <h2>Rate cards</h2>
          <span>{items.length} published</span>
        </div>
        {items.length ? (
          items.map((item) => (
            <article className="admin-discount-row" key={item.id}>
              <span className="admin-badge admin-badge--pink">PDF</span>
              <div>
                <strong>{item.title}</strong>
                <a className="admin-url" href={item.url} target="_blank" rel="noreferrer">
                  {item.service} — {item.url}
                </a>
              </div>
              <button
                className="icon-button"
                onClick={() => remove(item.id)}
                aria-label={`Remove ${item.title}`}
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <Download />
            <h3>No rate cards yet</h3>
            <p>Add a hosted PDF link to display it on the Brand page.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <PageAuraHero
      theme="home"
      title="Page not found."
      subtitle="That link does not exist. Head back to Dambam Studios to explore our work and courses."
      actions={
        <Link className="pill-button pill-button--dark" to="/">
          Back home <ArrowRight size={17} />
        </Link>
      }
    />
  );
}

/* =========================================================================
   DIALOGS, CART WITH PROMO CODES & FOOTER
   ========================================================================= */

function OverlayShell({
  children,
  onClose,
  label,
  wide = false,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
  wide?: boolean;
}) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusableSelector =
      "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
    const preferredFocus = dialog?.querySelector<HTMLElement>(
      "[autofocus], input:not([disabled]), select:not([disabled]), textarea:not([disabled])"
    );
    (preferredFocus ?? dialog)?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === dialog)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        ref={dialogRef}
        tabIndex={-1}
        className={cx("dialog", wide && "dialog--wide")}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <button className="dialog-close" onClick={onClose} aria-label="Close dialog">
          <X size={20} />
        </button>
        {children}
      </section>
    </div>
  );
}

function EnquiryDialog({ onClose }: { onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };
  return (
    <OverlayShell onClose={onClose} label="Start a project enquiry">
      <div className="dialog-heading">
        <h2>Start a project</h2>
        <p>Tell us what you are building and your timeline.</p>
      </div>
      {sent ? (
        <div className="success-state">
          <span>
            <Check />
          </span>
          <h3>Enquiry received.</h3>
          <p>Our team will review your brief and follow up.</p>
          <button className="pill-button pill-button--dark" onClick={onClose}>
            Done
          </button>
        </div>
      ) : (
        <form className="enquiry-form" onSubmit={submit}>
          <label>
            Name
            <input required autoFocus autoComplete="name" />
          </label>
          <label>
            Email or WhatsApp
            <input required type="text" autoComplete="email" />
          </label>
          <label>
            Service
            <select required defaultValue="">
              <option value="" disabled>
                Choose a service
              </option>
              <option>Media production</option>
              <option>Brand strategy or identity</option>
              <option>Course or team training</option>
              <option>AI or automation</option>
              <option>Dambam Next digital product</option>
            </select>
          </label>
          <label>
            Project notes
            <textarea rows={3} placeholder="Goals, scope, and timeline…" />
          </label>
          <button className="pill-button pill-button--pink" type="submit">
            Send enquiry <ArrowRight size={18} />
          </button>
        </form>
      )}
    </OverlayShell>
  );
}

function LoginDialog({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (session: LearnSession) => void;
}) {
  const [name, setName] = useState("Dambam Student");
  const [email, setEmail] = useState("student@dambam.demo");
  const [password, setPassword] = useState("dambamdemo");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSuccess({ name: name.trim(), email: email.trim() });
  };
  return (
    <OverlayShell onClose={onClose} label="Student sign in">
      <div className="dialog-heading">
        <h2>Student sign in</h2>
        <p>Access your enrolled courses and reservations.</p>
      </div>
      <form className="enquiry-form" onSubmit={submit}>
        <label>
          Name
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
          />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
        </label>
        <button className="pill-button pill-button--dark" type="submit">
          Continue <ArrowRight size={18} />
        </button>
      </form>
    </OverlayShell>
  );
}

function AssistantDialog({ onClose }: { onClose: () => void }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(
    "Choose a question below or ask what Dambam Studios can help you build."
  );
  const reply = (prompt: string) => {
    setQuestion(prompt);
    const normalized = prompt.toLowerCase().trim();
    const exact = faqs.find(([q]) => q.toLowerCase() === normalized);
    const ignored = new Set([
      "what",
      "which",
      "about",
      "dambam",
      "studios",
      "could",
      "would",
      "there",
      "their",
    ]);
    const terms =
      normalized.match(/[a-z]+/g)?.filter((word) => word.length > 3 && !ignored.has(word)) ?? [];
    const ranked = faqs
      .map((faq) => ({
        faq,
        score: terms.filter((word) => faq[0].toLowerCase().includes(word)).length,
      }))
      .sort((a, b) => b.score - a.score);
    const found = exact ?? (ranked[0]?.score ? ranked[0].faq : undefined);
    setAnswer(found?.[1] || "Use Contact us so our team can reply with the right scope.");
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (question.trim()) reply(question);
  };
  return (
    <OverlayShell onClose={onClose} label="Dambam AI assistant">
      <div className="dialog-heading">
        <h2>Ask Dambam</h2>
        <p>{answer}</p>
      </div>
      <div className="suggestion-list">
        {faqs.slice(0, 3).map(([faq]) => (
          <button key={faq} onClick={() => reply(faq)}>
            {faq}
            <ArrowRight size={15} />
          </button>
        ))}
      </div>
      <form className="cart-promo-form" onSubmit={submit}>
        <label htmlFor="assistant-question" className="sr-only">
          Your question
        </label>
        <input
          id="assistant-question"
          autoFocus
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about services, courses, or Dambam Next…"
        />
        <button type="submit" aria-label="Send question">
          Send
        </button>
      </form>
    </OverlayShell>
  );
}

function CartDialog({
  cart,
  discounts,
  learner,
  onRemove,
  onClose,
  onLogin,
  onComplete,
}: {
  cart: Course[];
  discounts: DiscountCode[];
  learner: LearnSession | null;
  onRemove: (id: string) => void;
  onClose: () => void;
  onLogin: () => void;
  onComplete: (promoCode: string) => void;
}) {
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");

  const subtotal = cart.reduce((sum, course) => sum + effectiveCoursePrice(course), 0);
  const evalResult = evaluateDiscount(appliedCode, cart, discounts);
  const discountAmount = evalResult.valid ? evalResult.amountNgn : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const applyPromo = (e: FormEvent) => {
    e.preventDefault();
    setAppliedCode(promoInput.trim().toUpperCase());
  };

  return (
    <OverlayShell onClose={onClose} label="Course cart">
      <div className="dialog-heading">
        <h2>Your cart</h2>
        <p>
          {cart.length
            ? `${cart.length} ${cart.length === 1 ? "course" : "courses"} selected`
            : "Your cart is empty."}
        </p>
      </div>
      {cart.length ? (
        <>
          <div className="cart-list">
            {cart.map((course) => (
              <article key={course.id}>
                <img src={course.image} alt="" />
                <div>
                  <small>{course.status}</small>
                  <h3>{course.title}</h3>
                  <strong>{formatNgn(effectiveCoursePrice(course))}</strong>
                </div>
                <button
                  className="icon-button"
                  onClick={() => onRemove(course.id)}
                  aria-label={`Remove ${course.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
          </div>

          <form className="cart-promo-form" onSubmit={applyPromo}>
            <input
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              placeholder="Promo code (e.g. DAMBAM20)"
              aria-label="Promo code"
            />
            <button type="submit">Apply</button>
          </form>
          {appliedCode && (
            <p className={evalResult.valid ? "success-note" : "error-note"}>
              {evalResult.message}
            </p>
          )}

          <div className="cart-summary-lines">
            <div>
              <span>Subtotal</span>
              <span>{formatNgn(subtotal)}</span>
            </div>
            {evalResult.valid && (
              <div className="cart-discount-line">
                <span>Discount ({evalResult.discount?.code})</span>
                <span>−{formatNgn(discountAmount)}</span>
              </div>
            )}
            <div className="cart-total">
              <span>Total</span>
              <strong>{formatNgn(finalTotal)}</strong>
            </div>
          </div>

          {learner ? (
            <button
              className="pill-button pill-button--pink cart-primary"
              onClick={() => onComplete(appliedCode)}
            >
              Complete enrollment <ArrowRight size={18} />
            </button>
          ) : (
            <button
              className="pill-button pill-button--dark cart-primary"
              onClick={onLogin}
            >
              Sign in to enroll <ArrowRight size={18} />
            </button>
          )}
        </>
      ) : (
        <div className="empty-state">
          <ShoppingBag size={30} />
          <h3>Nothing in your cart</h3>
          <Link className="pill-button pill-button--dark" to="/learn" onClick={onClose}>
            Browse courses
          </Link>
        </div>
      )}
    </OverlayShell>
  );
}

function MediaDialog({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const embedUrl = item.url ? mediaEmbedUrl(item.url, item.type) : null;
  return (
    <OverlayShell onClose={onClose} label={item.title} wide>
      {item.url && item.type === "Image" ? (
        <img className="managed-media-image" src={item.url} alt={item.title} />
      ) : embedUrl ? (
        <div className="managed-media-frame">
          <iframe
            src={embedUrl}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : item.url ? (
        <a className="video-placeholder" href={item.url} target="_blank" rel="noreferrer">
          <ExternalLink size={44} />
          <span>Open {item.type}</span>
        </a>
      ) : (
        <div className="video-placeholder">
          {item.image && <img src={item.image} alt={item.title} />}
          <div className="video-placeholder__badge">
            <CirclePlay size={44} />
            <span>Preview ready — attach YouTube or Vimeo link in Studio Admin</span>
          </div>
        </div>
      )}
      <div className="video-copy">
        <h2>{item.title}</h2>
        <span>
          {item.tag} / {item.type}
        </span>
      </div>
    </OverlayShell>
  );
}

function PdfViewer({ onClose }: { onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previousLock = document.body.dataset.locked;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.dataset.locked = "true";
    closeButtonRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previousLock) document.body.dataset.locked = previousLock;
      else delete document.body.dataset.locked;
      previousFocus?.focus();
    };
  }, [onClose]);
  return (
    <div
      className="pdf-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Dambam Next presentation"
    >
      <header>
        <div>
          <FileText size={18} />
          <span>Dambam Next — Company presentation</span>
        </div>
        <div>
          <a href="/portfolio/dambam-next-presentation.pdf" download>
            <Download size={17} /> Download
          </a>
          <button ref={closeButtonRef} onClick={onClose} aria-label="Close presentation">
            <X size={18} />
          </button>
        </div>
      </header>
      <iframe
        title="Dambam Next presentation"
        src="/portfolio/dambam-next-presentation.pdf#view=FitH"
      />
    </div>
  );
}

function SiteFooter({ onEnquire }: { onEnquire: () => void }) {
  return (
    <footer className="soul-footer">
      <div className="section-shell">
        <div className="soul-footer__cta">
          <h2>
            Let’s build your next
            <br />
            story together.
          </h2>
          <p>Turn ambitious ideas into media, brands, and digital products people remember.</p>
          <button className="soul-footer__pill" onClick={onEnquire}>
            Reach out now <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="soul-footer__columns">
          <div className="soul-footer__brand">
            <BrandLockup inverse />
            <small>Dambam Studios © {new Date().getFullYear()}</small>
          </div>

          <nav className="soul-footer__nav" aria-label="Pages">
            <Link to="/">Home</Link>
            <Link to="/portfolio">Work</Link>
            <Link to="/learn">Learn</Link>
            <Link to="/account">Student Hub</Link>
          </nav>

          <nav className="soul-footer__nav" aria-label="Divisions">
            <Link to="/media">Dambam Media</Link>
            <Link to="/brand">Brand &amp; Marketing</Link>
            <Link to="/ai">Dambam AI</Link>
            <Link to="/next">Dambam Next</Link>
            <Link to="/admin/login">Studio Admin</Link>
          </nav>

          <div className="soul-footer__meta">
            <p>
              <strong>Dambam Studios</strong>
              <br />
              Creative media, brand strategy, creator education, and digital systems.
              <br />
              Hausa-rooted, globally fluent.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* =========================================================================
   HELPERS
   ========================================================================= */

function safePublicUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function readLocalMedia(): LocalMedia[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-media") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.title === "string" &&
          typeof item.url === "string" &&
          typeof item.kind === "string" &&
          safePublicUrl(item.url)
      )
      .map((item, index) => ({
        id: typeof item.id === "string" ? item.id : `legacy-${index}-${item.url}`,
        title: item.title,
        url: item.url,
        kind: item.kind,
      }));
  } catch {
    return [];
  }
}

function readLocalDownloads(): LocalDownload[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-downloads") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.title === "string" &&
          typeof item.service === "string" &&
          typeof item.url === "string" &&
          safePublicUrl(item.url)
      )
      .map((item, index) => ({
        id: typeof item.id === "string" ? item.id : `legacy-download-${index}-${item.url}`,
        title: item.title,
        service: item.service,
        url: item.url,
      }));
  } catch {
    return [];
  }
}

function readLocalServiceBriefs(): LocalServiceBrief[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-service-briefs") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.service === "string" &&
          typeof item.contactName === "string" &&
          typeof item.email === "string"
      )
      .map((item, index) => ({
        id: typeof item.id === "string" ? item.id : `legacy-brief-${index}`,
        createdAt:
          typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
        service: item.service,
        status: typeof item.status === "string" ? item.status : "new",
        contactName: item.contactName,
        email: item.email,
        phone: typeof item.phone === "string" ? item.phone : "",
        brandName: typeof item.brandName === "string" ? item.brandName : undefined,
        budget: typeof item.budget === "string" ? item.budget : undefined,
        goals: typeof item.goals === "string" ? item.goals : undefined,
      }));
  } catch {
    return [];
  }
}

function readCartIds(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-learn-cart-ids") || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function readLearnSession(): LearnSession | null {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-learn-session") || "null");
    return parsed && typeof parsed.name === "string" && typeof parsed.email === "string"
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function youtubeId(value?: string) {
  if (!value || !safePublicUrl(value)) return null;
  const url = new URL(value);
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] ?? null;
  if (host.endsWith("youtube.com")) {
    if (url.searchParams.get("v")) return url.searchParams.get("v");
    const parts = url.pathname.split("/").filter(Boolean);
    if (["embed", "shorts", "live"].includes(parts[0])) return parts[1] ?? null;
  }
  return null;
}

function youtubePoster(value?: string) {
  const id = youtubeId(value);
  return id ? `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg` : null;
}

function mediaEmbedUrl(value: string, kind: string) {
  if (!safePublicUrl(value)) return null;
  const url = new URL(value);
  const youtube = youtubeId(value);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtube)}`;
  if (kind === "Vimeo" || url.hostname.includes("vimeo.com")) {
    const id = url.pathname
      .split("/")
      .filter(Boolean)
      .find((part) => /^\d+$/.test(part));
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }
  if (kind === "Instagram" || url.hostname.includes("instagram.com")) {
    const match = url.pathname.match(/^\/(p|reel|tv)\/([^/]+)/);
    return match
      ? `https://www.instagram.com/${match[1]}/${encodeURIComponent(match[2])}/embed`
      : null;
  }
  if (kind === "PDF") return value;
  return null;
}

export default App;
