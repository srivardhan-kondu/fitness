"use client";

import { optionLabel, optionValue, type Field } from "@/lib/intake-schema";

interface Props {
  field: Field;
  value: string;
  error?: string;
  onChange: (id: string, value: string) => void;
}

export function FormField({ field, value, error, onChange }: Props) {
  const id = `f-${field.id}`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : undefined;

  if (field.type === "checkbox") {
    return (
      <div className="field field--full">
        <label className="checkbox" htmlFor={id}>
          <input
            id={id}
            name={field.id}
            type="checkbox"
            checked={value === "Yes"}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            onChange={(e) => onChange(field.id, e.target.checked ? "Yes" : "")}
          />
          <span>
            {field.label} {field.required && <span className="field__req">*</span>}
          </span>
        </label>
        {error && (
          <div className="field__error" id={errorId}>
            {error}
          </div>
        )}
      </div>
    );
  }

  const common = {
    id,
    name: field.id,
    className: "input",
    value,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": describedBy,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange(field.id, e.target.value),
  };

  return (
    <div className={field.span === "full" ? "field field--full" : "field"}>
      <label className="field__label" htmlFor={id}>
        {field.label} {field.required && <span className="field__req">*</span>}
      </label>

      {field.type === "select" ? (
        <select {...common}>
          <option value="">Please select</option>
          {(field.options ?? []).map((o) => (
            <option key={optionValue(o)} value={optionValue(o)}>
              {optionLabel(o)}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...common} rows={field.rows ?? 3} placeholder={field.placeholder} />
      ) : (
        <input
          {...common}
          type={field.type === "number" ? "number" : field.type}
          placeholder={field.placeholder}
          min={field.min}
          max={field.max}
          inputMode={field.type === "tel" ? "tel" : field.type === "number" ? "numeric" : undefined}
          autoComplete={AUTOCOMPLETE[field.id]}
        />
      )}

      {error && (
        <div className="field__error" id={errorId}>
          {error}
        </div>
      )}
    </div>
  );
}

/** Let browsers fill the boring parts for people on phones. */
const AUTOCOMPLETE: Record<string, string> = {
  firstName: "given-name",
  lastName: "family-name",
  email: "email",
  phone: "tel",
  dateOfBirth: "bday",
  city: "address-level2",
  occupation: "organization-title",
};
