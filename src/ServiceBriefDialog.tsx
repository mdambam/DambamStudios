import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  CircleUserRound,
  Clapperboard,
  Megaphone,
  MessagesSquare,
  Palette,
  Shapes,
  Share2,
  Type,
  X,
  type LucideIcon,
} from "lucide-react";

export type ServiceBriefDialogProps = {
  onClose: () => void;
};

type ServiceName =
  | "Brand Identity"
  | "Brand PR"
  | "Social Media Marketing"
  | "Media Production"
  | "Brand Consultation";

type RegistrationStatus = "Yes" | "In progress" | "Not yet" | "";
type LogoType = "Wordmark" | "Pictorial mark" | "Lettermark" | "";
type StyleMood = "playful" | "balanced" | "corporate";
type Errors = Record<string, string>;

type BriefForm = {
  service: ServiceName | "";
  registrationStatus: RegistrationStatus;
  brandName: string;
  brandStory: string;
  stylePosition: number;
  brandsLoved: string;
  logoType: LogoType;
  goals: string;
  audience: string;
  channelsOrNeeds: string;
  budget: string;
  contactName: string;
  email: string;
  phone: string;
};

type ServiceOption = {
  name: ServiceName;
  description: string;
  Icon: LucideIcon;
};

const serviceOptions: ServiceOption[] = [
  {
    name: "Brand Identity",
    description: "A strategic visual identity, logo system and brand direction.",
    Icon: Palette,
  },
  {
    name: "Brand PR",
    description: "Shape your story, reputation and public-facing brand presence.",
    Icon: Megaphone,
  },
  {
    name: "Social Media Marketing",
    description: "Content strategy, campaigns and community growth across social.",
    Icon: Share2,
  },
  {
    name: "Media Production",
    description: "Commercials, branded films, photography and social content.",
    Icon: Clapperboard,
  },
  {
    name: "Brand Consultation",
    description: "A focused strategy session to clarify your next brand move.",
    Icon: MessagesSquare,
  },
];

const logoOptions: Array<{
  name: Exclude<LogoType, "">;
  description: string;
  Icon: LucideIcon;
}> = [
  { name: "Wordmark", description: "Your brand name becomes the logo.", Icon: Type },
  { name: "Pictorial mark", description: "A recognisable symbol leads the identity.", Icon: Shapes },
  { name: "Lettermark", description: "Initials form a compact brand signature.", Icon: BadgeCheck },
];

const serviceCopy: Record<
  Exclude<ServiceName, "Brand Identity">,
  { intro: string; needsLabel: string; needsHint: string; goalsHint: string }
> = {
  "Brand PR": {
    intro: "Tell us the story you need the right people to notice and trust.",
    needsLabel: "PR needs and key story",
    needsHint: "For example: launch publicity, founder profiling, press outreach or reputation support.",
    goalsHint: "What should people know, feel or do after encountering your story?",
  },
  "Social Media Marketing": {
    intro: "Give us the context behind your audience, platforms and growth goal.",
    needsLabel: "Priority channels and content needs",
    needsHint: "For example: Instagram and TikTok strategy, monthly content, paid campaigns or community management.",
    goalsHint: "What result matters most: awareness, engagement, leads, sales or community growth?",
  },
  "Media Production": {
    intro: "Help us understand what we are making and where people will experience it.",
    needsLabel: "Deliverables and production needs",
    needsHint: "For example: a 60-second commercial, campaign photography, locations, talent or post-production.",
    goalsHint: "What should this production communicate or achieve?",
  },
  "Brand Consultation": {
    intro: "Share the decision, challenge or opportunity you want to work through.",
    needsLabel: "What should we solve together?",
    needsHint: "Tell us where the brand feels unclear, stuck or ready for its next move.",
    goalsHint: "What would make the consultation genuinely useful for you?",
  },
};

