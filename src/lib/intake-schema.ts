import { z } from "zod";

/**
 * The single source of truth for the consultation form.
 *
 * The React form renders from it, the API validates against it, the coach's
 * email is formatted from it, and the admin detail view groups by it. Add a
 * question here and it appears in all four places — no migration needed,
 * because everything outside the promoted columns lands in `Lead.answers`.
 */

export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "textarea"
  | "checkbox";

export type Option = string | { value: string; label: string };

export interface Field {
  /** Stable storage key. Never change it once leads exist — rename `label`. */
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: readonly Option[];
  /** Stretch across the whole section grid. */
  span?: "full";
  rows?: number;
  min?: number;
  max?: number;
}

export interface Section {
  n: string;
  id: string;
  title: string;
  /** Minimum grid column width, matching the original layout's rhythm. */
  minCol?: number;
  fields: readonly Field[];
  note?: string;
  /** Renders with the gold accent treatment (the agreement block). */
  accent?: boolean;
}

const SCALE_1_10 = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;

const scaleWithEnds = (low: string, high: string): Option[] =>
  SCALE_1_10.map((v) => ({
    value: v,
    label: v === "1" ? `1 — ${low}` : v === "10" ? `10 — ${high}` : v,
  }));

export const SECTIONS: readonly Section[] = [
  {
    n: "01",
    id: "personal",
    title: "Personal information",
    fields: [
      { id: "firstName", label: "First name", type: "text", required: true, placeholder: "Charan" },
      { id: "lastName", label: "Last name", type: "text", required: true, placeholder: "Kumar" },
      { id: "age", label: "Age", type: "number", required: true, placeholder: "24", min: 10, max: 90 },
      {
        id: "gender",
        label: "Gender",
        type: "select",
        required: true,
        options: ["Male", "Female", "Other", "Prefer not to say"],
      },
      { id: "dateOfBirth", label: "Date of birth", type: "date", required: true },
      { id: "height", label: "Height", type: "text", placeholder: "5'9\" / 175 cm" },
      { id: "currentWeight", label: "Current weight", type: "text", placeholder: "72 kg" },
      { id: "targetWeight", label: "Target weight", type: "text", placeholder: "66 kg" },
      { id: "occupation", label: "Occupation", type: "text", placeholder: "Student / desk job" },
      { id: "phone", label: "Phone number", type: "tel", required: true, placeholder: "+91 00000 00000" },
      { id: "email", label: "Email address", type: "email", required: true, placeholder: "you@example.com" },
      { id: "city", label: "City / country", type: "text", placeholder: "Chennai, India" },
    ],
  },
  {
    n: "02",
    id: "goals",
    title: "Goals",
    fields: [
      {
        id: "primaryGoal",
        label: "Primary goal",
        type: "select",
        required: true,
        options: [
          "Fat loss",
          "Muscle gain",
          "Strength",
          "Body recomposition",
          "Athletic performance",
          "General fitness",
          "Mobility & flexibility",
          "Lifestyle transformation",
        ],
      },
      {
        id: "goalDeadline",
        label: "When do you want to achieve it?",
        type: "text",
        placeholder: "In 4 months",
      },
      {
        id: "commitmentLevel",
        label: "Commitment level (1–10)",
        type: "select",
        required: true,
        options: scaleWithEnds("low", "high"),
      },
      {
        id: "topThreeGoals",
        label: "Your top three goals",
        type: "textarea",
        span: "full",
        rows: 3,
        placeholder: "1. …  2. …  3. …",
      },
      {
        id: "whyThisGoalMatters",
        label: "Why is this goal important to you?",
        type: "textarea",
        span: "full",
        rows: 3,
        placeholder: "Be honest — this is what keeps you going on hard weeks.",
      },
    ],
  },
  {
    n: "03",
    id: "medical",
    title: "Medical history",
    note: "If something here changes later, tell your coach immediately — plans get adjusted around it.",
    fields: [
      {
        id: "medicalConditions",
        label: "Medical conditions",
        type: "text",
        placeholder: "PCOS, thyroid, diabetes, none…",
      },
      { id: "surgeries", label: "Surgeries", type: "text", placeholder: "Type & year" },
      {
        id: "currentPainOrInjuries",
        label: "Current pain or injuries",
        type: "text",
        placeholder: "Lower back, knee…",
      },
      { id: "medications", label: "Medications", type: "text", placeholder: "Name & dose" },
      { id: "allergies", label: "Allergies", type: "text", placeholder: "Food, dust, medicine…" },
      {
        id: "movementLimitations",
        label: "Movement limitations",
        type: "text",
        placeholder: "Can't squat deep, shoulder mobility…",
      },
      {
        id: "doctorsRestrictions",
        label: "Doctor's restrictions",
        type: "text",
        placeholder: "Anything you were told to avoid",
      },
    ],
  },
  {
    n: "04",
    id: "lifestyle",
    title: "Lifestyle",
    fields: [
      {
        id: "dailyActivityLevel",
        label: "Daily activity level",
        type: "select",
        required: true,
        options: ["Sedentary", "Light", "Moderate", "Active", "Very active"],
      },
      { id: "averageDailySteps", label: "Average daily steps", type: "text", placeholder: "6000" },
      { id: "workingHours", label: "Working hours", type: "text", placeholder: "9am – 6pm" },
      { id: "sleepHours", label: "Sleep hours", type: "text", placeholder: "6–7" },
      { id: "sleepQuality", label: "Sleep quality (1–10)", type: "select", options: SCALE_1_10 },
      { id: "stressLevel", label: "Stress level (1–10)", type: "select", options: SCALE_1_10 },
      { id: "smoking", label: "Smoking", type: "select", options: ["No", "Yes"] },
      { id: "alcohol", label: "Alcohol consumption", type: "select", options: ["No", "Yes"] },
    ],
  },
  {
    n: "05",
    id: "nutrition",
    title: "Nutrition",
    fields: [
      {
        id: "dietPreference",
        label: "Diet preference",
        type: "select",
        required: true,
        options: ["Vegetarian", "Eggetarian", "Non-vegetarian", "Vegan"],
      },
      { id: "mealsPerDay", label: "Meals per day", type: "text", required: true, placeholder: "3" },
      {
        id: "eatingOutside",
        label: "Do you eat outside often?",
        type: "select",
        required: true,
        options: ["Never", "Occasionally", "Frequently"],
      },
      { id: "waterIntake", label: "Daily water intake", type: "text", placeholder: "2.5 L" },
      { id: "typicalBreakfast", label: "Typical breakfast", type: "text", placeholder: "What you actually eat" },
      { id: "typicalLunch", label: "Typical lunch", type: "text", placeholder: "Rice, dal, curd…" },
      { id: "typicalDinner", label: "Typical dinner", type: "text", placeholder: "Roti, sabzi…" },
      { id: "snacks", label: "Snacks", type: "text", placeholder: "Tea, biscuits, fruit…" },
      { id: "favouriteFoods", label: "Favourite foods", type: "text", placeholder: "Keep these in the plan" },
      { id: "dislikedFoods", label: "Foods you dislike", type: "text", placeholder: "I won't put these in" },
      {
        id: "foodAllergies",
        label: "Food allergies / intolerances",
        type: "text",
        placeholder: "Lactose, gluten, nuts…",
      },
      {
        id: "supplements",
        label: "Supplements currently using",
        type: "text",
        placeholder: "Whey, creatine, vitamins…",
      },
    ],
  },
  {
    n: "06",
    id: "training",
    title: "Training history",
    fields: [
      {
        id: "trainingExperience",
        label: "How long have you been training?",
        type: "text",
        placeholder: "6 months",
      },
      {
        id: "trainingLevel",
        label: "Training level",
        type: "select",
        required: true,
        options: ["Beginner", "Intermediate", "Advanced"],
      },
      {
        id: "gymAccess",
        label: "Do you have gym access?",
        type: "select",
        required: true,
        options: ["Yes", "No"],
      },
      {
        id: "homeEquipment",
        label: "Home equipment available",
        type: "text",
        placeholder: "Dumbbells, bands, none…",
      },
      { id: "favouriteExercises", label: "Favourite exercises", type: "text", placeholder: "Deadlift, pull-ups…" },
      { id: "dislikedExercises", label: "Exercises you dislike", type: "text", placeholder: "Burpees…" },
      { id: "cardioFrequency", label: "Cardio frequency", type: "text", placeholder: "2× per week" },
      { id: "sportsPlayed", label: "Sports played", type: "text", placeholder: "Cricket, swimming…" },
      {
        id: "currentRoutine",
        label: "Current workout routine",
        type: "textarea",
        span: "full",
        rows: 3,
        placeholder: "Days per week, what you do on each day",
      },
    ],
  },
  {
    n: "07",
    id: "body",
    title: "Body assessment",
    minCol: 180,
    note: "Progress photos aren't uploaded here. Once your coach reviews this form they'll ask for them over your preferred channel — relaxed posture, same lighting, fitted clothes.",
    fields: [
      { id: "chest", label: "Chest", type: "text", placeholder: "in / cm" },
      { id: "waist", label: "Waist", type: "text", placeholder: "in / cm" },
      { id: "hips", label: "Hips", type: "text", placeholder: "in / cm" },
      { id: "arm", label: "Arm", type: "text", placeholder: "in / cm" },
      { id: "thigh", label: "Thigh", type: "text", placeholder: "in / cm" },
      { id: "calf", label: "Calf", type: "text", placeholder: "in / cm" },
      { id: "restingHeartRate", label: "Resting heart rate", type: "text", placeholder: "bpm" },
      { id: "bloodPressure", label: "Blood pressure", type: "text", placeholder: "120/80 (if known)" },
    ],
  },
  {
    n: "08",
    id: "mindset",
    title: "Mindset & habits",
    fields: [
      {
        id: "biggestChallenge",
        label: "Biggest challenge",
        type: "select",
        required: true,
        options: ["Consistency", "Motivation", "Time", "Nutrition", "Sleep", "Stress"],
      },
      {
        id: "confidenceLevel",
        label: "Confidence in reaching your goal (1–10)",
        type: "select",
        required: true,
        options: scaleWithEnds("not confident", "very confident"),
      },
      {
        id: "whatStopsYou",
        label: "What usually stops you from reaching your goals?",
        type: "textarea",
        required: true,
        span: "full",
        rows: 3,
        placeholder: "Travel, night shifts, giving up after 3 weeks…",
      },
      {
        id: "habitsToBuild",
        label: "What habits would you like to build?",
        type: "textarea",
        span: "full",
        rows: 3,
        placeholder: "Sleep by 11, walk daily, cook twice a week…",
      },
    ],
  },
  {
    n: "09",
    id: "expectations",
    title: "Coaching expectations",
    fields: [
      {
        id: "preferredCheckInDay",
        label: "Preferred check-in day",
        type: "select",
        options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      },
      {
        id: "preferredContact",
        label: "Preferred communication",
        type: "select",
        required: true,
        options: ["WhatsApp", "Call", "Email", "Instagram DM"],
      },
      {
        id: "expectationsFromCoach",
        label: "What do you expect from me as your coach?",
        type: "textarea",
        required: true,
        span: "full",
        rows: 3,
        placeholder: "Be specific — it's how I know if we're a fit.",
      },
      {
        id: "accountabilityPreference",
        label: "How would you like me to keep you accountable?",
        type: "textarea",
        required: true,
        span: "full",
        rows: 3,
        placeholder: "Daily check-ins, weekly calls, tough love…",
      },
    ],
  },
  {
    n: "10",
    id: "agreement",
    title: "Commitment agreement",
    accent: true,
    fields: [
      {
        id: "agreementAccepted",
        label: "I agree to the commitment above.",
        type: "checkbox",
        required: true,
      },
      {
        id: "signature",
        label: "E-signature (type your full name)",
        type: "text",
        required: true,
        placeholder: "Your full name",
      },
      { id: "signedDate", label: "Date", type: "date", required: true },
    ],
  },
] as const;

