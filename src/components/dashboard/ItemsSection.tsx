import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { API_BASE_URL, describeCaughtError } from "../../services/authApi";
import { createItem, listItems } from "../../services/itemApi";
import type { BusinessItem } from "../../services/itemApi";

interface ItemsSectionProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

function resolveImageUrl(imageUrl: string): string {
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  if (API_BASE_URL.startsWith("http")) {
    const apiOrigin = new URL(API_BASE_URL).origin;
    return `${apiOrigin}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  }
  return `${window.location.origin}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

export function ItemsSection({ isOpen, onOpenChange }: ItemsSectionProps) {
  const [items, setItems] = useState<BusinessItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadItems = useCallback(async function loadItems() {
    setItemsLoading(true);
    setItemsError(null);
    try {
      setItems(await listItems());
    } catch (error) {
      setItemsError(describeCaughtError(error, "Unable to load items"));
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadItems();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadItems]);


  function clearImage() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl("");
    setImage(null);
  }

  async function startCameraCapture() {
    clearImage();
    setImageError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setImageError("Camera access is unavailable in this browser.");
      fileInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const track = stream.getVideoTracks()[0];
      const imageCapture = new ImageCapture(track);

      try {
        const bitmap = await imageCapture.takePhoto();
        track.stop();
        stream.getTracks().forEach((t) => t.stop());

        const blob = await new Response(bitmap).blob();
        const file = new File([blob], `captured-image-${Date.now()}.jpg`, { type: blob.type || "image/jpeg" });

        setImage(file);
        setImageUrl(URL.createObjectURL(file));
      } catch {
        track.stop();
        stream.getTracks().forEach((t) => t.stop());
        setImageError("Failed to capture image from camera.");
      }
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Unable to access the camera.");
    }
  }
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Please select an image file.");
      return;
    }
    clearImage();
    setImage(file);
    setImageUrl(URL.createObjectURL(file));
    setImageError(null);
  }
  function closeModal() {
    clearImage();
    onOpenChange(false);
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    setNameError(trimmedName ? null : "Item name is required.");
    setImageError(image ? null : "Please capture or select an image.");
    setSubmitError(null);
    if (!trimmedName || !image) return;

    setIsSubmitting(true);
    try {
      const created = await createItem(trimmedName, image);
      setItems((current) =>
        [created, ...current.filter((item) => item.id !== created.id)],
      );
      setSuccessMessage(`${trimmedName} was added successfully.`);
      setName("");
      clearImage();
      onOpenChange(false);
    } catch (error) {
      setSubmitError(describeCaughtError(error, "Unable to add item"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Items</h2>
          <p className="mt-1 text-sm text-slate-500">Images used for 3D model generation.</p>
        </div>
        <button type="button" onClick={() => onOpenChange(true)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Add Item
        </button>
      </div>

      {successMessage && (
        <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="mt-5 overflow-x-auto">
        {itemsLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading items...</p>
        ) : itemsError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {itemsError} <button type="button" onClick={() => void loadItems()} className="ml-2 font-semibold underline">Retry</button>
          </div>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No items yet. Add your first item.</p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 pr-4">Item name</th>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Created</th>
                <th className="pl-4 py-3">3D status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 pr-4 font-medium">{item.name}</td>
                  <td className="px-4 py-4">
                    {item.imageUrl ? (
                      <img src={resolveImageUrl(item.imageUrl)} alt={`${item.name} preview`} className="h-20 w-32 rounded-lg bg-slate-100 object-cover" />
                    ) : "No preview"}
                  </td>
                  <td className="px-4 py-4 text-slate-600">{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td className="pl-4 py-4 text-slate-600">{item.modelGenerationStatus || "Pending"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
          <div role="dialog" aria-modal="true" aria-labelledby="add-item-title" className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
            <form onSubmit={handleSubmit}>
              <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                <div>
                  <h2 id="add-item-title" className="text-lg font-semibold">Add Item</h2>
                  <p className="mt-1 text-sm text-slate-500">Capture or upload an item photo for 3D model generation.</p>
                </div>
                <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-700" aria-label="Close">×</button>
              </div>
              <div className="grid gap-5 px-6 py-5">
                {submitError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{submitError}</div>}
                <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                  Item Name
                  <input value={name} onChange={(event) => { setName(event.target.value); if (nameError) setNameError(null); }} required className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-normal focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" />
                </label>
                {nameError && <p className="-mt-4 text-sm text-red-600">{nameError}</p>}

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Capture a clear, well-lit photo of your item (for example, a burger, pizza, or cold drink) against a clean background. Keep the full item visible.
                </div>

                {!imageUrl ? (
                  <div className="grid gap-3">
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={() => void startCameraCapture()} className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                        Capture Photo
                      </button>
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs text-slate-500">Or choose an image from your device:</p>
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-slate-600" />
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    <img src={imageUrl} alt="Item preview" className="max-h-64 w-full rounded-lg bg-black object-contain" />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-emerald-600">Image ready</span>
                      <button type="button" onClick={clearImage} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Re-capture</button>
                    </div>
                  </div>
                )}
                {imageError && <p className="text-sm text-red-600">{imageError}</p>}
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
                <button type="button" onClick={closeModal} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
                  {isSubmitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