const initialForm: BriefForm = {
  service: "",
  registrationStatus: "",
  brandName: "",
  brandStory: "",
  stylePosition: 50,
  brandsLoved: "",
  logoType: "",
  goals: "",
  audience: "",
  channelsOrNeeds: "",
  budget: "",
  contactName: "",
  email: "",
  phone: "",
};

const budgetOptions = [
  "Under ₦250,000",
  "₦250,000 – ₦500,000",
  "₦500,000 – ₦1,000,000",
  "₦1,000,000 – ₦2,500,000",
  "₦2,500,000+",
  "Let’s discuss",
];

const focusableSelector =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function moodFor(position: number): StyleMood {
  if (position < 34) return "playful";
  if (position > 66) return "corporate";
  return "balanced";
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `brief-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ServiceBriefDialog({ onClose }: ServiceBriefDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const stepHeadingRef = useRef<HTMLLegendElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [form, setForm] = useState<BriefForm>(initialForm);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [storageError, setStorageError] = useState("");

  const isIdentity = form.service === "Brand Identity";
  const totalSteps = isIdentity ? 5 : 3;
  const lastStep = totalSteps - 1;
  const styleMood = moodFor(form.stylePosition);

  const stepLabels = useMemo(
    () =>
      isIdentity
        ? ["Service", "Foundation", "Personality", "Project", "Contact"]
        : ["Service", "Brief", "Contact"],
    [isIdentity],
  );

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousLockedValue = document.body.dataset.locked;
    document.body.dataset.locked = "true";

    const dialog = dialogRef.current;
    const firstControl = dialog?.querySelector<HTMLElement>(focusableSelector);
    (firstControl ?? dialog)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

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

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previousLockedValue === undefined) delete document.body.dataset.locked;
      else document.body.dataset.locked = previousLockedValue;
      previousFocus?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    if (step > 0) stepHeadingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (submitted) successHeadingRef.current?.focus();
  }, [submitted]);

  const updateField = <Key extends keyof BriefForm>(key: Key, value: BriefForm[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const errorProps = (field: keyof BriefForm) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `service-brief-error-${field}` : undefined,
  });

  const fieldError = (field: keyof BriefForm) =>
    errors[field] ? (
      <span className="service-brief__error" id={`service-brief-error-${field}`} role="alert">
        {errors[field]}
      </span>
    ) : null;

  const validateCurrentStep = () => {
    const nextErrors: Errors = {};
    const required = (field: keyof BriefForm, message: string) => {
      const value = form[field];
      if (typeof value === "string" && !value.trim()) nextErrors[field] = message;
    };

    if (step === 0) required("service", "Choose the service you would like to request.");

    if (isIdentity && step === 1) {
      required("registrationStatus", "Tell us whether the business is registered.");
      required("brandName", "Enter the name of the brand.");
      required("brandStory", "Share a short version of the brand story.");
    }

    if (isIdentity && step === 2) {
      required("logoType", "Choose the logo direction you are most interested in.");
      required("brandsLoved", "Add at least one brand whose identity you admire.");
    }

    if (isIdentity && step === 3) {
      required("goals", "Tell us what this identity needs to achieve.");
      required("budget", "Choose a working budget range.");
    }

    if (!isIdentity && step === 1) {
      required("goals", "Tell us the result you want from this project.");
      required("audience", "Describe the audience you want to reach.");
      required("channelsOrNeeds", "Add the channels, deliverables or support you need.");
      required("budget", "Choose a working budget range.");
    }

    if (step === lastStep) {
      required("contactName", "Enter your name.");
      required("email", "Enter your email address.");
      required("phone", "Enter a phone or WhatsApp number.");
      if (form.email.trim() && !emailPattern.test(form.email.trim())) {
        nextErrors.email = "Enter a complete email address, such as name@example.com.";
      }
    }

    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      window.requestAnimationFrame(() => {
        document.getElementById(`service-brief-${firstInvalid}`)?.focus();
      });
    }
    return Object.keys(nextErrors).length === 0;
  };

  const nextStep = () => {
    if (!validateCurrentStep()) return;
    setErrors({});
    setStep((current) => Math.min(current + 1, lastStep));
  };

  const previousStep = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < lastStep) {
      nextStep();
      return;
    }
    if (!validateCurrentStep()) return;

    const savedBrief = {
      id: makeId(),
      createdAt: new Date().toISOString(),
      status: "new",
      ...form,
      styleMood: isIdentity ? styleMood : undefined,
    };

    try {
      let briefs: unknown[] = [];
      try {
        const stored = JSON.parse(localStorage.getItem("dambam-service-briefs") ?? "[]");
        if (Array.isArray(stored)) briefs = stored;
      } catch {
        briefs = [];
      }
      localStorage.setItem("dambam-service-briefs", JSON.stringify([...briefs, savedBrief]));
      setStorageError("");
      setSubmitted(true);
    } catch {
      setStorageError("We could not save this brief in your browser. Please free some storage and try again.");
    }
  };

  const selectedServiceCopy =
    form.service && form.service !== "Brand Identity" ? serviceCopy[form.service] : null;

  return (
    <div
      className="service-brief__backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="service-brief__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
      >
        <button className="service-brief__close" type="button" onClick={onClose} aria-label="Close service brief">
          <X aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="service-brief__success" aria-live="polite">
            <span className="service-brief__success-icon" aria-hidden="true">
              <CheckCircle2 />
            </span>
            <p className="service-brief__eyebrow">Brief received</p>
            <h2 ref={successHeadingRef} id={titleId} tabIndex={-1}>Your project already has a clearer starting point.</h2>
            <p id={descriptionId}>
              We saved your {form.service.toLowerCase()} request. The Dambam Studios team can now review it and prepare the right next step or custom rate card.
            </p>
            <div className="service-brief__summary">
              <span>Requested service</span>
              <strong>{form.service}</strong>
            </div>
            <button className="service-brief__primary" type="button" onClick={onClose}>
              Done <Check aria-hidden="true" />
            </button>
          </div>
        ) : (
          <form className="service-brief__form" noValidate onSubmit={submit}>
            <header className="service-brief__header">
              <p className="service-brief__eyebrow">Request a custom service</p>
              <h2 id={titleId}>Tell us what you are building.</h2>
              <p id={descriptionId}>A short guided brief helps us recommend the right scope and custom rate.</p>
            </header>

            <nav className="service-brief__progress" aria-label="Brief progress">
              <div className="service-brief__progress-meta">
                <span>Step {step + 1} of {totalSteps}</span>
                <span>{stepLabels[step]}</span>
              </div>
              <ol>
                {stepLabels.map((label, index) => (
                  <li
                    key={label}
                    className={classNames(
                      "service-brief__progress-step",
                      index === step && "service-brief__progress-step--current",
                      index < step && "service-brief__progress-step--complete",
                    )}
                    aria-current={index === step ? "step" : undefined}
                  >
                    <span aria-hidden="true">{index < step ? <Check /> : index + 1}</span>
                    <small>{label}</small>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="service-brief__step" key={`${form.service}-${step}`}>
              {step === 0 && (
                <fieldset className="service-brief__fieldset">
                  <legend ref={stepHeadingRef} tabIndex={-1}>What can Dambam Studios help you with?</legend>
                  <p>Choose one service. We will tailor the questions that follow.</p>
                  <div className="service-brief__service-grid">
                    {serviceOptions.map(({ name, description, Icon }) => (
                      <label
                        className={classNames(
                          "service-brief__service-option",
                          form.service === name && "service-brief__service-option--selected",
                        )}
                        key={name}
                      >
                        <input
                          id={name === serviceOptions[0].name ? "service-brief-service" : undefined}
                          type="radio"
                          name="service"
                          value={name}
                          checked={form.service === name}
                          onChange={() => updateField("service", name)}
                          {...errorProps("service")}
                        />
                        <span className="service-brief__service-icon" aria-hidden="true"><Icon /></span>
                        <span>
                          <strong>{name}</strong>
                          <small>{description}</small>
                        </span>
                        <span className="service-brief__selection-mark" aria-hidden="true"><Check /></span>
                      </label>
                    ))}
                  </div>
                  {fieldError("service")}
                </fieldset>
              )}

              {isIdentity && step === 1 && (
                <fieldset className="service-brief__fieldset">
                  <legend ref={stepHeadingRef} tabIndex={-1}>Start with the brand foundation.</legend>
                  <p>The story behind the name helps us design something with meaning, not just decoration.</p>

                  <div className="service-brief__field">
                    <span className="service-brief__label">Is your business registered? <span aria-hidden="true">*</span></span>
                    <div className="service-brief__choice-row">
                      {(["Yes", "In progress", "Not yet"] as const).map((option) => (
                        <label className={classNames("service-brief__choice", form.registrationStatus === option && "service-brief__choice--selected")} key={option}>
                          <input
                            id={option === "Yes" ? "service-brief-registrationStatus" : undefined}
                            type="radio"
                            name="registration-status"
                            checked={form.registrationStatus === option}
                            onChange={() => updateField("registrationStatus", option)}
                            {...errorProps("registrationStatus")}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                    {fieldError("registrationStatus")}
                  </div>

                  <label className="service-brief__field" htmlFor="service-brief-brandName">
                    <span className="service-brief__label">Brand name <span aria-hidden="true">*</span></span>
                    <input
                      id="service-brief-brandName"
                      value={form.brandName}
                      onChange={(event) => updateField("brandName", event.target.value)}
                      autoComplete="organization"
                      placeholder="The name we will build around"
                      {...errorProps("brandName")}
                    />
                    {fieldError("brandName")}
                  </label>

                  <label className="service-brief__field" htmlFor="service-brief-brandStory">
                    <span className="service-brief__label">Tell us the story of your brand <span aria-hidden="true">*</span></span>
                    <textarea
                      id="service-brief-brandStory"
                      rows={5}
                      value={form.brandStory}
                      onChange={(event) => updateField("brandStory", event.target.value)}
                      placeholder="Why it exists, where the name came from and what you want people to remember."
                      {...errorProps("brandStory")}
                    />
                    {fieldError("brandStory")}
                  </label>
                </fieldset>
              )}

              {isIdentity && step === 2 && (
                <fieldset className="service-brief__fieldset">
                  <legend ref={stepHeadingRef} tabIndex={-1}>Give the identity a personality.</legend>
                  <p>You do not need design vocabulary. Move the scale until the example feels like your brand.</p>

                  <div className="service-brief__style-builder">
                    <div
                      className={`service-brief__style-preview service-brief__style-preview--${styleMood}`}
                      aria-live="polite"
                    >
                      <span className="service-brief__preview-shape service-brief__preview-shape--one" aria-hidden="true" />
                      <span className="service-brief__preview-shape service-brief__preview-shape--two" aria-hidden="true" />
                      <span className="service-brief__preview-mark" aria-hidden="true">Aa</span>
                      <div>
                        <small>Current direction</small>
                        <strong>{styleMood === "playful" ? "Playful & expressive" : styleMood === "corporate" ? "Corporate & precise" : "Balanced & modern"}</strong>
                      </div>
                    </div>
                    <label className="service-brief__field" htmlFor="service-brief-stylePosition">
                      <span className="service-brief__label">Brand personality</span>
                      <input
                        id="service-brief-stylePosition"
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={form.stylePosition}
                        onChange={(event) => updateField("stylePosition", Number(event.target.value))}
                        aria-valuetext={styleMood === "playful" ? "Playful" : styleMood === "corporate" ? "Corporate" : "Balanced"}
                      />
                      <span className="service-brief__range-labels" aria-hidden="true"><span>Playful</span><span>Corporate</span></span>
                    </label>
                  </div>

                  <div className="service-brief__field">
                    <span className="service-brief__label">Preferred logo style <span aria-hidden="true">*</span></span>
                    <div className="service-brief__logo-grid">
                      {logoOptions.map(({ name, description, Icon }) => (
                        <label className={classNames("service-brief__logo-option", form.logoType === name && "service-brief__logo-option--selected")} key={name}>
                          <input
                            id={name === logoOptions[0].name ? "service-brief-logoType" : undefined}
                            type="radio"
                            name="logo-type"
                            checked={form.logoType === name}
                            onChange={() => updateField("logoType", name)}
                            {...errorProps("logoType")}
                          />
                          <span className="service-brief__logo-visual" aria-hidden="true"><Icon /></span>
                          <strong>{name}</strong>
                          <small>{description}</small>
                        </label>
                      ))}
                    </div>
                    {fieldError("logoType")}
                  </div>

                  <label className="service-brief__field" htmlFor="service-brief-brandsLoved">
                    <span className="service-brief__label">Brands you love <span aria-hidden="true">*</span></span>
                    <input
                      id="service-brief-brandsLoved"
                      value={form.brandsLoved}
                      onChange={(event) => updateField("brandsLoved", event.target.value)}
                      placeholder="List a few brands and what you like about them"
                      {...errorProps("brandsLoved")}
                    />
                    {fieldError("brandsLoved")}
                  </label>
                </fieldset>
              )}

              {isIdentity && step === 3 && (
                <fieldset className="service-brief__fieldset">
                  <legend ref={stepHeadingRef} tabIndex={-1}>Define a useful outcome.</legend>
                  <p>We will use this to recommend the right identity scope and a realistic custom rate.</p>
                  <label className="service-brief__field" htmlFor="service-brief-goals">
                    <span className="service-brief__label">What should the new identity achieve? <span aria-hidden="true">*</span></span>
                    <textarea
                      id="service-brief-goals"
                      rows={5}
                      value={form.goals}
                      onChange={(event) => updateField("goals", event.target.value)}
                      placeholder="For example: look credible to new customers, support a launch and stay consistent across every touchpoint."
                      {...errorProps("goals")}
                    />
                    {fieldError("goals")}
                  </label>
                  <BudgetField form={form} updateField={updateField} errorProps={errorProps} fieldError={fieldError} />
                </fieldset>
              )}

              {!isIdentity && step === 1 && selectedServiceCopy && (
                <fieldset className="service-brief__fieldset">
                  <legend ref={stepHeadingRef} tabIndex={-1}>Build your {form.service.toLowerCase()} brief.</legend>
                  <p>{selectedServiceCopy.intro}</p>
                  <label className="service-brief__field" htmlFor="service-brief-goals">
                    <span className="service-brief__label">Project goal <span aria-hidden="true">*</span></span>
                    <textarea
                      id="service-brief-goals"
                      rows={4}
                      value={form.goals}
                      onChange={(event) => updateField("goals", event.target.value)}
                      placeholder={selectedServiceCopy.goalsHint}
                      {...errorProps("goals")}
                    />
                    {fieldError("goals")}
                  </label>
                  <label className="service-brief__field" htmlFor="service-brief-audience">
                    <span className="service-brief__label">Who do you need to reach? <span aria-hidden="true">*</span></span>
                    <textarea
                      id="service-brief-audience"
                      rows={3}
                      value={form.audience}
                      onChange={(event) => updateField("audience", event.target.value)}
                      placeholder="Describe the people, customers or communities that matter most."
                      {...errorProps("audience")}
                    />
                    {fieldError("audience")}
                  </label>
                  <label className="service-brief__field" htmlFor="service-brief-channelsOrNeeds">
                    <span className="service-brief__label">{selectedServiceCopy.needsLabel} <span aria-hidden="true">*</span></span>
                    <textarea
                      id="service-brief-channelsOrNeeds"
                      rows={4}
                      value={form.channelsOrNeeds}
                      onChange={(event) => updateField("channelsOrNeeds", event.target.value)}
                      placeholder={selectedServiceCopy.needsHint}
                      {...errorProps("channelsOrNeeds")}
                    />
                    {fieldError("channelsOrNeeds")}
                  </label>
                  <BudgetField form={form} updateField={updateField} errorProps={errorProps} fieldError={fieldError} />
                </fieldset>
              )}

              {step === lastStep && (
                <fieldset className="service-brief__fieldset">
                  <legend ref={stepHeadingRef} tabIndex={-1}>Where should we send the next step?</legend>
                  <p>We will use these details only to respond to this service request.</p>
                  <div className="service-brief__contact-grid">
                    <label className="service-brief__field" htmlFor="service-brief-contactName">
                      <span className="service-brief__label">Your name <span aria-hidden="true">*</span></span>
                      <span className="service-brief__input-with-icon">
                        <CircleUserRound aria-hidden="true" />
                        <input
                          id="service-brief-contactName"
                          value={form.contactName}
                          onChange={(event) => updateField("contactName", event.target.value)}
                          autoComplete="name"
                          placeholder="Full name"
                          {...errorProps("contactName")}
                        />
                      </span>
                      {fieldError("contactName")}
                    </label>
                    <label className="service-brief__field" htmlFor="service-brief-email">
                      <span className="service-brief__label">Email address <span aria-hidden="true">*</span></span>
                      <input
                        id="service-brief-email"
                        type="email"
                        inputMode="email"
                        value={form.email}
                        onChange={(event) => updateField("email", event.target.value)}
                        autoComplete="email"
                        placeholder="name@example.com"
                        {...errorProps("email")}
                      />
                      {fieldError("email")}
                    </label>
                    <label className="service-brief__field" htmlFor="service-brief-phone">
                      <span className="service-brief__label">Phone or WhatsApp <span aria-hidden="true">*</span></span>
                      <input
                        id="service-brief-phone"
                        type="tel"
                        inputMode="tel"
                        value={form.phone}
                        onChange={(event) => updateField("phone", event.target.value)}
                        autoComplete="tel"
                        placeholder="+234…"
                        {...errorProps("phone")}
                      />
                      {fieldError("phone")}
                    </label>
                  </div>
                  <div className="service-brief__review">
                    <span>Service request</span>
                    <strong>{form.service}</strong>
                    <small>We will review your answers before recommending scope and pricing.</small>
                  </div>
                </fieldset>
              )}
            </div>

            {storageError && <p className="service-brief__submit-error" role="alert">{storageError}</p>}

            <footer className="service-brief__actions">
              {step > 0 ? (
                <button className="service-brief__back" type="button" onClick={previousStep}>
                  <ArrowLeft aria-hidden="true" /> Back
                </button>
              ) : (
                <button className="service-brief__back" type="button" onClick={onClose}>Cancel</button>
              )}
              <button className="service-brief__primary" type="submit">
                {step === lastStep ? "Send service brief" : "Continue"}
                {step === lastStep ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
              </button>
            </footer>
          </form>
        )}
      </section>
    </div>
  );
}

type BudgetFieldProps = {
  form: BriefForm;
  updateField: <Key extends keyof BriefForm>(key: Key, value: BriefForm[Key]) => void;
  errorProps: (field: keyof BriefForm) => {
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  };
  fieldError: (field: keyof BriefForm) => ReactNode;
};

function BudgetField({ form, updateField, errorProps, fieldError }: BudgetFieldProps) {
  return (
    <label className="service-brief__field" htmlFor="service-brief-budget">
      <span className="service-brief__label">Working budget <span aria-hidden="true">*</span></span>
      <select
        id="service-brief-budget"
        value={form.budget}
        onChange={(event) => updateField("budget", event.target.value)}
        {...errorProps("budget")}
      >
        <option value="" disabled>Select a range</option>
        {budgetOptions.map((option) => <option key={option}>{option}</option>)}
      </select>
      <small className="service-brief__helper">A range helps us suggest a realistic scope; it is not a final quote.</small>
      {fieldError("budget")}
    </label>
  );
}

export default ServiceBriefDialog;
