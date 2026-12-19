import { useEffect, useState } from "react";
import { getPublicBusiness } from "../services/authApi";
import type { PublicBusiness } from "../types";

interface PublicBusinessPageProps {
  businessId: number;
  onNavigate: (path: string) => void;
}

export function PublicBusinessPage({ businessId, onNavigate }: PublicBusinessPageProps) {
  const [business, setBusiness] = useState<PublicBusiness | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    getPublicBusiness(businessId)
      .then((data) => {
        if (isCancelled) return;
        setBusiness(data);
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err instanceof Error ? err.message : "Business could not be found.",
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [businessId]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate("/");
          }}
          className="text-xl font-bold tracking-tight"
        >
          real<span className="text-orange-500">vue</span>
        </a>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:py-16">
        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            Loading business details...
          </div>
        ) : error || !business ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-slate-900">Business not found</h1>
            <p className="mt-2 text-sm text-slate-600">
              {error ?? "We could not find a business for this QR code."}
            </p>
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="mt-6 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Go to homepage
            </button>
          </div>
        ) : (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="border-b border-slate-100 pb-6">
              <p className="text-sm font-medium text-orange-600">Business profile</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                {business.businessName}
              </h1>
            </div>

            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-slate-500">Phone number</dt>
                <dd className="mt-1 font-medium">
                  {business.phoneNumber ? (
                    <a
                      href={`tel:${business.phoneNumber}`}
                      className="text-orange-600 hover:underline"
                    >
                      {business.phoneNumber}
                    </a>
                  ) : (
                    "Not provided"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Address</dt>
                <dd className="mt-1 font-medium">
                  {business.address || "Not provided"}
                </dd>
              </div>
            </dl>

            {business.qr && (
              <div className="mt-8 flex flex-col items-center border-t border-slate-100 pt-6">
                <img
                  src={business.qr}
                  alt={`${business.businessName} QR code`}
                  className="h-44 w-44 rounded-lg border border-slate-200 bg-white p-2"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Scan to share this business
                </p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
