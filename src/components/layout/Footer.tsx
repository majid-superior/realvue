import { Container } from "../../ui/Container";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 py-8">
      <Container className="flex flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
        <span>© {new Date().getFullYear()} realvue. All rights reserved.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-slate-900">
            Privacy
          </a>
          <a href="#" className="hover:text-slate-900">
            Terms
          </a>
          <a href="#" className="hover:text-slate-900">
            Contact
          </a>
        </div>
      </Container>
    </footer>
  );
}
