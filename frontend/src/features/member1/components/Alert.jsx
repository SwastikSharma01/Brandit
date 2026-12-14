export default function Alert({ type = "error", children }) {
  if (!children) return null;
  return (
    <div className={`m1-alert m1-alert-${type}`} role={type === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
