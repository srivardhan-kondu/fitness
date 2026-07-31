/**
 * Marketing copy, extracted from the markup so the coach can edit words
 * without touching layout. Everything here is public content.
 */

export const INSTAGRAM_URL = "https://www.instagram.com/fitness_chariii/";
export const INSTAGRAM_HANDLE = "@fitness_chariii";

export const NAV_LINKS = [
  { href: "#coaching", label: "Coaching" },
  { href: "#expertise", label: "Expertise" },
  { href: "#results", label: "Results" },
] as const;

export const HERO_STATS = [
  { value: "7", label: "Coaching skills" },
  { value: "1:1", label: "Personal attention" },
  { value: "100%", label: "Online & flexible" },
] as const;

export const MARQUEE_ITEMS = [
  "Strength training",
  "Fat loss",
  "Nutrition",
  "PCOS & PCOD support",
  "Boxing",
  "Swimming",
  "Mobility",
] as const;

export const COACHING_PILLARS = [
  { n: "01", title: "Personalized workouts", body: "Built to your level, equipment and week." },
  { n: "02", title: "Customized nutrition", body: "Food you actually eat, portioned right." },
  { n: "03", title: "Progress tracking", body: "Weekly check-ins on strength and body." },
  { n: "04", title: "Recovery planning", body: "Sleep, deloads and injury-aware training." },
  { n: "05", title: "Lifestyle coaching", body: "Habits that survive real life." },
] as const;

export type ExpertiseItem = {
  n: string;
  title: string;
  tag: string;
  /** Renders the gold "coming soon" treatment instead of a plain tag. */
  soon?: boolean;
};

export const EXPERTISE: readonly ExpertiseItem[] = [
  { n: "01", title: "Science-based strength training", tag: "Core" },
  { n: "02", title: "Fat loss coaching", tag: "Core" },
  { n: "03", title: "Nutrition guidance", tag: "Core" },
  { n: "04", title: "PCOS & PCOD lifestyle support", tag: "Specialty" },
  { n: "05", title: "Basic boxing", tag: "Skill" },
  { n: "06", title: "Swimming coaching", tag: "Skill" },
  { n: "07", title: "Calisthenics", tag: "Coming soon", soon: true },
] as const;

export const TYPICAL_TRAINER = [
  "Generic workout plans",
  "Same diet for everyone",
  "Focus only on weight loss",
  "Short-term results",
] as const;

export const FITNESS_CHARII = [
  "Personalized coaching",
  "Science-based training",
  "Long-term lifestyle transformation",
  "Sustainable habits",
] as const;

export type Transformation = {
  id: string;
  title: string;
  client: string;
  tags: readonly string[];
  story: string;
  before: string | null;
  after: string | null;
  featured?: boolean;
};

/**
 * `null` means the photo hasn't been supplied yet — the card renders an
 * explicit empty frame rather than a broken image. Drop a file into
 * /public/assets and put its path here.
 */
export const TRANSFORMATIONS: readonly Transformation[] = [
  {
    id: "c1",
    title: "Rebuilt",
    client: "Client 01",
    tags: ["Back", "Strength", "Mobility", "Flexibility"],
    story: "Add this client's story — weeks trained, what changed, what's next.",
    before: "/assets/client-before.jpg",
    after: null,
    featured: true,
  },
  {
    id: "c2",
    title: "Leaned out",
    client: "Client 02",
    tags: ["Fat loss", "Nutrition"],
    story: "Add this client's story — weeks trained, what changed, what's next.",
    before: null,
    after: null,
  },
  {
    id: "c3",
    title: "Stronger",
    client: "Client 03",
    tags: ["Muscle gain", "Habits"],
    story: "Add this client's story — weeks trained, what changed, what's next.",
    before: null,
    after: null,
  },
  {
    id: "c4",
    title: "Consistent",
    client: "Client 04",
    tags: ["Lifestyle", "Energy"],
    story: "Add this client's story — weeks trained, what changed, what's next.",
    before: null,
    after: null,
  },
] as const;

export const SIDE_EFFECTS = [
  "Lose body fat",
  "Build strength",
  "Improve flexibility",
  "Better posture",
  "More confidence",
  "Sustainable nutrition",
  "Healthy lifestyle habits",
  "Increased energy",
] as const;

export const APPLY_STEPS = [
  {
    n: "01",
    title: "Fill the health form",
    body: "Takes about 5 minutes. Be honest — it decides everything.",
  },
  {
    n: "02",
    title: "I review & reply on Instagram",
    body: "Usually within 24 hours, from @fitness_chariii.",
  },
  {
    n: "03",
    title: "Your plan goes live",
    body: "Training, nutrition and weekly check-ins start.",
  },
] as const;
