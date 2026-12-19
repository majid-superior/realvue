import type { MouseEvent } from "react";
import { navLinks } from "../../data/landing";
import { Container } from "../../ui/Container";

interface NavbarProps {
  onNavigate?: (path: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  function handleRouteClick(event: MouseEvent<HTMLAnchorElement>, path: string) {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur">
      <Container>
        <nav className="flex items-center justify-between py-4">
          <a
            href="/"
            onClick={(e) => handleRouteClick(e, "/")}
            className="text-xl font-bold tracking-tight"
          >
            real<span className="text-orange-500">vue</span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-slate-900"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/login"
              onClick={(e) => handleRouteClick(e, "/login")}
              className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:block"
            >
              Log in
            </a>
            <a
              href="/register"
              onClick={(e) => handleRouteClick(e, "/register")}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Get started
            </a>
          </div>
        </nav>
      </Container>
    </header>
  );
}
