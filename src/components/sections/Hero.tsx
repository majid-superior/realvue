import { Button } from "../../ui/Button";
import { Container } from "../../ui/Container";

export function Hero() {
  return (
    <section className="pb-20 pt-16 md:pt-24">
      <Container>
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-orange-600">
              AR menus for restaurants
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Let customers see your dishes in{" "}
              <span className="text-orange-500">3D &amp; AR</span> before they
              order.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-600">
              realvue turns your menu into an interactive 3D experience.
              Register your restaurant, upload 3D models for your dishes, and
              share a single QR code — your customers scan it and see every item
              in augmented reality.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="#">Register your restaurant</Button>
              <Button href="#how" variant="secondary">
                See how it works
              </Button>
            </div>
          </div>

          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br from-orange-50 via-white to-slate-100 ring-1 ring-slate-200">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-3xl shadow-lg">
          🍜
        </div>
        <p className="mt-4 text-sm font-medium text-slate-500">
          Your dish, rendered in 3D
        </p>
      </div>
      <div className="absolute bottom-4 right-4 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-md ring-1 ring-slate-200">
        AR · Live preview
      </div>
    </div>
  );
}
