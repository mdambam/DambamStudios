import {
  defaultCourses,
  defaultDiscounts,
  defaultStudents,
  effectiveCoursePrice,
  type Course,
  type DiscountCode,
  type OrderRecord,
  type StudentUser,
} from "./data";

const COURSES_KEY = "dambam-courses-v2";
const DISCOUNTS_KEY = "dambam-discounts-v1";
const STUDENTS_KEY = "dambam-students-v1";
const ORDERS_KEY = "dambam-orders-v1";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadCourses(): Course[] {
  const stored = readJson<Course[] | null>(COURSES_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored.filter((c) => c && typeof c.id === "string" && typeof c.title === "string" && typeof c.priceNgn === "number");
  }
  return defaultCourses;
}

export function saveCourses(courses: Course[]): void {
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
}

export function loadDiscounts(): DiscountCode[] {
  const stored = readJson<DiscountCode[] | null>(DISCOUNTS_KEY, null);
  if (Array.isArray(stored)) {
    return stored.filter((d) => d && typeof d.id === "string" && typeof d.code === "string");
  }
  return defaultDiscounts;
}

export function saveDiscounts(discounts: DiscountCode[]): void {
  localStorage.setItem(DISCOUNTS_KEY, JSON.stringify(discounts));
}

export function loadStudents(): StudentUser[] {
  const stored = readJson<StudentUser[] | null>(STUDENTS_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored.filter((s) => s && typeof s.id === "string" && typeof s.email === "string");
  }
  return defaultStudents;
}

export function saveStudents(students: StudentUser[]): void {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}

export function loadOrders(): OrderRecord[] {
  const stored = readJson<OrderRecord[] | null>(ORDERS_KEY, null);
  return Array.isArray(stored) ? stored : [];
}

export function saveOrders(orders: OrderRecord[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function evaluateDiscount(
  codeInput: string,
  cart: Course[],
  discounts: DiscountCode[]
): { valid: boolean; discount?: DiscountCode; amountNgn: number; message: string } {
  const cleaned = codeInput.trim().toUpperCase();
  if (!cleaned) return { valid: false, amountNgn: 0, message: "" };

  const match = discounts.find((d) => d.code.toUpperCase() === cleaned);
  if (!match) return { valid: false, amountNgn: 0, message: "Promo code not found." };
  if (!match.active) return { valid: false, amountNgn: 0, message: "This promo code is currently paused." };
  if (typeof match.maxUses === "number" && match.usedCount >= match.maxUses) {
    return { valid: false, amountNgn: 0, message: "This promo code has reached its usage limit." };
  }
  if (match.expiresAt) {
    const exp = new Date(match.expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now()) {
      return { valid: false, amountNgn: 0, message: "This promo code has expired." };
    }
  }

  const eligibleCourses = match.courseId === "all" ? cart : cart.filter((c) => c.id === match.courseId);
  if (eligibleCourses.length === 0) {
    return { valid: false, amountNgn: 0, message: "This code applies to a different course." };
  }

  const eligibleSubtotal = eligibleCourses.reduce((sum, c) => sum + effectiveCoursePrice(c), 0);
  const rawDiscount =
    match.type === "percent"
      ? Math.round((eligibleSubtotal * Math.min(100, Math.max(0, match.value))) / 100)
      : Math.max(0, match.value);
  const amountNgn = Math.min(eligibleSubtotal, rawDiscount);

  return {
    valid: true,
    discount: match,
    amountNgn,
    message: match.type === "percent" ? `${match.value}% discount applied.` : `Discount applied.`,
  };
}
