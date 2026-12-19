import { steps } from "../../data/landing";
import { Container } from "../../ui/Container";

export function HowItWorks() {
  return (
    <section id="how" className="py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold tracking-tight">
          How it works
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">
          Four simple steps from sign-up to AR.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-200 p-6"
            >
              <div className="text-sm font-bold text-orange-500">
                {step.number}
              </div>
              <h3 className="mt-2 font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
