import { useId } from "react";

// Labelled input with inline error and optional hint.
// Pass `as="textarea"` or `as="select"` (with children options).
export default function FormField({ label, error, hint, as = "input", children, className = "", ...inputProps }) {
  const id = useId();
  const Tag = as;
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`m1-field ${error ? "has-error" : ""} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...inputProps}>
        {children}
      </Tag>
      {error ? (
        <p id={`${id}-err`} className="m1-field-error">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="m1-field-hint">{hint}</p>
      ) : null}
    </div>
  );
}
