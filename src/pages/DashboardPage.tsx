import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import {
  describeCaughtError,
  getBusiness,
  setAuthToken,
  updateBusiness,
} from "../services/authApi";
import type { AuthUser, PublicBusiness, UpdateBusinessPayload } from "../types";
import { ItemsSection } from "../components/dashboard/ItemsSection";

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

function getStoredUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem("auth_user");
    return stored ? (JSON.parse(stored) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const displayName = user?.name;
  const businessId = user?.business?.id ?? user?.businessId;
  const publicBusinessPath = businessId ? `/business/${businessId}` : "";
  const publicBusinessUrl =
    publicBusinessPath && typeof window !== "undefined"
      ? `${window.location.origin}${publicBusinessPath}`
      : "";

  // Always fetch the latest business data from server on mount
  useEffect(() => {
    let isCancelled = false;
    const currentUser = getStoredUser();
    if (!currentUser) return;

    getBusiness()
      .then((fetchedBusiness: PublicBusiness) => {
        if (
          isCancelled ||
          !fetchedBusiness ||
          typeof fetchedBusiness !== "object" ||
          !("businessName" in fetchedBusiness)
        ) {
          return;
        }
        setUser((prevUser) => {
          const baseUser = prevUser ?? currentUser;
          const mergedBusiness: PublicBusiness = {
            ...baseUser.business,
            ...fetchedBusiness,
          };
          const updatedUser: AuthUser = {
            ...baseUser,
            businessId: mergedBusiness.id ?? baseUser.businessId,
            business: mergedBusiness,
          };
          localStorage.setItem("auth_user", JSON.stringify(updatedUser));
          return updatedUser;
        });
      })
      .catch((err) => {
        setLoadError(describeCaughtError(err, "Unable to load the business profile"));
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  function openEditor() {
    setError(null);
    setBusinessName(user?.business?.businessName || "");
    setBusinessAddress(user?.business?.address || "");
    setBusinessPhone(user?.business?.phoneNumber || "");
    setIsEditing(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    setError(null);
    setIsSaving(true);

    const trimmedName = businessName.trim();
    const trimmedAddress = businessAddress.trim();
    const trimmedPhone = businessPhone.trim();

    const payload: UpdateBusinessPayload = {
      businessName: trimmedName,
      address: trimmedAddress || undefined,
      phoneNumber: trimmedPhone || undefined,
    };

    try {
      const fetchedBusiness = await updateBusiness(payload);
      const hasBusinessFields =
        fetchedBusiness &&
        typeof fetchedBusiness === "object" &&
        "businessName" in fetchedBusiness &&
        typeof fetchedBusiness.businessName === "string";

      const mergedBusiness: PublicBusiness = {
        ...user.business,
        ...(hasBusinessFields
          ? fetchedBusiness
          : {
              businessName: trimmedName,
              address: trimmedAddress || null,
              phoneNumber: trimmedPhone || null,
            }),
      };

      const updatedUser: AuthUser = {
        ...user,
        businessId: mergedBusiness.id ?? user.businessId,
        business: mergedBusiness,
      };
      setUser(updatedUser);
      setBusinessName(mergedBusiness.businessName);
      setBusinessAddress(mergedBusiness.address || "");
      setBusinessPhone(mergedBusiness.phoneNumber || "");
      localStorage.setItem("auth_user", JSON.stringify(updatedUser));
      setIsEditing(false);
    } catch (err) {
      setError(describeCaughtError(err, "Unable to save business profile"));
    } finally {
      setIsSaving(false);
    }
  }

  function handleCopyLink() {
    if (!publicBusinessUrl || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(publicBusinessUrl)
      .then(() => {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
      })
      .catch((err) => {
        console.error("Failed to copy link:", err);
      });
  }

  function handleDownloadQr() {
    const qrDataUrl = user?.business?.qr;
    if (!qrDataUrl) return;
    const safeName = (user?.business?.businessName || "business")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${safeName || "business"}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleLogout() {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setAuthToken(null);
    onNavigate("/");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
          <div className="flex h-20 items-center border-b border-slate-200 px-6">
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
          </div>
          <nav className="space-y-1 p-4">
            <a href="/dashboard" className="block rounded-lg bg-orange-50 px-3 py-2.5 text-sm font-semibold text-orange-600">
              Overview
            </a>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
            <div>
              <p className="text-sm text-slate-500">Dashboard</p>
              {user?.business?.businessName && (
                <p className="font-semibold">{user.business.businessName}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {displayName && (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-600">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <button type="button" onClick={handleLogout} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Log out
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8">
            <div className="mx-auto max-w-6xl">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold sm:text-3xl">
                    {displayName ? `Welcome back, ${displayName}` : "Dashboard"}
                  </h1>
                  {user?.business?.businessName && (
                    <p className="mt-1 text-slate-600">{user.business.businessName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddItemOpen(true)}
                  className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Add Item
                </button>
              </div>

              {loadError && (
                <div
                  role="alert"
                  className="mb-6 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {loadError}
                </div>
              )}

              <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">Business profile</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage your single business profile.
                    </p>
                  </div>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={openEditor}
                      className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={handleSave} className="mt-6 grid gap-4">
                    {error && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                      >
                        {error}
                      </div>
                    )}
                    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                      Business name
                      <input
                        required
                        value={businessName}
                        onChange={(event) => setBusinessName(event.target.value)}
                        className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-normal focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                      Address
                      <input
                        value={businessAddress}
                        onChange={(event) => setBusinessAddress(event.target.value)}
                        className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-normal focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                      Phone number
                      <input
                        type="tel"
                        value={businessPhone}
                        onChange={(event) => setBusinessPhone(event.target.value)}
                        className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-normal focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                      />
                    </label>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSaving ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => {
                          setError(null);
                          setIsEditing(false);
                        }}
                        className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm text-slate-500">Business name</dt>
                      <dd className="mt-1 font-medium">
                        {user?.business?.businessName || "Not provided"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-slate-500">Phone number</dt>
                      <dd className="mt-1 font-medium">
                        {user?.business?.phoneNumber || "Not provided"}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-sm text-slate-500">Address</dt>
                      <dd className="mt-1 font-medium">
                        {user?.business?.address || "Not provided"}
                      </dd>
                    </div>
                  </dl>
                )}
              </section>

              <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold">Business QR code</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Share or print this QR code so customers can scan and view your business profile from any mobile QR app.
                    </p>
                    {publicBusinessUrl && (
                      <p className="mt-3 break-all rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">
                        {publicBusinessUrl}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-3">
                      {user?.business?.qr && (
                        <button
                          type="button"
                          onClick={handleDownloadQr}
                          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                        >
                          Download QR
                        </button>
                      )}
                      {publicBusinessUrl && (
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {copiedLink ? "Copied!" : "Copy link"}
                        </button>
                      )}
                      {publicBusinessPath && (
                        <a
                          href={publicBusinessPath}
                          onClick={(event) => {
                            event.preventDefault();
                            onNavigate(publicBusinessPath);
                          }}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Open public page
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-center">
                    {user?.business?.qr ? (
                      <img
                        src={user.business.qr}
                        alt={`${user.business.businessName || "Business"} QR code`}
                        className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2"
                      />
                    ) : (
                      <div className="flex h-44 w-44 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-xs text-slate-500">
                        QR code is not available yet.
                      </div>
                    )}
                  </div>
                </div>
              </section>
              <ItemsSection
                isOpen={isAddItemOpen}
                onOpenChange={setIsAddItemOpen}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
