"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/* Nav — mega-menu top navigation (Dec 2026 BPO pivot).

   Modeled on Concentrix's hover-to-open mega-menu pattern:
     • Items with `children` open a dropdown panel on hover (desktop)
     • Items with `external: true` get a ↗ arrow and open in a new tab
     • Items with just `href` are simple anchor links
     • Mobile uses a full-screen slide-in with collapsible sections

   The dropdown panel is a dark frosted glass card positioned below the
   nav bar; Capabilities uses a 3-column mega-menu layout with jewel
   accents per item, while About and Industries use a single-column
   list layout. */

type NavChild = {
  label: string;
  href: string;
  description?: string;
  hex?: string;
};

type MegaItem = { label: string; href: string };
type MegaGroup = { label: string; hex: string; description?: string; items: MegaItem[] };
type FeaturedItem = { label: string; href: string };
type MegaTab = { label: string; groups: MegaGroup[]; featured?: FeaturedItem[] };

type NavLink = {
  label: string;
  href?: string;
  external?: boolean;
  children?: NavChild[];
  layout?: "mega" | "list";
  tabs?: MegaTab[];
};

const links: NavLink[] = [
  {
    label: "About",
    layout: "list",
    children: [
      { label: "Who we are", href: "#top", description: "Six capabilities, one accountable partner" },
      { label: "Why Telesix", href: "#why", description: "Six reasons enterprise buyers choose us" },
      { label: "Leadership", href: "#", description: "The team behind the delivery" },
      { label: "Locations", href: "#", description: "Six delivery centres, follow-the-sun ops" },
      { label: "Awards & recognition", href: "#", description: "Analyst-recognised and client-signed" },
      { label: "Newsroom", href: "#", description: "Latest press, releases and events" },
    ],
  },
  {
    label: "Capabilities",
    layout: "mega",
    tabs: [
      {
        label: "By Capability",
        featured: [
          { label: "Follow-the-Sun Service",    href: "#capabilities" },
          { label: "AI Agent Rollout",          href: "#capabilities" },
          { label: "Concierge Transitions",     href: "#capabilities" },
          { label: "Six-Node Scorecard",        href: "#capabilities" },
          { label: "Enterprise Governance",     href: "#capabilities" },
        ],
        groups: [
          {
            label: "Contact Centre & CX",
            hex: "#3D50D0",
            description: "Voice, chat and email handled in your customer's time zone.",
            items: [
              { label: "Voice Support",         href: "#capabilities" },
              { label: "Live Chat",             href: "#capabilities" },
              { label: "Email Support",         href: "#capabilities" },
              { label: "Omnichannel Routing",   href: "#capabilities" },
            ],
          },
          {
            label: "Artificial Intelligence",
            hex: "#6541BB",
            description: "AI that reads, routes and resolves — alongside trained people.",
            items: [
              { label: "AI Agents",             href: "#capabilities" },
              { label: "Conversational AI",     href: "#capabilities" },
              { label: "Agent Assist",          href: "#capabilities" },
              { label: "AI Quality Assurance",  href: "#capabilities" },
            ],
          },
          {
            label: "Transaction Processing",
            hex: "#9C2A4C",
            description: "High-volume orders, claims and records at month-end scale.",
            items: [
              { label: "Order Management",      href: "#capabilities" },
              { label: "Claims Processing",     href: "#capabilities" },
              { label: "Invoice Processing",    href: "#capabilities" },
              { label: "Month-End Reconciliation", href: "#capabilities" },
            ],
          },
          {
            label: "Transformation & Automation",
            hex: "#C8A855",
            description: "Manual workflows replaced with audited, intake-to-reporting automation.",
            items: [
              { label: "Workflow Automation",   href: "#capabilities" },
              { label: "RPA Implementation",    href: "#capabilities" },
              { label: "Process Discovery",     href: "#capabilities" },
              { label: "Reporting Automation",  href: "#capabilities" },
            ],
          },
          {
            label: "Trust, Safety & Compliance",
            hex: "#488865",
            description: "Policy enforcement, moderation and audit trails designed in from day one.",
            items: [
              { label: "Content Moderation",    href: "#capabilities" },
              { label: "Fraud Detection",       href: "#capabilities" },
              { label: "Policy Enforcement",    href: "#capabilities" },
              { label: "Audit Trails",          href: "#capabilities" },
            ],
          },
          {
            label: "Analytics & Intelligence",
            hex: "#437A8F",
            description: "Every conversation measured; weekly reports flag what to fix next.",
            items: [
              { label: "Conversation Analytics", href: "#capabilities" },
              { label: "Performance Dashboards", href: "#capabilities" },
              { label: "Predictive Insights",    href: "#capabilities" },
              { label: "Weekly Reporting",       href: "#capabilities" },
            ],
          },
        ],
      },
      {
        label: "By Outcome",
        featured: [
          { label: "Follow-the-Sun Service",    href: "#capabilities" },
          { label: "AI Agent Rollout",          href: "#capabilities" },
          { label: "Concierge Transitions",     href: "#capabilities" },
          { label: "Six-Node Scorecard",        href: "#capabilities" },
          { label: "Enterprise Governance",     href: "#capabilities" },
        ],
        groups: [
          {
            label: "Customer Experience",
            hex: "#3D50D0",
            description: "Service that feels native in every channel and timezone.",
            items: [
              { label: "Omnichannel Service",    href: "#capabilities" },
              { label: "Tech Support (L1–L3)",   href: "#capabilities" },
              { label: "Customer Journey Ops",   href: "#capabilities" },
              { label: "Voice of Customer",      href: "#capabilities" },
            ],
          },
          {
            label: "Revenue Growth",
            hex: "#9C2A4C",
            description: "Qualified leads, upsell cycles and collections — all accountable.",
            items: [
              { label: "Lead Qualification",     href: "#capabilities" },
              { label: "B2B Sales Acceleration", href: "#capabilities" },
              { label: "Upsell & Cross-sell",    href: "#capabilities" },
              { label: "Collections",            href: "#capabilities" },
            ],
          },
          {
            label: "Operational Efficiency",
            hex: "#C8A855",
            description: "Back-office automation that removes manual steps without losing audit.",
            items: [
              { label: "Back-Office Operations", href: "#capabilities" },
              { label: "Document Processing",    href: "#capabilities" },
              { label: "Workflow Automation",    href: "#capabilities" },
              { label: "Finance & Accounting",   href: "#capabilities" },
            ],
          },
          {
            label: "Risk & Compliance",
            hex: "#488865",
            description: "Trust, safety and regulatory reporting handled with governance from day one.",
            items: [
              { label: "Trust & Safety",         href: "#capabilities" },
              { label: "Fraud Prevention",       href: "#capabilities" },
              { label: "KYC & Onboarding",       href: "#capabilities" },
              { label: "Audit & Governance",     href: "#capabilities" },
            ],
          },
        ],
      },
    ],
  },
  {
    label: "Industries",
    layout: "list",
    children: [
      { label: "Banking & Financial Services", href: "#industries" },
      { label: "Healthcare",                   href: "#industries" },
      { label: "Retail & eCommerce",           href: "#industries" },
      { label: "Technology",                   href: "#industries" },
      { label: "Travel & Hospitality",         href: "#industries" },
      { label: "Telecom & Media",              href: "#industries" },
      { label: "Insurance",                    href: "#industries" },
      { label: "Energy & Utilities",           href: "#industries" },
      { label: "Logistics & Supply Chain",     href: "#industries" },
      { label: "Public Sector",                href: "#industries" },
    ],
  },
  { label: "Outcomes", href: "#outcomes" },
  { label: "Insights", href: "#insights" },
  { label: "Careers",  href: "#", external: true },
];

