"use client";

import Image from "next/image";

/* Footer — Genpact-style layout, dark surface that continues the
   NextSteps gradient (black → deep sapphire-ink → amethyst-ink) so the
   page winds down as one continuous dark chapter rather than cutting
   to a white footer.
   Row 1: large brand lockup on the left.
   Row 2: social icons (left cluster) + primary nav links (right cluster)
          on a single baseline.
   Row 3: copyright, far left.
   No service columns, no watermark — end-of-page utility strip. */

type Social = { label: string; href: string; icon: React.ReactNode };

const primary: { label: string; href: string }[] = [
  { label: "Contact us", href: "#enquiry" },
  { label: "Locations", href: "#locations" },
  { label: "Our Purpose", href: "#why" },
  { label: "Privacy", href: "#privacy" },
  { label: "Terms and conditions", href: "#terms" },
];

const socials: Social[] = [
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="w-full h-full">
        <path d="M20.45 3H3.55A1.55 1.55 0 0 0 2 4.56v14.88A1.55 1.55 0 0 0 3.55 21h16.9A1.55 1.55 0 0 0 22 19.44V4.56A1.55 1.55 0 0 0 20.45 3ZM8.12 18.34H5.56V9.75h2.56v8.59ZM6.84 8.6a1.49 1.49 0 1 1 0-2.98 1.49 1.49 0 0 1 0 2.98Zm11.5 9.74h-2.56v-4.18c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2v4.26H10.2V9.75h2.46v1.17h.03a2.69 2.69 0 0 1 2.42-1.33c2.6 0 3.08 1.71 3.08 3.94v4.81Z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="w-full h-full">
        <path d="M23.5 7.1a3 3 0 0 0-2.1-2.14C19.55 4.5 12 4.5 12 4.5s-7.55 0-9.4.46A3 3 0 0 0 .5 7.1 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.14C4.45 19.5 12 19.5 12 19.5s7.55 0 9.4-.46a3 3 0 0 0 2.1-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-4.9ZM9.75 15.5v-7l6.5 3.5-6.5 3.5Z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="w-full h-full">
        <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.22.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.05.41 2.22.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.22a3.7 3.7 0 0 1-.9 1.38 3.7 3.7 0 0 1-1.38.9c-.42.16-1.05.36-2.22.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.22-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.05-.41-2.22C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.22.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.05-.36 2.22-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.9 5.9 0 0 0-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.73 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84Zm0 10.16A4 4 0 1 1 16 12a4 4 0 0 1-4 4Zm6.4-11.85a1.44 1.44 0 1 0 1.44 1.44 1.44 1.44 0 0 0-1.44-1.44Z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="w-full h-full">
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="w-full h-full">
        <path d="M17.53 3H20.9l-7.36 8.41L22 21h-6.76l-5.3-6.56L3.84 21H.47l7.87-8.99L1 3h6.92l4.79 6.03L17.53 3Zm-2.37 15.86h1.87L7.03 5.04H5.03l10.13 13.82Z" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer
      className="relative pt-10 pb-6"
      style={{
        background: "#FFFFFF",
        color: "#0B1221",
      }}
    >
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Row 1 — oversized brand lockup, pushed to the page edge via
            a negative left margin so it hugs the gutter. Reserves the
            top band of the footer entirely for the mark. */}
        <div className="mb-10 lg:mb-14 -ml-4 lg:-ml-6">
          <Image
            src="/logo1.png"
            alt="Telesix Global"
            width={520}
            height={140}
            loading="eager"
            fetchPriority="high"
            className="h-20 lg:h-24 w-auto object-contain object-left"
          />
        </div>

        {/* Row 2 — socials cluster LEFT, primary nav cluster RIGHT, on
            one baseline (Genpact pattern). Collapses to a vertical
            stack below the lg breakpoint. */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <ul className="flex items-center gap-6">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  aria-label={s.label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-6 h-6 transition-opacity hover:opacity-70"
                  style={{ color: "#000000" }}
                >
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>

          <nav className="flex flex-wrap items-center gap-x-10 gap-y-3 text-[15px]">
            {primary.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "#0B1221" }}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Row 3 — copyright (left) + developer credit (right), same baseline. */}
        <div
          className="mt-5 flex items-center justify-between gap-4 text-[13px]"
          style={{ color: "#000000" }}
        >
          <div>Copyright © Telesix Global 2026. All rights reserved.</div>
          <div>
            Developed by{" "}
            <a
              href="https://www.nakshatranamahacreations.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-70 transition-opacity"
              style={{ color: "#000000" }}
            >
              Nakshatra Namaha Creations
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
