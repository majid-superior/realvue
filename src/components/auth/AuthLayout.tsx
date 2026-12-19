import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  onNavigate,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="text-xl font-bold tracking-tight"
          >
            real<span className="text-orange-500">vue</span>
          </a>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Back to home
          </a>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
          </div>

          {children}

          <p className="mt-6 text-center text-sm text-slate-600">
            {footerText}{" "}
            <a
              href={footerLinkHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(footerLinkHref);
              }}
              className="font-semibold text-orange-500 hover:text-orange-600"
            >
              {footerLinkLabel}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
