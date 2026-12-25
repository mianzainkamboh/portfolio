import { useEffect, useRef, useState, type MouseEvent } from "react";

export type ServiceGroup = {
  title: string;
  links: { label: string; href: string }[];
};

const DESKTOP = "(min-width: 1101px)";

const links = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#expertise" },
  { label: "Experience", href: "#experience" },
  { label: "Work", href: "#work" },
];

/** Brightness (0-255) of whatever the page shows just below the bar. */
function brightnessBelow(header: HTMLElement, pill: HTMLElement) {
  const y = pill.getBoundingClientRect().bottom + 8;
  let el: Element | null | undefined = document
    .elementsFromPoint(window.innerWidth / 2, y)
    .find((candidate) => !header.contains(candidate));
  while (el) {
    const [r, g, b, a = 1] = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (r !== undefined && a > 0.1) return (r * 299 + g * 587 + b * 114) / 1000;
    el = el.parentElement;
  }
  return 255;
}

export default function SiteHeader({ services }: { services: ServiceGroup[] }) {
  const headerRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);
  // Keeps the mega menu shut after a click until the pointer leaves it.
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!headerRef.current || !pillRef.current) return;
      setScrolled(window.scrollY > 50);
      setOverLight(brightnessBelow(headerRef.current, pillRef.current) > 180);
      const line = window.innerHeight * 0.4;
      const current = [...document.querySelectorAll("main section[id]")].find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      setActive(current ? `#${current.id}` : "");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setDismissed(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const desktop = window.matchMedia(DESKTOP);
    const close = () => setOpen(false);
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) close();
    };
    root.style.overflow = "hidden";
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", close);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  const onNavClick = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target as Element).closest("a")) return;
    setOpen(false);
    setDismissed(true);
  };

  const toggle = (key: string) =>
    setExpanded((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));

  const subToggle = (key: string) => (
    <button
      type="button"
      className="nav-sub-toggle"
      aria-label={`Show ${key}`}
      aria-expanded={expanded.includes(key)}
      onClick={() => toggle(key)}
    />
  );

  const state = [scrolled && "is-scrolled", overLight && "over-light", open && "is-open"].filter(Boolean).join(" ");

  return (
    <header ref={headerRef} className={`site-header ${state}`}>
      <div ref={pillRef} className="nav-pill">
        <a className="wordmark" href="#home" aria-label="Zain home" onClick={() => setOpen(false)}>
          <span className="wordmark-mark">[Z]</span>
          <span>ZAIN.</span>
        </a>
        <nav id="site-nav" className="site-nav" aria-label="Main navigation" onClick={onNavClick}>
          <ul className="nav-list">
            {links.map(({ label, href }) => {
              const isServices = label === "Services";
              const classes = [
                isServices && "has-mega",
                isServices && dismissed && "is-dismissed",
                isServices && expanded.includes(label) && "is-expanded",
              ].filter(Boolean).join(" ");
              return (
                <li
                  key={href}
                  className={classes || undefined}
                  onMouseEnter={isServices ? () => setDismissed(false) : undefined}
                  onMouseLeave={isServices ? () => setDismissed(false) : undefined}
                  onFocus={isServices ? (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDismissed(false); } : undefined}
                >
                  <a className="nav-link" href={href} aria-current={active === href ? "true" : undefined}>{label}</a>
                  {isServices && <>
                    {subToggle(label)}
                    <ul className="nav-mega">
                      {services.map((group) => (
                        <li key={group.title} className={expanded.includes(group.title) ? "is-expanded" : undefined}>
                          <a className="nav-mega-title" href={group.links[0].href}>{group.title}</a>
                          {subToggle(group.title)}
                          <ul className="nav-mega-links">
                            {group.links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </>}
                </li>
              );
            })}
            <li><a className="nav-link" href="/Zain-Ul-Abideen.pdf" target="_blank" rel="noreferrer">Resume</a></li>
            <li className="nav-phone-only"><a className="nav-link" href="#contact">Get Started</a></li>
          </ul>
        </nav>
        <div className="nav-actions">
          <a className="nav-cta" href="#contact" onClick={() => setOpen(false)}>Get Started</a>
          <button type="button" className="nav-burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
