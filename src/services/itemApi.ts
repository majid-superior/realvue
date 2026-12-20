import { request } from "./authApi";

export interface BusinessItem {
  id: number;
  businessId: number;
  name: string;
  imageUrl: string;
  imagePath: string;
  imageMimeType: string | null;
  imageSizeBytes: number | null;
  modelGenerationStatus: string;
  createdAt: string;
  updatedAt: string;
}

export async function listItems(): Promise<BusinessItem[]> {
  const data = await request<{ items?: BusinessItem[] } | BusinessItem[]>("/business/items");
  return Array.isArray(data) ? data : data.items ?? [];
}

export async function createItem(name: string, image: File): Promise<BusinessItem> {
  const formData = new FormData();
  formData.append("name", name);
  formData.append(
    "image",
    image,
    image.name || "item-image",
  );

  const data = await request<{ item?: BusinessItem } | BusinessItem>("/business/item", {
    method: "POST",
    body: formData,
  });
  return "item" in data && data.item ? data.item : data as BusinessItem;
}
