"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const items = [
  { label: "About", href: "/about" },
  { label: "Writing", href: "/posts" },
  { label: "Books", href: "/books" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [past, setPast] = useState(false);

  // Once the painting has scrolled away, the menu gets a solid bar so text never runs under it.
  useEffect(() => {
    const update = () => {
      const band = document.querySelector<HTMLElement>(".band, .strip");
      setPast(!!band && window.scrollY > band.offsetHeight - 70);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <header className={past ? "top past" : "top"}>
      <Link href="/">Dillon Laird</Link>
      <nav aria-label="Main">
        {items.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname?.startsWith(href) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
