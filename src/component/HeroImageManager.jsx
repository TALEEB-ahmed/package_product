import { useEffect, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, Upload } from "lucide-react";
import { supabase } from "../supabaseClient";
import { productGallery } from "../data/products";
import {
  fetchHeroImageRows,
  getHeroImageUrl,
  HERO_IMAGES_BUCKET,
} from "../data/heroGallery";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function optimizeImage(file, maxDimension, quality) {
  if (!IMAGE_TYPES.has(file.type)) {
    throw new Error("اختر صورة بصيغة JPG أو PNG أو WebP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("يجب أن يكون حجم الصورة أقل من 10 ميغابايت.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("تعذر تجهيز الصورة للرفع.");

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("تعذر ضغط الصورة."));
        },
        "image/webp",
        quality,
      );
    });
  } finally {
    bitmap.close();
  }
}

function createGalleryImages(rows) {
  const imagesBySlot = new Map(rows.map((row) => [Number(row.sort_order), row]));
  const defaults = productGallery.map((image, slot) => {
    const storedImage = imagesBySlot.get(slot);
    return {
      id: storedImage?.id ?? `default-${slot}`,
      name: storedImage?.name ?? image.name,
      image: storedImage ? getHeroImageUrl(storedImage.storage_path) : image.image,
      slot,
      storedImage,
      isDefault: true,
    };
  });
  const additions = rows
    .filter((row) => Number(row.sort_order) >= productGallery.length)
    .map((row) => ({
      id: row.id,
      name: row.name,
      image: getHeroImageUrl(row.storage_path),
      slot: Number(row.sort_order),
      storedImage: row,
      isDefault: false,
    }));

  return [...defaults, ...additions];
}

