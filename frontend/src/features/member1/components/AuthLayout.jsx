// Centered card used by login, register and password pages.
export default function AuthLayout({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="m1 m1-auth">
      <div className={`m1-auth-card ${wide ? "is-wide" : ""}`}>
        <h1 className="m1-auth-title">{title}</h1>
        {subtitle && <p className="m1-auth-subtitle">{subtitle}</p>}
        {children}
        {footer && <div className="m1-auth-footer">{footer}</div>}
      </div>
    </div>
  );
}