export const AGREEMENT_TEXT =
  "I understand results come from consistency, not shortcuts. I will follow the plan honestly, report my progress at check-ins, and tell my coach about any pain, injury or medical change immediately.";

export const ALL_FIELDS: readonly Field[] = SECTIONS.flatMap((s) => s.fields);

export const FIELDS_BY_ID = new Map(ALL_FIELDS.map((f) => [f.id, f]));

export function optionValue(o: Option): string {
  return typeof o === "string" ? o : o.value;
}

export function optionLabel(o: Option): string {
  return typeof o === "string" ? o : o.label;
}

/** Caps so a single submission can't be used to stuff the database. */
const MAX_SHORT = 200;
const MAX_LONG = 2000;

function schemaForField(f: Field): z.ZodTypeAny {
  switch (f.type) {
    case "checkbox":
      return f.required
        ? z.literal("Yes", { errorMap: () => ({ message: `${f.label} is required` }) })
        : z.enum(["Yes", ""]).optional().default("");

    case "number": {
      const base = z.coerce
        .number({ invalid_type_error: `${f.label} must be a number` })
        .int()
        .min(f.min ?? 0, `${f.label} looks too low`)
        .max(f.max ?? 1_000_000, `${f.label} looks too high`);
      return f.required ? base : base.optional();
    }

    case "select": {
      const values = (f.options ?? []).map(optionValue);
      const base = z.string().trim();
      return f.required
        ? base.refine((v) => values.includes(v), { message: `Choose an option for ${f.label}` })
        : base
            .refine((v) => v === "" || values.includes(v), {
              message: `Choose an option for ${f.label}`,
            })
            .optional()
            .default("");
    }

    case "date": {
      const base = z
        .string()
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/, `${f.label} must be a valid date`);
      return f.required ? base : base.or(z.literal("")).optional().default("");
    }

    case "email": {
      const base = z.string().trim().toLowerCase().email("Enter a valid email address").max(MAX_SHORT);
      return f.required ? base : base.or(z.literal("")).optional().default("");
    }

    case "tel": {
      const base = z
        .string()
        .trim()
        .min(6, "Enter a reachable phone number")
        .max(32)
        .regex(/^[0-9+()\-.\s]+$/, "Phone number can only contain digits and + ( ) -");
      return f.required ? base : base.or(z.literal("")).optional().default("");
    }

    case "textarea": {
      const base = z.string().trim().max(MAX_LONG, `${f.label} is too long`);
      return f.required ? base.min(1, `${f.label} is required`) : base.optional().default("");
    }

    default: {
      const base = z.string().trim().max(MAX_SHORT, `${f.label} is too long`);
      return f.required ? base.min(1, `${f.label} is required`) : base.optional().default("");
    }
  }
}

/**
 * Built once from SECTIONS, so the API can never drift from the rendered form.
 * `hp` is a honeypot: a hidden input real people never fill in.
 */
export const intakeSchema = z
  .object({
    ...Object.fromEntries(ALL_FIELDS.map((f) => [f.id, schemaForField(f)])),
    hp: z.string().max(0).optional().default(""),
  })
  .strip();

export type IntakeInput = z.input<typeof intakeSchema>;
export type IntakeData = z.infer<typeof intakeSchema>;

/** Field ids that are required — used by the client for progress + focus. */
export const REQUIRED_FIELD_IDS = ALL_FIELDS.filter((f) => f.required).map((f) => f.id);
