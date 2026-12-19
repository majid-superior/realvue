import { Button } from "../../ui/Button";
import { Container } from "../../ui/Container";

export function CtaBanner() {
  return (
    <section
      id="pricing"
      className="border-t border-slate-200 bg-slate-900 py-20 text-white"
    >
      <Container className="max-w-4xl text-center">
        <h2 className="text-3xl font-bold tracking-tight">
          One QR code. Your whole menu in AR.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">
          Start free, add your dishes and 3D models, and share your restaurant’s
          QR code today.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="#">Create your restaurant page</Button>
          <Button href="#" variant="ghost">
            Talk to us
          </Button>
        </div>
      </Container>
    </section>
  );
}
