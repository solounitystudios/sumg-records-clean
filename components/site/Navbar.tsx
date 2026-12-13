"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navigation = [
  { label: "Artists", href: "/artists" },
  { label: "Releases", href: "/releases" },
  { label: "News", href: "/news" },
  { label: "About", href: "/about" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const viewport = matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (viewport.matches) setOpen(false); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target) && !toggle.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    viewport.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      viewport.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  return <header className="sumg-public-nav fixed inset-x-0 top-0 z-50">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
      <a href="/" aria-label="SUMG Records home" className="sumg-site-focus inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap font-black tracking-[.12em]">
        SUMG <span className="text-xs font-semibold tracking-[.15em] text-[#d5b799]">RECORDS</span>
      </a>
      <nav aria-label="Main navigation" className="hidden min-w-0 items-center gap-6 md:flex lg:gap-10">
        {navigation.map((link) => (
          <a key={link.href} href={link.href} aria-current={active(link.href) ? "page" : undefined} className="sumg-site-focus inline-flex min-h-11 items-center text-sm font-semibold hover:text-[#f7cc94]">{link.label}</a>
        ))}
      </nav>
      <div className="flex shrink-0 items-center gap-2">
        <a href="/releases" className="sumg-site-focus inline-flex min-h-11 items-center justify-center bg-[#f3d8b0] px-3.5 text-sm font-bold text-[#1c130e] hover:bg-[#fcebd3] sm:px-5">Listen</a>
        <button ref={toggle} type="button" className="sumg-site-focus inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-sm font-semibold md:hidden" aria-expanded={open} aria-controls="sumg-mobile-nav" onClick={() => setOpen(v => !v)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </div>
    <nav id="sumg-mobile-nav" ref={panel} aria-label="Mobile navigation" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-auto border-t border-[#b0906c]/25 bg-[#130f0e] px-4 pb-4 md:hidden">
      {navigation.map((link) => (
        <a key={link.href} href={link.href} aria-current={active(link.href) ? "page" : undefined} onClick={() => setOpen(false)} className="sumg-site-focus flex min-h-12 items-center border-b border-[#b0906c]/25 px-2 text-base font-semibold">{link.label}</a>
      ))}
    </nav>
  </header>;
}
