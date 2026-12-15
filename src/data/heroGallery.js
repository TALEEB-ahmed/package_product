import { supabase } from "../supabaseClient";
import { productGallery } from "./products";

export const HERO_IMAGES_BUCKET = "image images";

export async function fetchHeroImageRows() {
  const { data, error } = await supabase
    .from("hero_images")
    .select("id, name, storage_path, thumbnail_path, sort_order, created_at")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export function getHeroImageUrl(path) {
  return supabase.storage.from(HERO_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl;
}

function mapStoredImage(row) {
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    image: getHeroImageUrl(row.storage_path),
    thumbnail: getHeroImageUrl(row.thumbnail_path || row.storage_path),
  };
}

export function mergeHeroGallery(rows) {
  const imagesBySlot = new Map(
    rows.map((row) => [Number(row.sort_order), row]),
  );
  const defaults = productGallery.map(
    (image, slot) => mapStoredImage(imagesBySlot.get(slot)) ?? image,
  );
  const additions = rows
    .filter((row) => Number(row.sort_order) >= productGallery.length)
    .map(mapStoredImage);

  return [...defaults, ...additions];
}