const DROPDOWN_LEAVE_DELAY = 40;

export default function Nav() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  // True when NO section tagged `data-nav-theme="dark"` is crossing the
  // top band of the viewport (behind the nav). Nav defaults to the
  // light palette (dark text, white backdrop on scroll) everywhere;
  // dark-tagged sections (hero, LifeAtTelesix) override back to the
  // dark palette (white text, black backdrop on scroll).
  const [isLight, setIsLight] = useState(false);
  // Measured left offset (in px, from viewport left) of the active
  // trigger button — so each dropdown sits directly under the nav item
  // that opened it (rather than snapping to the container's left edge).
  // For mega-menu layouts we'll ignore this and centre the panel instead.
  const [triggerLeft, setTriggerLeft] = useState<number | null>(null);
  const lastScrollY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Global pointer tracker — the ONE source of truth for dropdown-close.
  // Mouseleave events on <header>/<panel> are unreliable because the panel
  // is absolutely positioned OUTSIDE the header's bounding rect, so native
  // enter/leave events don't fire in a consistent order. Instead, while a
  // dropdown is open we listen on window.mousemove and check whether the
  // cursor is inside EITHER the nav bar's bounding box OR the panel's
  // bounding box. If it's outside both for DROPDOWN_LEAVE_DELAY ms, close.
  useEffect(() => {
    if (openIdx === null) return;
    const onMove = (e: MouseEvent) => {
      const navRect = headerRef.current?.getBoundingClientRect();
      const panelEl = panelRef.current;
      const panelRect = panelEl?.getBoundingClientRect();
      const inNav = !!navRect &&
        e.clientX >= navRect.left && e.clientX <= navRect.right &&
        e.clientY >= navRect.top  && e.clientY <= navRect.bottom;
      const inPanel = !!panelRect &&
        e.clientX >= panelRect.left && e.clientX <= panelRect.right &&
        e.clientY >= panelRect.top  && e.clientY <= panelRect.bottom;
      if (inNav || inPanel) {
        if (closeTimer.current) {
          clearTimeout(closeTimer.current);
          closeTimer.current = null;
        }
      } else if (!closeTimer.current) {
        closeTimer.current = setTimeout(() => {
          setOpenIdx(null);
          closeTimer.current = null;
        }, DROPDOWN_LEAVE_DELAY);
      }
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
    };
  }, [openIdx]);

  useEffect(() => {
    // Nav-height band at the top of the viewport (header is ~80px tall:
    // py-2 + the h-14/h-16 logo). A dark section is "behind the nav"
    // when any part of it crosses that band.
    const NAV_BAND = 90;
    const darkSections = () =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-nav-theme='dark']"));

    const onScroll = () => {
      const hero = document.getElementById("top");
      if (hero) setScrolled(hero.getBoundingClientRect().bottom <= 80);

      // Default to the light palette. Flip to dark only when a tagged
      // section is currently crossing the top NAV_BAND of the viewport.
      const sections = darkSections();
      let dark = false;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top < NAV_BAND && r.bottom > 0) {
          dark = true;
          break;
        }
      }
      setIsLight(!dark);

      const y = window.scrollY;
      const dy = y - lastScrollY.current;
      if (y < 80) {
        setHidden(false);
      } else if (dy > 6 && openIdx === null && !mobileOpen) {
        setHidden(true);
      } else if (dy < -6) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [openIdx, mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenIdx(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  function handleEnter(i: number) {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (links[i].children || links[i].tabs) {
      const btn = buttonRefs.current[i];
      if (btn) setTriggerLeft(btn.getBoundingClientRect().left);
      setOpenIdx(i);
    } else {
      setOpenIdx(null);
    }
  }

  // Backdrop + text palette switch based on isLight. The dropdown panel
  // itself is always white/midnight-ink — only the HEADER bar flips.
  const isActiveSurface = scrolled || openIdx !== null;
  const bgClass = isActiveSurface
    ? isLight
      ? "bg-white backdrop-blur-xl"
      : "bg-black/80 backdrop-blur-xl"
    : "bg-transparent";
  const linkIdleClass = isLight
    ? "text-[#181B3C]/80 hover:text-[#181B3C]"
    : "text-white/85 hover:text-white";
  const linkActiveClass = isLight ? "text-[#181B3C]" : "text-white";

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-out ${bgClass}`}
        style={{ transform: hidden ? "translateY(-100%)" : "translateY(0)" }}
      >
        <div className="w-full px-6 lg:px-10 py-2 flex items-center justify-between gap-6">
          {/* Logo — swap to logo1.png (dark wordmark) on light sections.
              Per Footer.tsx: "logo1.png is the dark wordmark for ivory
              surfaces." */}
          <a href="#top" className="flex items-center shrink-0" aria-label="Telesix Global home">
            <Image
              src={isLight ? "/logo1.png" : "/logo.png"}
              alt="Telesix Global"
              width={320}
              height={80}
              priority
              className="h-14 lg:h-16 w-auto object-contain"
            />
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-6 text-[16px] font-medium">
            {links.map((link, i) => {
              const isOpen = openIdx === i;
              const hasChildren = Boolean(link.children) || Boolean(link.tabs);

              if (link.external) {
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`px-3 py-2 transition inline-flex items-center gap-1 ${linkIdleClass}`}
                  >
                    {link.label}
                    <ArrowOut />
                  </a>
                );
              }
              if (!hasChildren) {
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    className={`px-3 py-2 transition ${linkIdleClass}`}
                  >
                    {link.label}
                  </a>
                );
              }
              return (
                <button
                  key={link.label}
                  ref={(el) => {
                    buttonRefs.current[i] = el;
                  }}
                  onMouseEnter={() => handleEnter(i)}
                  onFocus={() => handleEnter(i)}
                  onClick={() => {
                    const btn = buttonRefs.current[i];
                    if (btn) setTriggerLeft(btn.getBoundingClientRect().left);
                    setOpenIdx(isOpen ? null : i);
                  }}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  className={`px-3 py-2 inline-flex items-center gap-1.5 transition ${
                    isOpen ? linkActiveClass : linkIdleClass
                  }`}
                >
                  {link.label}
                  <Chevron isOpen={isOpen} />
                </button>
              );
            })}
          </nav>

          {/* Right side — mobile hamburger + CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#enquiry"
              style={
                isLight
                  ? { background: "#0A0810", color: "#FFFFFF" }
                  : { background: "#FFFFFF", color: "#0A0810" }
              }
              className="btn-primary !rounded-[10px] !py-2.5 !px-5 text-[13px] hidden sm:inline-flex"
            >
              Start your enquiry
            </a>
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className={`lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-md ${
                isLight
                  ? "text-[#181B3C] hover:bg-black/5"
                  : "text-brand-ivory hover:bg-white/5"
              }`}
            >
              <Hamburger />
            </button>
          </div>
        </div>

        {/* Dropdown panel — slides down from under the nav bar */}
        <AnimatePresence>
          {openIdx !== null && (links[openIdx].children || links[openIdx].tabs) && (
            <motion.div
              ref={panelRef}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 top-full"
            >
              {links[openIdx].layout === "mega" ? (
                // Mega layout: full-width centered card
                <div className="mx-auto max-w-[1280px] px-6 lg:px-10 pb-6">
                  <div
                    className="overflow-hidden rounded-2xl"
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid rgba(24, 27, 60, 0.08)",
                      boxShadow: "0 30px 60px -16px rgba(0,0,0,0.35), 0 10px 20px -8px rgba(0,0,0,0.2)",
                    }}
                  >
                    <DropdownPanel link={links[openIdx]} onNavigate={() => setOpenIdx(null)} />
                  </div>
                </div>
              ) : (
                // List layout: card anchored under its triggering nav button
                <div className="pb-6" style={{ paddingLeft: triggerLeft ?? 0 }}>
                  <div
                    className="overflow-hidden rounded-2xl w-fit"
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid rgba(24, 27, 60, 0.08)",
                      boxShadow: "0 30px 60px -16px rgba(0,0,0,0.35), 0 10px 20px -8px rgba(0,0,0,0.2)",
                      // Nudge left so the card aligns with the start of
                      // the button's label (button has px-3 = 12px of
                      // internal padding; compensate for it).
                      marginLeft: "-12px",
                    }}
                  >
                    <DropdownPanel link={links[openIdx]} onNavigate={() => setOpenIdx(null)} />
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu — full-screen slide-in */}
      <AnimatePresence>
        {mobileOpen && (
          <MobileMenu onClose={() => setMobileOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* --- Dropdown panel content ---
   Light ivory/white card, dark Midnight-Ink text — matches the
   Concentrix dropdown pattern (light box floating on the dark nav). */
function DropdownPanel({ link, onNavigate }: { link: NavLink; onNavigate: () => void }) {
  if (link.layout === "mega" && link.tabs) {
    return <MegaTabbedPanel tabs={link.tabs} onNavigate={onNavigate} />;
  }

  // List layout — About, Industries.
  // Heading + amethyst underline accent at top, item list below.
  return (
    <div className="px-6 py-5 min-w-[280px]">
      <div className="mb-3">
        <h3 className="text-[16px] font-semibold" style={{ color: "#6541BB" }}>
          {link.label}
        </h3>
        <div className="mt-1.5 h-[2px] w-9 rounded-full" style={{ background: "#6541BB" }} />
      </div>
      <div
        className={`grid gap-y-0 ${
          (link.children?.length ?? 0) > 6
            ? "grid-cols-1 md:grid-cols-2 gap-x-8"
            : "grid-cols-1"
        }`}
      >
        {link.children?.map((child) => (
          <a
            key={child.label}
            href={child.href}
            onClick={onNavigate}
            className="group py-1.5 transition-colors"
          >
            <span
              className="font-medium text-[13.5px] leading-tight group-hover:opacity-100 transition-opacity"
              style={{ color: "#181B3C" }}
            >
              {child.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* --- Mega-menu with sidebar tabs ---
   Left column: switchable tabs ("By Capability" / "By Outcome").
   Right side: grouped columns with jewel-coloured headings + items.
   Matches Concentrix's Services mega-menu pattern.

   DARK_JEWEL: darker variants of each capability colour, used ONLY for
   heading text on the white dropdown panel. The bright jewel is kept
   for the underline accent + mobile labels; headings need the darker
   tone so they don't wash out on #FFFFFF (Royal Gold especially). */
const DARK_JEWEL: Record<string, string> = {
  "#3D50D0": "#2A3A9F", // Sapphire
  "#6541BB": "#4F3291", // Amethyst
  "#9C2A4C": "#7A1F3A", // Ruby
  "#C8A855": "#8A7439", // Royal Gold — biggest darken
  "#488865": "#35634A", // Emerald
  "#437A8F": "#2F5C6C", // Teal Stone
};

function MegaTabbedPanel({
  tabs,
  onNavigate,
}: {
  tabs: MegaTab[];
  onNavigate: () => void;
}) {
  const [activeTab, setActiveTab] = useState(0);
  const tab = tabs[activeTab];
  const groups = tab.groups;
  const featured = tab.featured;
  // Group grid: 2 or 3 cols. Featured rail sits beside as its own
  // column on wide screens, so the main grid stays compact.
  const groupColClass =
    groups.length <= 2
      ? "md:grid-cols-2"
      : groups.length === 4
        ? "md:grid-cols-2"
        : "md:grid-cols-3";

  return (
    <div className="flex flex-col md:flex-row">
      {/* Left sidebar — tabs */}
      <div
        className="md:w-[200px] md:shrink-0 p-4 md:py-5 md:px-4 flex md:flex-col gap-1.5 border-b md:border-b-0 md:border-r"
        style={{ borderColor: "rgba(24, 27, 60, 0.08)" }}
      >
        {tabs.map((t, i) => {
          const active = i === activeTab;
          return (
            <button
              key={t.label}
              onMouseEnter={() => setActiveTab(i)}
              onClick={() => setActiveTab(i)}
              className="relative flex items-center justify-between w-full px-3.5 py-2.5 rounded-lg text-left text-[13.5px] font-semibold transition-all"
              style={{
                background: active ? "#6541BB" : "transparent",
                color: active ? "#FFFFFF" : "rgba(24, 27, 60, 0.75)",
                border: active ? "1px solid #6541BB" : "1px solid transparent",
              }}
            >
              <span>{t.label}</span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="ml-2"
              >
                <path d="M4 3l3 3-3 3" />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Middle — grouped columns: title + jewel underline + short description
          + trimmed 3-4 items. More breathing room than the first pass:
          wider gutters, taller line-heights, bigger item spacing. */}
      <div className={`flex-1 p-7 md:p-9 grid grid-cols-1 sm:grid-cols-2 ${groupColClass} gap-x-10 gap-y-8`}>
        {groups.map((group) => (
          <div key={group.label}>
            <h4
              className="text-[15px] font-semibold leading-tight mb-2"
              style={{ color: DARK_JEWEL[group.hex] ?? group.hex }}
            >
              {group.label}
            </h4>
            <div
              className="h-[2px] w-10 rounded-full mb-3"
              style={{ background: group.hex }}
            />
            {group.description && (
              <p
                className="text-[12.5px] leading-[1.6] mb-4"
                style={{ color: "rgba(24, 27, 60, 0.78)" }}
              >
                {group.description}
              </p>
            )}
            <ul className="space-y-2.5">
              {group.items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    className="group text-[13.5px] font-semibold leading-tight transition-colors inline-block"
                    style={{ color: "#181B3C" }}
                  >
                    <span className="group-hover:text-[color:#6541BB]">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Right rail — Featured Solutions (Concentrix pattern). Hidden
          on narrow screens so the dropdown doesn't widen unnecessarily. */}
      {featured && featured.length > 0 && (
        <div
          className="hidden lg:block lg:w-[240px] lg:shrink-0 p-7 md:p-9 border-l"
          style={{ borderColor: "rgba(24, 27, 60, 0.08)" }}
        >
          <h4
            className="text-[15px] font-semibold leading-tight mb-2"
            style={{ color: DARK_JEWEL["#6541BB"] }}
          >
            Featured Solutions
          </h4>
          <div
            className="h-[2px] w-10 rounded-full mb-5"
            style={{ background: "#6541BB" }}
          />
          <ul className="space-y-2.5">
            {featured.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  onClick={onNavigate}
                  className="group text-[13.5px] font-semibold leading-tight transition-colors inline-block"
                  style={{ color: "#181B3C" }}
                >
                  <span className="group-hover:text-[color:#6541BB]">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* --- Mobile menu --- */
function MobileMenu({ onClose }: { onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[60] lg:hidden"
    >
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* panel */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-0 top-0 bottom-0 w-full max-w-[380px] bg-[#0a080e] border-l border-white/10 overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <span className="text-brand-ivory font-semibold text-[14px] tracking-[0.2em] uppercase">Menu</span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="h-10 w-10 inline-flex items-center justify-center rounded-md text-brand-ivory hover:bg-white/5"
          >
            <Close />
          </button>
        </div>

        <nav className="py-4">
          {links.map((link) => {
            if (link.external) {
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-6 py-4 text-brand-ivory text-[16px] font-medium border-b border-white/5"
                >
                  {link.label}
                  <ArrowOut />
                </a>
              );
            }
            const hasChildren = Boolean(link.children);
            const hasTabs = Boolean(link.tabs);
            if (!hasChildren && !hasTabs) {
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={onClose}
                  className="block px-6 py-4 text-brand-ivory text-[16px] font-medium border-b border-white/5"
                >
                  {link.label}
                </a>
              );
            }
            const isExpanded = expanded === link.label;
            return (
              <div key={link.label} className="border-b border-white/5">
                <button
                  onClick={() => setExpanded(isExpanded ? null : link.label)}
                  className="w-full flex items-center justify-between px-6 py-4 text-brand-ivory text-[16px] font-medium"
                >
                  {link.label}
                  <Chevron isOpen={isExpanded} />
                </button>
                {isExpanded && (
                  <div className="pb-4 bg-white/[0.02]">
                    {/* Flat list children (About, Industries) */}
                    {link.children?.map((child) => (
                      <a
                        key={child.label}
                        href={child.href}
                        onClick={onClose}
                        className="block pl-10 pr-6 py-3 text-brand-ivory/70 text-[14px] hover:text-brand-ivory"
                      >
                        {child.label}
                      </a>
                    ))}
                    {/* Tabbed structure (Capabilities) — flatten to grouped lists */}
                    {link.tabs?.[0].groups.map((group) => (
                      <div key={group.label} className="pt-4 first:pt-0">
                        <div
                          className="pl-10 pr-6 text-[11px] uppercase tracking-[0.18em] font-semibold mb-1"
                          style={{ color: group.hex }}
                        >
                          {group.label}
                        </div>
                        {group.items.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            onClick={onClose}
                            className="block pl-10 pr-6 py-2 text-brand-ivory/70 text-[13.5px] hover:text-brand-ivory"
                          >
                            {item.label}
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-6">
          <a
            href="#enquiry"
            onClick={onClose}
            className="btn-primary w-full !py-3 text-[14px]"
          >
            Start your enquiry
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* --- Icons --- */
function Chevron({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
    >
      <path d="M3 5l3 3 3-3" />
    </svg>
  );
}
function ArrowOut() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 9l6-6M4 3h5v5" />
    </svg>
  );
}
function Hamburger() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}
function Close() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