export default function HeroImageManager() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    fetchHeroImageRows()
      .then((rows) => {
        if (active) setImages(rows);
      })
      .catch((error) => {
        console.error("Error loading hero images:", error);
        if (active) {
          setErrorMessage(
            error?.code === "PGRST205"
              ? "جدول hero_images غير موجود في Supabase. شغّل ملف الترحيل الخاص بمعرض الصور ثم أعد تحميل الصفحة."
              : "تعذر تحميل معرض الصور. تحقق من اتصال Supabase وصلاحيات القراءة.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function uploadImage(file, slot = null) {
    if (!file || busy) return;

    setBusy(true);
    setErrorMessage("");
    setNotice("");
    const existing = slot == null
      ? null
      : images.find((image) => Number(image.sort_order) === slot);
    const nextSlot = slot ?? Math.max(
      productGallery.length - 1,
      ...images.map((image) => Number(image.sort_order)),
    ) + 1;
    const fileId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `hero_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const paths = {
      image: `${fileId}.webp`,
      thumbnail: `${fileId}-thumb.webp`,
    };
    const uploadedPaths = [];
    const storage = supabase.storage.from(HERO_IMAGES_BUCKET);

    try {
      const [imageBlob, thumbnailBlob] = await Promise.all([
        optimizeImage(file, 1400, 0.82),
        optimizeImage(file, 192, 0.72),
      ]);

      for (const [path, blob] of [
        [paths.image, imageBlob],
        [paths.thumbnail, thumbnailBlob],
      ]) {
        const { error } = await storage.upload(path, blob, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        });
        if (error) throw error;
        uploadedPaths.push(path);
      }

      const record = {
        name: file.name.replace(/\.[^.]+$/, "").slice(0, 255) || "صورة المنتج",
        storage_path: paths.image,
        thumbnail_path: paths.thumbnail,
        sort_order: nextSlot,
      };
      const result = existing
        ? await supabase
            .from("hero_images")
            .update(record)
            .eq("id", existing.id)
            .select("id, name, storage_path, thumbnail_path, sort_order, created_at")
            .single()
        : await supabase
            .from("hero_images")
            .insert(record)
            .select("id, name, storage_path, thumbnail_path, sort_order, created_at")
            .single();

      if (result.error) throw result.error;

      setImages((current) =>
        [...current.filter((image) => image.id !== existing?.id), result.data]
          .sort((left, right) => left.sort_order - right.sort_order),
      );

      if (existing) {
        const oldPaths = [existing.storage_path, existing.thumbnail_path].filter(Boolean);
        const { error: cleanupError } = await storage.remove(oldPaths);
        if (cleanupError) {
          console.error("Could not remove replaced hero image files:", cleanupError);
          setNotice("تم تغيير الصورة، لكن تعذر حذف النسخة القديمة من التخزين.");
        } else {
          setNotice("تم تغيير الصورة بنجاح.");
        }
      } else {
        setNotice("تمت إضافة الصورة إلى المعرض.");
      }
    } catch (error) {
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await storage.remove(uploadedPaths);
        if (cleanupError) {
          console.error("Could not remove unreferenced hero image files:", cleanupError);
        }
      }
      console.error("Hero image upload failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "تعذر رفع الصورة. حاول مجددًا.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeImage(image) {
    if (!image.storedImage || busy) return;
    const message = image.isDefault
      ? "استعادة الصورة الأصلية لهذا الموضع؟"
      : "حذف هذه الصورة من المعرض؟";
    if (!window.confirm(message)) return;

    setBusy(true);
    setErrorMessage("");
    setNotice("");
    const storedImage = image.storedImage;
    try {
      const { error } = await supabase
        .from("hero_images")
        .delete()
        .eq("id", storedImage.id);
      if (error) throw error;

      setImages((current) => current.filter((item) => item.id !== storedImage.id));
      const paths = [storedImage.storage_path, storedImage.thumbnail_path].filter(Boolean);
      const { error: storageError } = await supabase
        .storage
        .from(HERO_IMAGES_BUCKET)
        .remove(paths);
      if (storageError) {
        console.error("Could not delete removed hero image files:", storageError);
        setNotice("تمت إزالة الصورة من المعرض، لكن تعذر حذف الملف من التخزين.");
      } else {
        setNotice(image.isDefault ? "تمت استعادة الصورة الأصلية." : "تم حذف الصورة.");
      }
    } catch (error) {
      console.error("Hero image removal failed:", error);
      setErrorMessage("تعذر حذف الصورة. حاول مجددًا.");
    } finally {
      setBusy(false);
    }
  }

  const galleryImages = createGalleryImages(images);

  return (
    <section
      className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-300/40 sm:p-6"
      dir="rtl"
    >
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">إدارة صور الواجهة</h2>
          <p className="mt-1 text-sm text-slate-500">
            أضف صورًا إلى المعرض أو استبدل الصور الحالية دون تعديل ملفات الموقع.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 has-[:disabled]:cursor-wait has-[:disabled]:opacity-60">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <ImagePlus size={17} />}
          إضافة صورة
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy || loading || Boolean(errorMessage)}
            className="sr-only"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) uploadImage(file);
            }}
          />
        </label>
      </header>

      {loading && (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600" role="status">
          جاري تحميل الصور...
        </p>
      )}
      {errorMessage && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700" role="alert">
          {errorMessage}
        </p>
      )}
      {notice && (
        <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700" role="status">
          {notice}
        </p>
      )}

      {!loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {galleryImages.map((image) => (
            <article
              key={image.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <img
                src={image.image}
                alt={image.name}
                loading="lazy"
                className="aspect-square w-full bg-white object-contain p-2"
              />
              <div className="space-y-2 p-2">
                <p className="truncate text-xs font-semibold text-slate-700" title={image.name}>
                  {image.name}
                </p>
                <label className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 has-[:disabled]:cursor-wait has-[:disabled]:opacity-60">
                  <Upload size={14} />
                  استبدال الصورة
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy || Boolean(errorMessage)}
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (file) uploadImage(file, image.slot);
                    }}
                  />
                </label>
                {image.storedImage && (
                  <button
                    type="button"
                    disabled={busy || Boolean(errorMessage)}
                    onClick={() => removeImage(image)}
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-60"
                  >
                    <RotateCcw size={14} />
                    {image.isDefault ? "استعادة الأصلية" : "حذف"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-500">
        تُضغط الصور تلقائيًا إلى WebP قبل رفعها. الحد الأقصى لحجم الملف الأصلي 10 ميغابايت.
      </p>
    </section>
  );
}
