import { request } from "./authApi";

export interface BusinessItem {
  id: number;
  businessId: number;
  name: string;
  videoUrl: string;
  videoPath: string;
  videoMimeType: string | null;
  videoSizeBytes: number | null;
  videoDurationMs: number | null;
  modelGenerationStatus: string;
  createdAt: string;
  updatedAt: string;
}

export async function listItems(): Promise<BusinessItem[]> {
  const data = await request<{ items?: BusinessItem[] } | BusinessItem[]>("/business/items");
  return Array.isArray(data) ? data : data.items ?? [];
}

export async function createItem(name: string, video: Blob): Promise<BusinessItem> {
  const formData = new FormData();
  formData.append("name", name);
  formData.append(
    "video",
    video,
    video.type.includes("webm") ? "item-video.webm" : "item-video.mp4",
  );

  const data = await request<{ item?: BusinessItem } | BusinessItem>("/business/item", {
    method: "POST",
    body: formData,
  });
  return "item" in data && data.item ? data.item : data as BusinessItem;
}
