// page header: title and a short line, with the navy and sky-blue swoosh from my slides along the bottom
export default function PageHero({ title, before = null, children }) {
  return (
    <section className="hero-band">
      <div className="hero-inner">
        {before}
        <h1>{title}</h1>
        {children}
      </div>
      <svg className="swoosh" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <rect x="0" y="72" width="1440" height="18" className="swoosh-light" />
        <path d="M420 90 C 520 30, 620 22, 760 22 L 1000 22 L 920 90 Z" className="swoosh-navy" />
        <path d="M880 90 C 1000 16, 1160 0, 1440 0 L 1440 90 Z" className="swoosh-light" />
      </svg>
    </section>
  );
}
