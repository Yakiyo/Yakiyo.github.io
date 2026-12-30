import type { ReactNode } from "react";
import { profile } from "../data";
import { ThemeToggle } from "./ThemeToggle";

/** The page width and header shared by every page. `nav` goes before the theme toggle. */
export function Layout({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[110rem] px-5 pb-10 md:px-8 xl:px-12">
      <header className="flex items-center justify-between py-5">
        <a href="/" className="font-display text-lg font-semibold">
          {profile.handle}
        </a>
        <nav className="flex items-center gap-5 text-sm text-soft">
          {nav}
          <ThemeToggle />
        </nav>
      </header>

      <main>{children}</main>
    </div>
  );
}
