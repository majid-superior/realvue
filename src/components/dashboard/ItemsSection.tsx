import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { API_BASE_URL } from "../../services/authApi";
import { createItem, listItems } from "../../services/itemApi";
import type { BusinessItem } from "../../services/itemApi";

interface ItemsSectionProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

function resolveVideoUrl(videoUrl: string): string {
  if (/^https?:\/\//i.test(videoUrl)) return videoUrl;
  if (API_BASE_URL.startsWith("http")) {
    const apiOrigin = new URL(API_BASE_URL).origin;
    return `${apiOrigin}${videoUrl.startsWith("/") ? "" : "/"}${videoUrl}`;
  }
  return `${window.location.origin}${videoUrl.startsWith("/") ? "" : "/"}${videoUrl}`;
}

export function ItemsSection({ isOpen, onOpenChange }: ItemsSectionProps) {
  const [items, setItems] = useState<BusinessItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [video, setVideo] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [captureStatus, setCaptureStatus] = useState("");
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const playbackRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const countdownTimerRef = useRef<number | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadItems = useCallback(async function loadItems() {
    setItemsLoading(true);
    setItemsError(null);
    try {
      setItems(await listItems());
    } catch (error) {
      setItemsError(error instanceof Error ? error.message : "Unable to load items.");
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

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function clearTimers() {
    if (countdownTimerRef.current !== null) window.clearInterval(countdownTimerRef.current);
    if (autoStopTimerRef.current !== null) window.clearTimeout(autoStopTimerRef.current);
    countdownTimerRef.current = null;
    autoStopTimerRef.current = null;
  }

  useEffect(() => {
    return () => {
      clearTimers();
      stopStream();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
    };
  }, []);

  function clearRecordedVideo() {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl("");
    setVideo(null);
  }

  function finishRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  async function startRecording() {
    setVideoError(null);
    setCaptureStatus("");
    clearRecordedVideo();

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVideoError("Inline recording is unavailable in this browser.");
      fileInputRef.current?.click();
      return;
    }

    try {
      stopStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
        await liveVideoRef.current.play();
      }

      chunksRef.current = [];
      const preferredType = ["video/webm;codecs=vp9", "video/webm", "video/mp4"]
        .find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        clearTimers();
        setIsRecording(false);
        stopStream();
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || chunksRef.current[0]?.type || "video/webm",
        });
        if (blob.size === 0) {
          setVideoError("No video was recorded. Please try again.");
          return;
        }
        setVideo(blob);
        setVideoUrl(URL.createObjectURL(blob));
        setCaptureStatus("Video ready");
      };
      recorder.start();
      setIsRecording(true);
      setCountdown(10);
      countdownTimerRef.current = window.setInterval(() => {
        setCountdown((current) => (current > 1 ? current - 1 : 0));
      }, 1000);
      autoStopTimerRef.current = window.setTimeout(finishRecording, 10000);
    } catch (error) {
      stopStream();
      setVideoError(error instanceof Error ? error.message : "Unable to access the camera.");
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    clearRecordedVideo();
    setVideo(file);
    setVideoUrl(URL.createObjectURL(file));
    setCaptureStatus("Video ready");
  }

  function closeModal() {
    if (isRecording) finishRecording();
    clearTimers();
    stopStream();
    onOpenChange(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    setNameError(trimmedName ? null : "Item name is required.");
    setVideoError(video ? null : "Please record or select a video.");
    setSubmitError(null);
    if (!trimmedName || !video) return;

    setIsSubmitting(true);
    try {
      const created = await createItem(trimmedName, video);
      setItems((current) =>
        [created, ...current.filter((item) => item.id !== created.id)],
      );
      setSuccessMessage(`${trimmedName} was added successfully.`);
      setName("");
      clearRecordedVideo();
      onOpenChange(false);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to add item.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Items</h2>
          <p className="mt-1 text-sm text-slate-500">Videos submitted for 3D processing.</p>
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
                <th className="px-4 py-3">Video</th>
                <th className="px-4 py-3">Created</th>
                <th className="pl-4 py-3">3D status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 pr-4 font-medium">{item.name}</td>
                  <td className="px-4 py-4">
                    {item.videoUrl ? (
                      <video src={resolveVideoUrl(item.videoUrl)} controls preload="metadata" className="h-20 w-32 rounded-lg bg-slate-100" />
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
                  <p className="mt-1 text-sm text-slate-500">Record a short 10-second item video.</p>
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
                  Record a <strong>10-second video</strong> orbiting or capturing the item (for example, a burger, pizza, or cold drink) in good lighting. Keep the full item visible and move slowly.
                </div>

                {!videoUrl ? (
                  <div className="grid gap-3">
                    {isRecording && (
                      <div className="relative overflow-hidden rounded-lg bg-black">
                        <video ref={liveVideoRef} muted playsInline className="h-64 w-full object-contain" />
                        <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">0:{countdown.toString().padStart(2, "0")}</span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={() => void startRecording()} disabled={isRecording} className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
                        {isRecording ? "Recording..." : "Capture Video"}
                      </button>
                      {isRecording && <button type="button" onClick={finishRecording} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Stop Recording</button>}
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs text-slate-500">Or choose a video from your device:</p>
                      <input ref={fileInputRef} type="file" accept="video/*" capture="environment" onChange={handleFileChange} className="block w-full text-sm text-slate-600" />
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    <video ref={playbackRef} src={videoUrl} controls playsInline className="max-h-64 w-full rounded-lg bg-black" />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-emerald-600">{captureStatus}</span>
                      <button type="button" onClick={clearRecordedVideo} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Re-record</button>
                    </div>
                  </div>
                )}
                {videoError && <p className="text-sm text-red-600">{videoError}</p>}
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
