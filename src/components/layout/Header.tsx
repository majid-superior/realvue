import { Navbar } from "./Navbar";

interface HeaderProps {
  onNavigate?: (path: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  return <Navbar onNavigate={onNavigate} />;
}
