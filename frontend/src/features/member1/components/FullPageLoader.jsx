export default function FullPageLoader({ label = "Loading…" }) {
  return (
    <div className="m1 m1-loader" role="status" aria-live="polite">
      <span className="m1-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
