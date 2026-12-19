import { features } from "../../data/landing";
import { Container } from "../../ui/Container";

export function Features() {
  return (
    <section
      id="features"
      className="border-t border-slate-200 bg-slate-50 py-20"
    >
      <Container>
        <h2 className="text-center text-3xl font-bold tracking-tight">
          Everything your menu needs
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">
          From 3D uploads to QR sharing — realvue handles the whole pipeline.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
