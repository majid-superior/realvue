import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps {
  children: ReactNode;
  href?: string;
  variant?: ButtonVariant;
  className?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-orange-500 text-white hover:bg-orange-600",
  secondary: "border border-slate-300 text-slate-700 hover:bg-slate-50",
  ghost: "border border-white/20 text-white hover:bg-white/10",
};

export function Button({
  children,
  href = "#",
  variant = "primary",
  className = "",
}: ButtonProps) {
  return (
    <a
      href={href}
      className={`rounded-lg px-6 py-3 text-sm font-semibold transition ${variantClasses[variant]} ${className}`}
    >
      {children}
    </a>
  );
}
