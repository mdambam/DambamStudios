import { FormEvent, ReactNode, type CSSProperties, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  CirclePlay,
  Download,
  ExternalLink,
  FileText,
  Film,
  GraduationCap,
  Image,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  MessageCircle,
  PackageCheck,
  Plus,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  Users,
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
import { brandServices, courses, faqs, mediaItems, pillars, primaryPillars, type Course, type MediaItem, type Pillar } from "./data";

type Overlay = "enquiry" | "login" | "assistant" | "cart" | "video" | null;
type LocalMedia = { id: string; title: string; url: string; kind: string };
type LocalDownload = { id: string; title: string; service: string; url: string };
type LocalServiceBrief = { id: string; createdAt: string; service: string; status: string; contactName: string; email: string; phone: string; brandName?: string; budget?: string; goals?: string };
type LearnSession = { name: string; email: string };

const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

function App() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [cart, setCart] = useState<Course[]>(readCart);
  const [learner, setLearner] = useState<LearnSession | null>(readLearnSession);
  const [loginIntent, setLoginIntent] = useState<"account" | "cart">("account");
  const [adminAuthenticated, setAdminAuthenticated] = useState(() => localStorage.getItem("dambam-admin-session") === "active");
  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(mediaItems[0]);
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith("/admin");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOverlay(null);
    const titles: Record<string, string> = {
      "/": "Dambam Studios — Make it mean something.",
      "/media": "Media — Dambam Studios",
      "/brand": "Brand & Marketing — Dambam Studios",
      "/learn": "Learn — Dambam Studios",
      "/ai": "AI — Dambam Studios",
      "/next": "Dambam Next — Built for innovation & scale",
      "/portfolio": "Portfolio — Dambam Studios",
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
    localStorage.setItem("dambam-learn-cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (course: Course) => {
    if (course.status === "Coming soon") return;
    setCart((current) => current.some((item) => item.id === course.id) ? current : [...current, course]);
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
    if (loginIntent === "cart") setOverlay("cart");
    else {
      setOverlay(null);
      navigate("/account");
    }
  };

  const completeDemoOrder = () => {
    if (!learner) {
      openLogin("cart");
      return;
    }
    const owned = new Set(readOwnedCourseIds());
    cart.forEach((course) => owned.add(course.id));
    localStorage.setItem("dambam-owned-courses", JSON.stringify([...owned]));
    setCart([]);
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
      {!isAdmin && <SiteHeader onEnquire={() => setBriefOpen(true)} onLogin={() => openLogin("account")} onCart={() => setOverlay("cart")} cartCount={cart.length} learner={learner} />}
      <main id="main-content">
        <Routes>
          <Route path="/" element={<HomePage onEnquire={() => setBriefOpen(true)} />} />
          <Route path="/media" element={<MediaPage onOpen={openMedia} onEnquire={() => setBriefOpen(true)} />} />
          <Route path="/brand" element={<BrandPage onEnquire={() => setBriefOpen(true)} />} />
          <Route path="/learn" element={<LearnPage onAddToCart={addToCart} onCart={() => setOverlay("cart")} cartCount={cart.length} onLogin={() => openLogin("account")} learner={learner} />} />
          <Route path="/ai" element={<AiPage onEnquire={() => setBriefOpen(true)} />} />
          <Route path="/next" element={<NextPage onEnquire={() => setBriefOpen(true)} />} />
          <Route path="/portfolio" element={<PortfolioPage onOpen={openMedia} />} />
          <Route path="/account" element={<StudentHub learner={learner} onLogin={() => openLogin("account")} onSignOut={() => { localStorage.removeItem("dambam-learn-session"); setLearner(null); navigate("/learn"); }} />} />
          <Route path="/admin/login" element={adminAuthenticated ? <Navigate to="/admin" replace /> : <AdminLogin onSuccess={() => { localStorage.setItem("dambam-admin-session", "active"); setAdminAuthenticated(true); navigate("/admin"); }} />} />
          <Route path="/admin" element={adminAuthenticated ? <AdminDashboard onSignOut={() => { localStorage.removeItem("dambam-admin-session"); setAdminAuthenticated(false); navigate("/admin/login"); }} /> : <Navigate to="/admin/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <SiteFooter onEnquire={() => setBriefOpen(true)} />}
      {overlay === "enquiry" && <EnquiryDialog onClose={() => setOverlay(null)} />}
      {overlay === "login" && <LoginDialog onClose={() => setOverlay(null)} onSuccess={finishLogin} />}
      {overlay === "assistant" && <AssistantDialog onClose={() => setOverlay(null)} />}
      {overlay === "cart" && <CartDialog cart={cart} learner={learner} onRemove={(id) => setCart((current) => current.filter((course) => course.id !== id))} onClose={() => setOverlay(null)} onLogin={() => openLogin("cart")} onComplete={completeDemoOrder} />}
      {overlay === "video" && <MediaDialog item={selectedMedia} onClose={() => setOverlay(null)} />}
      {briefOpen && <ServiceBriefDialog onClose={() => setBriefOpen(false)} />}
    </>
  );
}

function SkipLink() {
  return <a className="skip-link" href="#main-content">Skip to content</a>;
}

function BrandLockup({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className={cx("brand-lockup", inverse && "brand-lockup--inverse")} aria-label="Dambam Studios home">
      <span className="brand-glyph">D/B</span>
      <span className="brand-name">Dambam<br />Studios</span>
    </Link>
  );
}

function SiteHeader({ onEnquire, onLogin, onCart, cartCount, learner }: { onEnquire: () => void; onLogin: () => void; onCart: () => void; cartCount: number; learner: LearnSession | null }) {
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
        <NavLink to="/media">Media</NavLink>
        <NavLink to="/brand">Brand &amp; Marketing</NavLink>
        <NavLink to="/learn">Learn</NavLink>
        <NavLink to="/portfolio">Work</NavLink>
      </nav>
      <div className="header-actions">
        <button className="text-button login-button" onClick={onLogin}><UserRound size={17} /> {learner ? "My Learn" : "Sign in"}</button>
        <button className="header-cart" onClick={onCart} aria-label={`Open course cart, ${cartCount} ${cartCount === 1 ? "course" : "courses"}`}><ShoppingBag size={18} /><span aria-live="polite">{cartCount}</span></button>
        <button className="pill-button pill-button--dark" onClick={onEnquire}>Start a project <ArrowRight size={17} /></button>
        <button className="menu-button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <div id="mobile-menu" className={cx("mobile-menu", open && "is-open")}>
        {primaryPillars.map((pillar) => <Link key={pillar.key} to={pillar.href}><span>{pillar.index}</span>{pillar.key === "brand" ? "brand & marketing" : pillar.key}</Link>)}
        <Link to="/portfolio"><span>04</span>Work</Link>
        <div className="mobile-menu-actions">
          <button onClick={() => { setOpen(false); onLogin(); }}>{learner ? "My Learn" : "Sign in"}</button>
          <button onClick={() => { setOpen(false); onCart(); }}>Course cart ({cartCount})</button>
          <button onClick={() => { setOpen(false); onEnquire(); }}>Start a project</button>
        </div>
      </div>
    </header>
  );
}

function HomePage({ onEnquire }: { onEnquire: () => void }) {
  return (
    <>
      <section className="home-hero section-shell">
        <div className="hero-copy">
          <p className="eyebrow reveal-item">Hausa-rooted / digitally fluent</p>
          <h1 className="display-title">
            <span className="reveal-item">Make it.</span>
            <span className="reveal-item display-title--outline">Mean something.</span>
          </h1>
          <div className="hero-copy__bottom reveal-item">
            <p>Media, brand direction and practical learning — made with clarity.</p>
            <div className="button-row">
              <button className="pill-button pill-button--pink" onClick={onEnquire}>Start something <ArrowRight size={18} /></button>
              <Link className="circle-link" to="/portfolio" aria-label="See our work"><ArrowDown size={20} /></Link>
            </div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-art__card hero-art__card--back"><span>HAUSA</span></div>
          <div className="hero-art__card hero-art__card--middle"><span>ENGLISH</span></div>
          <div className="hero-art__card hero-art__card--front">
            <img src="/assets/samples/media-production.jpg" alt="" />
          </div>
          <span className="orbit-label orbit-label--one">MEDIA</span>
          <span className="orbit-label orbit-label--two">BRAND</span>
          <span className="orbit-label orbit-label--three">LEARN</span>
          <span className="orbit-label orbit-label--four">HAUSA</span>
        </div>
      </section>
      <StackedPillars />
      <SelectedWork />
      <CoursePreview />
      <StudioProofStrip onEnquire={onEnquire} />
    </>
  );
}

function StudioPulse() {
  return (
    <section className="studio-pulse section-shell" aria-labelledby="pulse-title">
      <div className="studio-pulse__copy">
        <p className="eyebrow">A connected creative studio</p>
        <h2 id="pulse-title">Think.<br />Make. Move.</h2>
        <p>Clear thinking travels from brand direction to the camera, the feed and the classroom without losing the original idea.</p>
      </div>
      <dl className="studio-pulse__facts">
        <div><dt>03</dt><dd><strong>Connected practices</strong><span>Media · Brand · Learn</span></dd></div>
        <div><dt>01</dt><dd><strong>Clear direction</strong><span>From first question to final delivery</span></dd></div>
        <div><dt>HA ↔ EN</dt><dd><strong>Rooted, not restricted</strong><span>Northern Nigeria → everywhere</span></dd></div>
      </dl>
    </section>
  );
}

function BrandStoryGrid({ onEnquire }: { onEnquire: () => void }) {
  return (
    <section className="brand-story-section section-shell" aria-labelledby="brand-stories-title">
      <div className="section-heading section-heading--row">
        <div><p className="eyebrow">What we do</p><h2 id="brand-stories-title">Three ways to move the brand.</h2></div>
      </div>
      <div className="brand-story-grid">
        {brandServices.map((service, index) => (
          <article className={cx("brand-story-card", index === 0 && "brand-story-card--wide")} key={service.title}>
            <img src={service.image} alt={service.imageAlt} width="1600" height="900" loading="lazy" decoding="async" />
            <span className="brand-story-card__shade" aria-hidden="true" />
            <div className="brand-story-card__content">
              <p>{service.kicker}</p>
              <h3>{service.title}</h3>
              <button type="button" onClick={onEnquire}>Request this service <ArrowRight size={17} /></button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function PartnerSection({ onEnquire }: { onEnquire?: () => void }) {
  return (
    <section className="partner-section section-shell" aria-labelledby="partner-title">
      <div className="partner-section__heading">
        <p className="eyebrow">A growing client wall</p>
        <h2 id="partner-title">Brands we have helped move forward.</h2>
        <p>We only show relationships we can stand behind. More approved case studies can be added through the studio archive.</p>
      </div>
      <div className="partner-grid">
        <article className="partner-card partner-card--footprint"><span aria-hidden="true">FP</span><div><strong>Footprint</strong><small>Brand worked with</small></div></article>
        <article className="partner-card partner-card--invite"><p>Your brand could be the next story we shape with clarity.</p>{onEnquire ? <button type="button" onClick={onEnquire}>Start a brief <ArrowRight size={17} /></button> : <Link to="/brand">Explore brand services <ArrowRight size={17} /></Link>}</article>
      </div>
    </section>
  );
}

function CoursePreview() {
  return (
    <section className="course-preview section-shell" aria-labelledby="course-preview-title">
      <div className="section-heading section-heading--row">
        <div><p className="eyebrow">Dambam Learn</p><h2 id="course-preview-title">Learn by making something real.</h2></div>
        <Link className="inline-link" to="/learn">Explore all courses <ArrowRight size={18} /></Link>
      </div>
      <div className="course-preview__rail">
        {courses.map((course, index) => (
          <Link className="course-preview-card" to="/learn" key={course.title}>
            <div className="course-preview-card__image"><img src={course.image} alt={course.imageAlt} width="1600" height="1000" loading="lazy" decoding="async" style={{ objectPosition: course.objectPosition }} /><span>0{index + 1}</span></div>
            <div><small>{course.category}</small><h3>{course.title}</h3><p>{course.status} · {course.lessons} lessons</p></div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function OwnedBrandFeature() {
  return (
    <section className="owned-brand-feature section-shell" aria-labelledby="owned-brand-title">
      <div className="owned-brand-feature__copy">
        <p className="eyebrow eyebrow--light">A Dambam Studios company</p>
        <h2 id="owned-brand-title">Dambam <span>Next</span></h2>
        <p>Our digital company for software, websites, plugins, AI assistants and business automations.</p>
        <Link className="pill-button pill-button--light" to="/next">Meet the other brand <ArrowRight size={18} /></Link>
      </div>
      <Link className="owned-brand-feature__visual" to="/next" aria-label="Explore Dambam Next">
        <img src="/portfolio/dambam-next-cover.png" alt="Dambam Next company presentation cover" width="900" height="1200" loading="lazy" decoding="async" />
        <span>Owned by Dambam Studios <ArrowRight size={18} /></span>
      </Link>
    </section>
  );
}

function StudioProofStrip({ onEnquire }: { onEnquire: () => void }) {
  return (
    <section className="studio-proof-strip section-shell" aria-label="Studio proof and owned brands">
      <article>
        <span>Selected client</span>
        <strong>Footprint</strong>
        <button type="button" onClick={onEnquire}>Work with us <ArrowRight size={16} /></button>
      </article>
      <Link to="/next">
        <span>Our technology company</span>
        <strong>Dambam Next</strong>
        <small>Software · websites · automation <ArrowRight size={16} /></small>
      </Link>
    </section>
  );
}

function StackedPillars() {
  return (
    <section className="pillars-section section-shell" aria-labelledby="pillars-title">
      <div className="section-heading">
        <p className="eyebrow">One studio / Three ways in</p>
        <h2 id="pillars-title">Start where you need us.</h2>
      </div>
      <div className="pillar-stack">
        {primaryPillars.map((pillar, index) => (
          <Link
            to={pillar.href}
            key={pillar.key}
            className={`pillar-card pillar-card--${pillar.key}`}
            style={{ "--stack-index": index } as CSSProperties}
          >
            <img
              className="pillar-card__image"
              src={pillar.image}
              alt={pillar.imageAlt}
              width="1600"
              height="900"
              loading="lazy"
              decoding="async"
              style={{ objectPosition: pillar.objectPosition }}
            />
            <span className="pillar-card__scrim" aria-hidden="true" />
            <div className="pillar-card__content">
              <div className="pillar-card__top"><span>{pillar.eyebrow}</span><span>{pillar.index}</span></div>
              <div className="pillar-card__main">
                <h3>{pillar.title}</h3>
                <p>{pillar.cardDescription}</p>
              </div>
              <div className="pillar-card__bottom">
                <span className="pillar-card__cta">{pillar.cta}<ArrowRight size={15} /></span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function SelectedWork() {
  return (
    <section className="work-section section-shell" aria-labelledby="work-title">
      <div className="section-heading section-heading--row">
        <div><p className="eyebrow">Selected work</p><h2 id="work-title">Made with direction.</h2></div>
        <Link className="inline-link" to="/portfolio">View portfolio <ArrowRight size={18} /></Link>
      </div>
      <div className="work-grid">
        <Link to="/portfolio" className="work-card work-card--large">
          <img src="/assets/samples/social-marketing.jpg" alt="African creative team reviewing a social campaign" width="1600" height="900" loading="lazy" decoding="async" />
          <div><span>Client work / Brand direction</span><h3>Footprint</h3></div>
        </Link>
        <Link to="/portfolio" className="work-card work-card--identity">
          <img src="/assets/dambam-logo-dark.jpg" alt="Dambam Studios Hausa identity" loading="lazy" />
          <div><span>Identity / Culture</span><h3>Dambam Studios</h3></div>
        </Link>
        <Link to="/media" className="work-card work-card--film">
          <img src="/assets/samples/media-production.jpg" alt="African director working on a commercial production" width="1600" height="900" loading="lazy" decoding="async" />
          <div><span>Media / Production</span><h3>Stories in motion</h3></div>
        </Link>
      </div>
    </section>
  );
}

function DivisionHero({ pillar, onEnquire, children }: { pillar: Pillar; onEnquire?: () => void; children?: ReactNode }) {
  return (
    <section className={`division-hero division-hero--${pillar.key}`}>
      <div className="section-shell division-hero__inner">
        <Link to="/" className="back-link"><ArrowLeft size={17} /> Dambam Studios</Link>
        <p className="eyebrow">{pillar.eyebrow}</p>
        <h1>{pillar.title}</h1>
        <div className="division-hero__footer">
          <p>{pillar.description}</p>
          {onEnquire && <button className="pill-button pill-button--light" onClick={onEnquire}>Enquire now <ArrowRight size={18} /></button>}
        </div>
        {children}
      </div>
    </section>
  );
}

function MediaPage({ onOpen, onEnquire }: { onOpen: (item: MediaItem) => void; onEnquire: () => void }) {
  const pillar = pillars[0];
  const [filter, setFilter] = useState("All");
  const [uploadedItems] = useState<MediaItem[]>(() => readLocalMedia().map((item, index) => ({
    title: item.title,
    type: item.kind,
    tag: "Uploaded",
    tone: (["ink", "pink", "cream", "red"] as const)[index % 4],
    url: item.url,
    managed: true,
  })));
  const allItems = [...uploadedItems, ...mediaItems];
  const tags = ["All", "Production", "AI Media", "Digital", "Documentary", ...(uploadedItems.length ? ["Uploaded"] : [])];
  const visibleItems = filter === "All" ? allItems : allItems.filter((item) => item.tag === filter);
  return (
    <>
      <DivisionHero pillar={pillar} onEnquire={onEnquire}>
        <div className="media-reel"><CirclePlay size={32} /><span>Showreel</span></div>
      </DivisionHero>
      <section className="library-section section-shell">
        <div className="section-heading section-heading--row">
          <div><p className="eyebrow">Film library</p><h2>Made to be watched.</h2></div>
          <div className="filter-tabs" aria-label="Filter media">
            {tags.map((tag) => <button key={tag} className={filter === tag ? "is-active" : ""} onClick={() => setFilter(tag)}>{tag}</button>)}
          </div>
        </div>
        <div className="media-grid">
          {visibleItems.map((item, index) => {
            const poster = youtubePoster(item.url) ?? item.image;
            return (
              <button className={`media-tile media-tile--${item.tone}`} onClick={() => onOpen(item)} key={`${item.title}-${item.url ?? index}`}>
                <div className="media-tile__visual">{poster && <img src={poster} alt={`${item.title} sample`} loading="lazy" decoding="async" />}<span>{String(index + 1).padStart(2, "0")}</span><CirclePlay /></div>
                <div><span>{item.tag} / {item.type}</span><h3>{item.title}</h3></div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

function BrandLeadHero({ onEnquire }: { onEnquire: () => void }) {
  return (
    <section className="brand-lead-hero">
      <div className="brand-lead-hero__inner section-shell">
        <div className="brand-lead-hero__copy">
          <Link to="/" className="back-link"><ArrowLeft size={17} /> Dambam Studios</Link>
          <p className="eyebrow">Brand &amp; marketing</p>
          <h1>Make your brand clear.</h1>
          <p>Identity, PR and social campaigns that move in one direction.</p>
          <div className="brand-lead-hero__chips"><span>Visual identity</span><span>Brand PR</span><span>Social marketing</span></div>
          <span className="client-proof-chip">Worked with Footprint</span>
          <button className="pill-button pill-button--pink" onClick={onEnquire}>Request a custom rate <ArrowRight size={18} /></button>
        </div>
        <div className="brand-lead-hero__visual">
          <img src="/assets/samples/brand-strategy.jpg" alt="African brand strategist shaping a visual identity in a creative studio" width="1600" height="900" fetchPriority="high" />
          <span>Direction before decoration.</span>
        </div>
      </div>
    </section>
  );
}

function BrandPage({ onEnquire }: { onEnquire: () => void }) {
  return (
    <>
      <BrandLeadHero onEnquire={onEnquire} />
      <BrandStoryGrid onEnquire={onEnquire} />
      <RateCardSection onEnquire={onEnquire} />
    </>
  );
}

function RateCardSection({ onEnquire }: { onEnquire: () => void }) {
  const [downloads] = useState<LocalDownload[]>(readLocalDownloads);
  return <section className="rate-card-section section-shell"><div><p className="eyebrow">Rates &amp; custom briefs</p><h2>Tell us what you need.</h2><p>Answer a few focused questions and we will shape the right scope.</p><button className="pill-button pill-button--pink" onClick={onEnquire}>Start my brief <ArrowRight size={18} /></button></div><div className="rate-card-list">{downloads.length ? downloads.map((item) => <a href={item.url} target="_blank" rel="noreferrer" download key={item.id}><span><small>{item.service}</small><strong>{item.title}</strong></span><Download /></a>) : <div className="rate-card-empty"><FileText /><strong>Custom rate card</strong><p>Identity, PR, social or production — request only what fits.</p><button type="button" className="inline-link inline-link--light" onClick={onEnquire}>Open brief <ArrowRight size={17} /></button></div>}</div></section>;
}

function LearnPage({ onAddToCart, onLogin, onCart, cartCount, learner }: { onAddToCart: (course: Course) => void; onLogin: () => void; onCart: () => void; cartCount: number; learner: LearnSession | null }) {
  const [availableCourses] = useState<Course[]>(readAllCourses);
  return (
    <>
      <section className="learn-hero section-shell">
        <div>
          <p className="eyebrow">Dambam Learn</p>
          <h1>Learn it.<br />Make it.</h1>
          <p>Practical courses for creators and founders.</p>
        </div>
        <div className="learn-hero__actions">
          <button className="pill-button pill-button--dark" onClick={onLogin}><UserRound size={17} /> {learner ? "My Learn" : "Student login"}</button>
          <button className="pill-button pill-button--outline" onClick={onCart}><ShoppingBag size={17} /> Cart {cartCount > 0 && `(${cartCount})`}</button>
        </div>
      </section>
      <section className="courses-section section-shell">
        <div className="section-heading section-heading--row"><div><p className="eyebrow">Courses</p><h2>Choose what to learn next.</h2></div></div>
        <div className="course-grid">
          {availableCourses.map((course, index) => (
            <article className={`course-card course-card--${course.accent}`} key={course.id}>
              <div className="course-card__visual">
                <img src={course.image} alt={course.imageAlt} width="1600" height="1000" loading="lazy" decoding="async" style={{ objectPosition: course.objectPosition }} />
                <div className="course-card__top"><span>{course.status}</span><span>0{index + 1}</span></div>
              </div>
              <div className="course-card__body"><p>{course.category}</p><h3>{course.title}</h3><div className="course-meta"><span>{course.lessons} lessons</span><strong>{course.price}</strong></div><button disabled={course.status === "Coming soon"} onClick={() => onAddToCart(course)}>{course.status === "Open" ? "Add to cart" : course.status === "Pre-register" ? "Reserve a seat" : "Coming soon"}{course.status !== "Coming soon" && <ShoppingBag size={18} />}</button></div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function AiPage({ onEnquire }: { onEnquire: () => void }) {
  const pillar = pillars[3];
  const offers = [
    { icon: <Film />, title: "AI media", text: "Concept-led AI films, campaign visuals and experiments with a human creative director in the loop." },
    { icon: <Bot />, title: "AI assistants", text: "Customer support and internal assistants trained around your brand, offers and approved knowledge." },
    { icon: <Zap />, title: "Creative workflows", text: "Practical automations for research, content operations, enquiries, approvals and repeated team tasks." },
  ];
  return (
    <>
      <DivisionHero pillar={pillar} onEnquire={onEnquire}>
        <div className="ai-orbit" aria-hidden="true"><span>IDEA</span><span>HUMAN</span><span>SYSTEM</span><Bot /></div>
      </DivisionHero>
      <section className="ai-offers section-shell">
        {offers.map((offer, index) => <article key={offer.title}><span className="offer-icon">{offer.icon}</span><small>0{index + 1}</small><h2>{offer.title}</h2><p>{offer.text}</p><button onClick={onEnquire}>Discuss this <ArrowRight size={17} /></button></article>)}
      </section>
      <section className="principle-band section-shell"><p>AI should remove repetition, reveal possibilities and protect your attention.</p><strong>It should not make your brand sound like everybody else.</strong></section>
      <ClosingCta onEnquire={onEnquire} title="What should your business stop doing manually?" />
    </>
  );
}

function NextPage({ onEnquire }: { onEnquire: () => void }) {
  return (
    <>
      <section className="next-page-hero">
        <div className="section-shell">
          <Link to="/" className="back-link back-link--light"><ArrowLeft size={17} /> Dambam Studios</Link>
          <p className="eyebrow eyebrow--light">A Dambam Studios owned brand</p>
          <h1>DAMBAM<br /><span>NEXT</span></h1>
          <div className="next-page-hero__footer"><p>AI-driven solutions, connected digital infrastructure and scalable tools — combining creativity and precision so businesses can operate smarter and grow faster.</p><button className="pill-button pill-button--light" onClick={onEnquire}>Build with Dambam Next <ArrowRight size={18} /></button></div>
        </div>
      </section>
      <section className="next-services section-shell">
        {["AI-driven solutions", "Digital infrastructure", "Software & websites", "Plugins & integrations", "Intelligent automations"].map((item, index) => <div key={item}><span>0{index + 1}</span><h2>{item}</h2><ArrowRight /></div>)}
      </section>
      <section className="next-case section-shell"><div><img src="/portfolio/dambam-next-cover.png" alt="Dambam Next presentation cover" /></div><div><p className="eyebrow">Built for innovation & scale</p><h2>See where Dambam Next is going.</h2><p>The current company presentation is available in the portfolio library as the first featured document.</p><Link className="pill-button pill-button--dark" to="/portfolio">Open presentation <ArrowRight size={18} /></Link></div></section>
    </>
  );
}

function PortfolioPage({ onOpen }: { onOpen: (item: MediaItem) => void }) {
  const [openPdf, setOpenPdf] = useState(false);
  const [uploadedItems] = useState<LocalMedia[]>(readLocalMedia);
  return (
    <>
      <section className="portfolio-hero section-shell"><p className="eyebrow">Dambam archive / Work, thinking, direction</p><h1>Things we have<br />made mean more.</h1><p>A growing library for brand presentations, visual systems, films, photography and project stories.</p></section>
      <section className="portfolio-grid section-shell">
        <article className="portfolio-item portfolio-item--pdf">
          <button className="portfolio-cover" onClick={() => setOpenPdf(true)} aria-label="Open Dambam Next presentation"><img src="/portfolio/dambam-next-cover.png" alt="Dambam Next presentation cover" /><span><FileText /> PDF / Presentation</span></button>
          <div><p>Dambam Next</p><h2>Company presentation</h2><button className="inline-link" onClick={() => setOpenPdf(true)}>Read in browser <ArrowRight size={18} /></button></div>
        </article>
        <article className="portfolio-item"><div className="portfolio-cover portfolio-cover--identity"><img src="/assets/dambam-logo-dark.jpg" alt="Dambam Studios bilingual visual identity" /></div><div><p>Dambam Studios</p><h2>Bilingual identity system</h2><span className="muted-label">Brand system / Hausa + English</span></div></article>
        {uploadedItems.map((item, index) => {
          const poster = item.kind === "Image" ? item.url : youtubePoster(item.url);
          const mediaItem: MediaItem = { title: item.title, type: item.kind, tag: "Uploaded", tone: (["ink", "pink", "cream", "red"] as const)[index % 4], url: item.url, managed: true };
          return <article className="portfolio-item" key={item.id}><button className="portfolio-cover portfolio-cover--managed" onClick={() => onOpen(mediaItem)} aria-label={`Open ${item.title}`}>{poster ? <img src={poster} alt="" loading="lazy" /> : <div className="managed-cover-mark">{item.kind === "PDF" ? <FileText /> : <Film />}</div>}<span><CirclePlay /> {item.kind} / Uploaded</span></button><div><p>Studio Admin</p><h2>{item.title}</h2><button className="inline-link" onClick={() => onOpen(mediaItem)}>Open project <ArrowRight size={18} /></button></div></article>;
        })}
        <article className="portfolio-upload-prompt"><Upload size={28} /><h2>Your next case study lives here.</h2><p>Use Studio Admin to add images, PDFs, YouTube films and Instagram links to this library.</p><Link to="/admin" className="pill-button pill-button--outline">Open Studio Admin</Link></article>
      </section>
      {openPdf && <PdfViewer onClose={() => setOpenPdf(false)} />}
    </>
  );
}

function ProcessSection({ steps }: { steps: string[] }) {
  return (
    <section className="process-section section-shell"><p className="eyebrow">How we work</p><div className="process-grid">{steps.map((step, index) => <article key={step}><span>0{index + 1}</span><h3>{step}</h3></article>)}</div></section>
  );
}

function ClosingCta({ onEnquire, title = "Let’s give your next idea direction." }: { onEnquire: () => void; title?: string }) {
  return (
    <section className="closing-cta section-shell"><div><p className="eyebrow eyebrow--light">Ready when you are</p><h2>{title}</h2></div><button className="giant-arrow" onClick={onEnquire} aria-label="Start a project"><ArrowRight /></button></section>
  );
}

function StudentHub({ learner, onLogin, onSignOut }: { learner: LearnSession | null; onLogin: () => void; onSignOut: () => void }) {
  const ownedIds = readOwnedCourseIds();
  const ownedCourses = readAllCourses().filter((course) => ownedIds.includes(course.id));
  if (!learner) {
    return <section className="account-gate section-shell"><div><LockKeyhole /><p className="eyebrow">My Learn</p><h1>Sign in to continue.</h1><p>Your courses and saved progress live here.</p><button className="pill-button pill-button--dark" onClick={onLogin}>Student login <ArrowRight size={18} /></button></div></section>;
  }
  return (
    <section className="student-home section-shell">
      <header className="student-home__header"><div><p className="eyebrow">My Learn</p><h1>Hi, {learner.name}.</h1><p>{learner.email}</p></div><div><Link className="pill-button pill-button--outline" to="/learn">Browse courses</Link><button className="text-button" onClick={onSignOut}><LogOut size={17} /> Sign out</button></div></header>
      <div className="student-home__courses">
        <div className="dashboard-section-title"><h2>Your courses</h2><span>{ownedCourses.length}</span></div>
        {ownedCourses.length ? <div className="owned-course-grid">{ownedCourses.map((course) => <article className="owned-course-card" key={course.id}><img src={course.image} alt={course.imageAlt} /><div><small>{course.category}</small><h3>{course.title}</h3><p>{course.status === "Pre-register" ? "Reserved — we will notify you when it opens." : "Ready to begin."}</p><button>{course.status === "Open" ? "Start course" : "View reservation"}<ArrowRight size={17} /></button></div></article>)}</div> : <div className="empty-state"><BookOpen /><h3>No courses yet</h3><p>Add a course to your cart, sign in and complete the demo checkout.</p><Link className="pill-button pill-button--dark" to="/learn">Find a course</Link></div>}
      </div>
    </section>
  );
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("admin@dambam.studio");
  const [password, setPassword] = useState("dambam-admin");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (email.trim().toLowerCase() !== "admin@dambam.studio" || password !== "dambam-admin") {
      setError("Use the demo details shown below.");
      return;
    }
    onSuccess();
  };
  return <section className="admin-login-page"><div className="admin-login-card"><BrandLockup /><div><p className="eyebrow">Studio Admin</p><h1>Welcome back.</h1><p>Manage the website content saved in this browser.</p></div><form onSubmit={submit}><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>{error && <p className="error-note" role="alert">{error}</p>}<button className="pill-button pill-button--dark" type="submit">Open admin <ArrowRight size={18} /></button></form><div className="demo-credentials"><LockKeyhole size={18} /><p><strong>Demo login</strong><span>admin@dambam.studio · dambam-admin</span><small>This browser-only login is for the prototype. Production security needs hosted authentication.</small></p></div><Link to="/"><ArrowLeft size={16} /> Back to website</Link></div></section>;
}

function AdminDashboard({ onSignOut }: { onSignOut: () => void }) {
  const [section, setSection] = useState("Overview");
  const [items, setItems] = useState<LocalMedia[]>(readLocalMedia);
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState("YouTube");
  const [briefs] = useState<LocalServiceBrief[]>(readLocalServiceBriefs);

  const addItem = (event: FormEvent) => {
    event.preventDefault();
    if (!safePublicUrl(url)) {
      setFormError("Use a complete public http:// or https:// URL.");
      return;
    }
    const updated = [...items, { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`, title: title.trim(), url: url.trim(), kind }];
    setItems(updated);
    localStorage.setItem("dambam-media", JSON.stringify(updated));
    setTitle(""); setUrl(""); setFormError(""); setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const removeItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem("dambam-media", JSON.stringify(updated));
  };

  const navItems = ["Overview", "Media library", "Courses", "Enquiries", "Downloads"];
  return (
    <section className="admin-page">
      <aside className="admin-sidebar"><BrandLockup inverse /><small>STUDIO ADMIN</small><nav>{navItems.map((item) => <button key={item} onClick={() => setSection(item)} className={section === item ? "is-active" : ""}>{adminIcon(item)}{item}</button>)}</nav><div className="admin-sidebar__bottom"><Link to="/"><ExternalLink /> View website</Link><button onClick={onSignOut}><LogOut /> Sign out</button></div></aside>
      <div className="admin-main">
        <header><div><p className="eyebrow">{section}</p><h1>{section === "Overview" ? "Studio overview" : section}</h1></div><div className="admin-profile"><span>Local mode</span><div>DB</div></div></header>
        <div className="prototype-banner"><LockKeyhole /><p><strong>Prototype admin.</strong> Changes save on this browser. A production database will sync them for every visitor.</p></div>
        {section === "Overview" ? <AdminOverview briefCount={briefs.length} mediaCount={items.length} /> : section === "Media library" ? (
          <div className="manager-grid"><form className="manager-form" onSubmit={addItem}><div className="dashboard-section-title"><h2>Add media</h2><span>Website + portfolio</span></div><label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="AI campaign film" /></label><label>Media type<select value={kind} onChange={(event) => setKind(event.target.value)}><option>YouTube</option><option>Instagram</option><option>Vimeo</option><option>PDF</option><option>Image</option></select></label><label>Public URL<input required type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://…" /></label><button className="pill-button pill-button--pink" type="submit">Save media <Plus size={17} /></button>{formError && <p className="error-note">{formError}</p>}{saved && <p className="success-note"><Check size={16} /> Saved — visit Media to preview it</p>}</form><div className="manager-list"><div className="dashboard-section-title"><h2>Library</h2><span>{items.length} added</span></div>{items.length ? items.map((item) => <article key={item.id}><span>{item.kind}</span><div><strong>{item.title}</strong><a href={item.url} target="_blank" rel="noreferrer">{item.url}</a></div><button className="icon-button" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.title}`}><Trash2 /></button></article>) : <div className="empty-state"><Image /><h3>No media added yet</h3><p>Add a YouTube, Instagram, PDF or image URL to start your library.</p></div>}</div></div>
        ) : section === "Courses" ? <AdminCourseManager /> : section === "Enquiries" ? <BriefManager briefs={briefs} /> : section === "Downloads" ? <DownloadManager /> : null}
      </div>
    </section>
  );
}

function adminIcon(item: string) {
  const icons: Record<string, ReactNode> = { Overview: <LayoutDashboard />, "Media library": <Film />, Courses: <BookOpen />, Students: <Users />, Payments: <BarChart3 />, Enquiries: <MessageCircle />, Downloads: <Download /> };
  return icons[item];
}

function AdminOverview({ briefCount, mediaCount }: { briefCount: number; mediaCount: number }) {
  return (
    <>
      <div className="metric-grid"><article><span>Published courses</span><strong>{readAllCourses().length}</strong><small>Default + local</small></article><article><span>Media added</span><strong>{mediaCount}</strong><small>From this browser</small></article><article><span>Service briefs</span><strong>{briefCount}</strong><small>From this browser</small></article><article><span>Rate cards</span><strong>{readLocalDownloads().length}</strong><small>Public links</small></article></div>
      <div className="admin-quick-start"><div><p className="eyebrow">Quick start</p><h2>Keep the public website focused.</h2><p>Add only the courses, films and rate cards visitors need now. Everything saved here stays on this browser until a production database is connected.</p></div><Link className="pill-button pill-button--dark" to="/">Preview website <ExternalLink size={17} /></Link></div>
    </>
  );
}

function AdminCourseManager() {
  const [customCourses, setCustomCourses] = useState<Course[]>(readCustomCourses);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Creative business");
  const [price, setPrice] = useState("₦45,000");
  const [lessons, setLessons] = useState(6);
  const [status, setStatus] = useState<Course["status"]>("Open");
  const [image, setImage] = useState("/assets/samples/course-brand-direction.jpg");
  const save = (event: FormEvent) => {
    event.preventDefault();
    const course: Course = { id: `course-${Date.now()}`, title: title.trim(), category: category.trim(), price: price.trim(), lessons, status, image: image.trim(), imageAlt: `${title.trim()} course thumbnail`, objectPosition: "center", level: "Practical", accent: "ink", description: "A practical Dambam Learn course." };
    const updated = [...customCourses, course];
    setCustomCourses(updated);
    localStorage.setItem("dambam-custom-courses", JSON.stringify(updated));
    setTitle("");
  };
  const remove = (id: string) => {
    const updated = customCourses.filter((course) => course.id !== id);
    setCustomCourses(updated);
    localStorage.setItem("dambam-custom-courses", JSON.stringify(updated));
  };
  return <div className="manager-grid"><form className="manager-form" onSubmit={save}><div className="dashboard-section-title"><h2>Add course</h2><span>Appears in Learn</span></div><label>Course title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Course name" /></label><label>Category<input required value={category} onChange={(event) => setCategory(event.target.value)} /></label><div className="form-two"><label>Price<input required value={price} onChange={(event) => setPrice(event.target.value)} placeholder="₦45,000" /></label><label>Lessons<input required min={1} type="number" value={lessons} onChange={(event) => setLessons(Number(event.target.value))} /></label></div><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as Course["status"])}><option>Open</option><option>Pre-register</option><option>Coming soon</option></select></label><label>Thumbnail URL or path<input required value={image} onChange={(event) => setImage(event.target.value)} /></label><button className="pill-button pill-button--pink" type="submit">Publish course <Plus size={17} /></button></form><div className="manager-list"><div className="dashboard-section-title"><h2>Courses</h2><span>{courses.length + customCourses.length} published</span></div>{courses.map((course) => <article key={course.id}><img className="manager-thumb" src={course.image} alt="" /><div><strong>{course.title}</strong><span>{course.status} · {course.price}</span></div><small>Default</small></article>)}{customCourses.map((course) => <article key={course.id}><img className="manager-thumb" src={course.image} alt="" /><div><strong>{course.title}</strong><span>{course.status} · {course.price}</span></div><button className="icon-button" onClick={() => remove(course.id)} aria-label={`Remove ${course.title}`}><Trash2 /></button></article>)}</div></div>;
}

function BriefManager({ briefs }: { briefs: LocalServiceBrief[] }) {
  return <div className="brief-manager"><div className="dashboard-section-title"><h2>Service briefs</h2><span>{briefs.length} saved locally</span></div>{briefs.length ? <div className="brief-manager__list">{[...briefs].reverse().map((brief) => <article key={brief.id}><div className="brief-manager__top"><span>{brief.service}</span><time dateTime={brief.createdAt}>{new Date(brief.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</time></div><h3>{brief.brandName || brief.contactName}</h3><p>{brief.goals || "Open the production CRM to continue this brief."}</p><dl><div><dt>Contact</dt><dd>{brief.contactName}</dd></div><div><dt>Email</dt><dd>{brief.email}</dd></div><div><dt>WhatsApp</dt><dd>{brief.phone}</dd></div><div><dt>Budget</dt><dd>{brief.budget || "Not supplied"}</dd></div></dl></article>)}</div> : <div className="empty-state"><MessageCircle /><h3>No service briefs yet</h3><p>Requests submitted through the guided brief will appear here in this browser.</p></div>}</div>;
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
    const updated = [...items, { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`, title: title.trim(), service, url: url.trim() }];
    setItems(updated);
    localStorage.setItem("dambam-downloads", JSON.stringify(updated));
    setTitle(""); setUrl(""); setMessage("Saved — this guide now appears on Brand & Marketing.");
  };

  const remove = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem("dambam-downloads", JSON.stringify(updated));
  };

  return <div className="manager-grid"><form className="manager-form" onSubmit={save}><div className="dashboard-section-title"><h2>Add service guide</h2><span>Public download</span></div><label>Guide title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="2026 Media production rate card" /></label><label>Service<select value={service} onChange={(event) => setService(event.target.value)}><option>Media production</option><option>Brand &amp; marketing</option><option>Consultation</option><option>AI &amp; automation</option><option>Dambam Next</option></select></label><label>Public PDF URL<input required type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://…/rate-card.pdf" /></label><button className="pill-button pill-button--pink" type="submit">Publish guide <Upload size={17} /></button>{message && <p className={message.startsWith("Saved") ? "success-note" : "error-note"}>{message}</p>}</form><div className="manager-list"><div className="dashboard-section-title"><h2>Downloads</h2><span>{items.length} published</span></div>{items.length ? items.map((item) => <article key={item.id}><span>PDF</span><div><strong>{item.title}</strong><a href={item.url} target="_blank" rel="noreferrer">{item.service} / {item.url}</a></div><button className="icon-button" onClick={() => remove(item.id)} aria-label={`Remove ${item.title}`}><Trash2 /></button></article>) : <div className="empty-state"><Download /><h3>No service guides yet</h3><p>Add a hosted rate-card PDF to make it available on the public Brand & Marketing page.</p></div>}</div></div>;
}

function AdminPlaceholder({ title }: { title: string }) {
  const copy: Record<string, string> = {
    Courses: "Create lessons, prices, public previews, Telegram destinations and single or team seat options.",
    Students: "View enrolments, owned courses, seat assignments, progress and access status.",
    Payments: "Track verified transactions, refunds, pending orders and best-selling courses after a payment provider is connected.",
    Enquiries: "Manage service, consultation and support enquiries in one pipeline.",
    Downloads: "Upload and manage service-specific rate cards, decks and gated documents.",
  };
  return <div className="admin-placeholder"><PackageCheck /><p className="eyebrow">Module mapped</p><h2>{title} workspace</h2><p>{copy[title]}</p><button className="pill-button pill-button--dark">Configure during backend phase <ArrowRight size={17} /></button></div>;
}

function NotFound() {
  return <section className="not-found section-shell"><span>404</span><h1>This page took a creative detour.</h1><Link className="pill-button pill-button--dark" to="/">Back home <ArrowRight /></Link></section>;
}

function OverlayShell({ children, onClose, label, wide = false }: { children: ReactNode; onClose: () => void; label: string; wide?: boolean }) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusableSelector = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
    const preferredFocus = dialog?.querySelector<HTMLElement>("[autofocus], input:not([disabled]), select:not([disabled]), textarea:not([disabled])");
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
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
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
  return <div className="overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section ref={dialogRef} tabIndex={-1} className={cx("dialog", wide && "dialog--wide")} role="dialog" aria-modal="true" aria-label={label}><button className="dialog-close" onClick={onClose} aria-label="Close dialog"><X /></button>{children}</section></div>;
}

function EnquiryDialog({ onClose }: { onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent) => { event.preventDefault(); setSent(true); };
  return <OverlayShell onClose={onClose} label="Start a project enquiry"><div className="dialog-heading"><p className="eyebrow">Start a project</p><h2>What should we make mean more?</h2><p>Tell us where you are and where you need to go. This prototype saves no personal data.</p></div>{sent ? <div className="success-state"><span><Check /></span><h3>Your enquiry flow works.</h3><p>Connect this form to email, a CRM or WhatsApp during the backend phase.</p><button className="pill-button pill-button--dark" onClick={onClose}>Done</button></div> : <form className="enquiry-form" onSubmit={submit}><label>Name<input required autoFocus autoComplete="name" /></label><label>Email or WhatsApp<input required type="text" autoComplete="email" /></label><label>What do you need?<select required defaultValue=""><option value="" disabled>Choose a starting point</option><option>Media production</option><option>Brand strategy or identity</option><option>Course or training</option><option>AI or automation</option><option>Dambam Next digital product</option></select></label><label>Tell us a little more<textarea rows={4} placeholder="The idea, the problem and your preferred timeline…" /></label><button className="pill-button pill-button--pink" type="submit">Send enquiry <ArrowRight size={18} /></button></form>}</OverlayShell>;
}

function LoginDialog({ onClose, onSuccess }: { onClose: () => void; onSuccess: (session: LearnSession) => void }) {
  const [name, setName] = useState("Dambam Student");
  const [email, setEmail] = useState("student@dambam.demo");
  const [password, setPassword] = useState("dambamdemo");
  const submit = (event: FormEvent) => { event.preventDefault(); onSuccess({ name: name.trim(), email: email.trim() }); };
  return <OverlayShell onClose={onClose} label="Student sign in"><div className="dialog-heading"><p className="eyebrow">Dambam Learn</p><h2>Welcome back.</h2><p>Sign in to see your courses and reservations.</p></div><form className="enquiry-form" onSubmit={submit}><label>Name<input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" /></label><label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label><label>Password<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label><button className="pill-button pill-button--dark" type="submit">Continue <ArrowRight size={18} /></button><p className="form-note"><LockKeyhole size={15} /> Demo sign-in. Passwords are not saved.</p></form></OverlayShell>;
}

function AssistantDialog({ onClose }: { onClose: () => void }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Choose a question below or ask what Dambam Studios can help you make.");
  const reply = (prompt: string) => {
    setQuestion(prompt);
    const normalized = prompt.toLowerCase().trim();
    const exact = faqs.find(([q]) => q.toLowerCase() === normalized);
    const ignored = new Set(["what", "which", "about", "dambam", "studios", "could", "would", "there", "their"]);
    const terms = normalized.match(/[a-z]+/g)?.filter((word) => word.length > 3 && !ignored.has(word)) ?? [];
    const ranked = faqs
      .map((faq) => ({ faq, score: terms.filter((word) => faq[0].toLowerCase().includes(word)).length }))
      .sort((a, b) => b.score - a.score);
    const found = exact ?? (ranked[0]?.score ? ranked[0].faq : undefined);
    setAnswer(found?.[1] || "That needs a human answer. Use Start a project and the team can reply with the right next step.");
  };
  const submit = (event: FormEvent) => { event.preventDefault(); if (question.trim()) reply(question); };
  return <OverlayShell onClose={onClose} label="Dambam AI assistant"><div className="assistant-heading"><span><Bot /></span><div><small>DAMBAM ASSISTANT / DEMO</small><h2>Ask a useful question.</h2></div></div><div className="assistant-answer"><Bot size={19} /><p>{answer}</p></div><div className="suggestion-list">{faqs.slice(0, 3).map(([faq]) => <button key={faq} onClick={() => reply(faq)}>{faq}<ArrowRight size={15} /></button>)}</div><form className="assistant-input" onSubmit={submit}><label htmlFor="assistant-question" className="sr-only">Your question</label><input id="assistant-question" autoFocus value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about services, courses or Dambam Next…" /><button aria-label="Send question"><ArrowRight /></button></form><p className="form-note">This preview uses prepared answers. A production assistant needs an approved knowledge base and AI service.</p></OverlayShell>;
}

function CartDialog({ cart, learner, onRemove, onClose, onLogin, onComplete }: { cart: Course[]; learner: LearnSession | null; onRemove: (id: string) => void; onClose: () => void; onLogin: () => void; onComplete: () => void }) {
  const total = cart.reduce((sum, course) => sum + Number(course.price.replace(/\D/g, "")), 0);
  const formattedTotal = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(total);
  return <OverlayShell onClose={onClose} label="Course cart"><div className="cart-heading"><p className="eyebrow">Dambam Learn</p><h2>Your cart</h2><p>{cart.length ? `${cart.length} ${cart.length === 1 ? "course" : "courses"}` : "Your cart is empty."}</p></div>{cart.length ? <><div className="cart-list">{cart.map((course) => <article key={course.id}><img src={course.image} alt="" /><div><small>{course.status}</small><h3>{course.title}</h3><strong>{course.price}</strong></div><button onClick={() => onRemove(course.id)} aria-label={`Remove ${course.title}`}><Trash2 size={18} /></button></article>)}</div><div className="cart-total"><span>Total</span><strong>{formattedTotal}</strong></div>{learner ? <button className="pill-button pill-button--pink cart-primary" onClick={onComplete}>Complete demo checkout <ArrowRight size={18} /></button> : <button className="pill-button pill-button--dark cart-primary" onClick={onLogin}>Sign in to continue <ArrowRight size={18} /></button>}<p className="form-note"><LockKeyhole size={15} /> Demo checkout only. Live payment connects during production.</p></> : <div className="cart-empty"><ShoppingBag /><h3>Nothing here yet.</h3><Link className="pill-button pill-button--dark" to="/learn" onClick={onClose}>Browse courses</Link></div>}</OverlayShell>;
}

function MediaDialog({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const embedUrl = item.url ? mediaEmbedUrl(item.url, item.type) : null;
  return <OverlayShell onClose={onClose} label={item.title} wide>{item.url && item.type === "Image" ? <img className="managed-media-image" src={item.url} alt={item.title} /> : embedUrl ? <div className="managed-media-frame"><iframe src={embedUrl} title={item.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div> : item.url ? <a className={`video-placeholder video-placeholder--${item.tone}`} href={item.url} target="_blank" rel="noreferrer"><ExternalLink size={52} /><span>Open {item.type}</span></a> : <div className={`video-placeholder video-placeholder--${item.tone}`}><CirclePlay size={64} /><span>Video preview</span></div>}<div className="video-copy"><div><p className="eyebrow">{item.tag} / {item.type}</p><h2>{item.title}</h2></div><p>{item.managed ? "This item was added in Studio Admin and is saved in this browser. Connect the same workflow to the production CMS so it appears for every visitor." : "Add the project’s YouTube or Instagram URL in Studio Admin. Supported links render as playable embeds without sending visitors away."}</p></div></OverlayShell>;
}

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
      .filter((item) => item && typeof item.title === "string" && typeof item.url === "string" && typeof item.kind === "string" && safePublicUrl(item.url))
      .map((item, index) => ({ id: typeof item.id === "string" ? item.id : `legacy-${index}-${item.url}`, title: item.title, url: item.url, kind: item.kind }));
  } catch {
    return [];
  }
}

function readLocalDownloads(): LocalDownload[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-downloads") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.title === "string" && typeof item.service === "string" && typeof item.url === "string" && safePublicUrl(item.url))
      .map((item, index) => ({ id: typeof item.id === "string" ? item.id : `legacy-download-${index}-${item.url}`, title: item.title, service: item.service, url: item.url }));
  } catch {
    return [];
  }
}

function readLocalServiceBriefs(): LocalServiceBrief[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-service-briefs") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.service === "string" && typeof item.contactName === "string" && typeof item.email === "string").map((item, index) => ({
      id: typeof item.id === "string" ? item.id : `legacy-brief-${index}`,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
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

function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== "object") return false;
  const course = value as Partial<Course>;
  return typeof course.id === "string" && typeof course.title === "string" && typeof course.category === "string" && typeof course.price === "string" && typeof course.lessons === "number" && typeof course.image === "string" && ["Open", "Pre-register", "Coming soon"].includes(course.status || "");
}

function readCustomCourses(): Course[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-custom-courses") || "[]");
    return Array.isArray(parsed) ? parsed.filter(isCourse) : [];
  } catch {
    return [];
  }
}

function readAllCourses(): Course[] {
  return [...courses, ...readCustomCourses()];
}

function readCart(): Course[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-learn-cart") || "[]");
    return Array.isArray(parsed) ? parsed.filter(isCourse) : [];
  } catch {
    return [];
  }
}

function readLearnSession(): LearnSession | null {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-learn-session") || "null");
    return parsed && typeof parsed.name === "string" && typeof parsed.email === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function readOwnedCourseIds(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("dambam-owned-courses") || "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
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
    const id = url.pathname.split("/").filter(Boolean).find((part) => /^\d+$/.test(part));
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }
  if (kind === "Instagram" || url.hostname.includes("instagram.com")) {
    const match = url.pathname.match(/^\/(p|reel|tv)\/([^/]+)/);
    return match ? `https://www.instagram.com/${match[1]}/${encodeURIComponent(match[2])}/embed` : null;
  }
  if (kind === "PDF") return value;
  return null;
}

function PdfViewer({ onClose }: { onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previousLock = document.body.dataset.locked;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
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
  return <div className="pdf-overlay" role="dialog" aria-modal="true" aria-label="Dambam Next presentation"><header><div><FileText /><span>Dambam Next / Company presentation</span></div><div><a href="/portfolio/dambam-next-presentation.pdf" download><Download size={18} /> Download</a><button ref={closeButtonRef} onClick={onClose} aria-label="Close presentation"><X /></button></div></header><iframe title="Dambam Next presentation" src="/portfolio/dambam-next-presentation.pdf#view=FitH" /></div>;
}

function SiteFooter({ onEnquire }: { onEnquire: () => void }) {
  return <footer className="site-footer"><div className="section-shell"><div className="footer-simple"><BrandLockup inverse /><nav aria-label="Footer navigation"><Link to="/media">Media</Link><Link to="/brand">Brand</Link><Link to="/learn">Learn</Link><Link to="/portfolio">Work</Link></nav><button className="footer-cta" onClick={onEnquire}>Start a project <ArrowRight /></button></div><div className="footer-simple__bottom"><span>© {new Date().getFullYear()} Dambam Studios</span><Link to="/next">Dambam Next — our technology company</Link><Link to="/admin/login">Admin login</Link></div></div></footer>;
}

export default App;
