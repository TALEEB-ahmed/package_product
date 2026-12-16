import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { originalUnitPrice, productGallery, unitPrice } from "../data/products";
import { fetchHeroImageRows, mergeHeroGallery } from "../data/heroGallery";

const ZOOM_FACTOR = 2.5;

export default function Hero() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [zoomPosition, setZoomPosition] = useState(null);
  const [gallery, setGallery] = useState(productGallery);
  const activeProduct = gallery[index];

  useEffect(() => {
    let active = true;

    const loadGallery = () => {
      fetchHeroImageRows()
        .then((rows) => {
          if (active && rows.length > 0) setGallery(mergeHeroGallery(rows));
        })
        .catch((error) => {
          console.error("Error loading hero gallery:", error);
        });
    };

    let idleHandle;
    let timeoutHandle;
    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(loadGallery, { timeout: 2500 });
    } else {
      timeoutHandle = window.setTimeout(loadGallery, 1200);
    }

    return () => {
      active = false;
      if (idleHandle != null) window.cancelIdleCallback(idleHandle);
      if (timeoutHandle != null) window.clearTimeout(timeoutHandle);
    };
  }, []);

  function moveGallery(step) {
    setIndex((currentIndex) =>
      (currentIndex + step + gallery.length) % gallery.length,
    );
    setZoomPosition(null);
  }

  function updateZoomPosition(event) {
    const image = event.currentTarget;
    if (!image.naturalWidth || !image.naturalHeight) return;

    const bounds = image.getBoundingClientRect();
    const imageScale = Math.min(
      bounds.width / image.naturalWidth,
      bounds.height / image.naturalHeight,
    );
    const imageWidth = image.naturalWidth * imageScale;
    const imageHeight = image.naturalHeight * imageScale;
    const imageLeft = bounds.left + (bounds.width - imageWidth) / 2;
    const imageTop = bounds.top + (bounds.height - imageHeight) / 2;
    const x = (event.clientX - imageLeft) / imageWidth;
    const y = (event.clientY - imageTop) / imageHeight;

    if (x < 0 || x > 1 || y < 0 || y > 1) {
      setZoomPosition(null);
      return;
    }

    setZoomPosition({ x, y });
  }

  return (
    <section id="top" className="reveal mx-auto w-full px-3 py-4 sm:px-6 sm:py-5 lg:py-10">
      <div
        className="relative isolate overflow-hidden rounded-3xl border border-zinc-200 bg-cover bg-center px-3 py-6 shadow-[0_24px_70px_rgba(0,0,0,.08)] sm:rounded-[2rem] sm:px-6 sm:py-8 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-10 lg:py-10"
        style={{
          backgroundImage: "linear-gradient(110deg, #fff 50%, #f4f4f5 100%)",
        }}
      >
        <div className="relative z-10 pb-8 lg:w-1/2">
          <div className="mx-auto w-full max-w-lg lg:mx-0">
            <div className="group/gallery relative h-[260px] w-full min-[380px]:h-[300px] sm:h-[420px] lg:h-[470px]">
              <div className="group relative h-full w-full overflow-hidden rounded-3xl border border-zinc-200 bg-white p-3 shadow-[0_18px_45px_rgba(0,0,0,.1)] transition-transform duration-300 hover:scale-[1.01] sm:rounded-[2rem] sm:p-4">
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-label={`تكبير صورة ${activeProduct.name}`}
                  className="flex h-full w-full cursor-zoom-in items-center justify-center"
                >
                  <picture>
                    {activeProduct.avif && (
                      <source srcSet={activeProduct.avif} type="image/avif" />
                    )}
                    <img
                      src={activeProduct.image}
                      alt={activeProduct.name}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      onPointerMove={updateZoomPosition}
                      onPointerLeave={() => setZoomPosition(null)}
                      className="h-full w-full object-contain"
                    />
                  </picture>
                </button>
                <button
                  type="button"
                  onClick={() => moveGallery(-1)}
                  aria-label="الصورة السابقة"
                  className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-blue-700 shadow-md transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 sm:left-4 sm:h-12 sm:w-12"
                >
                  <ChevronLeft aria-hidden="true" size={24} />
                </button>
                <button
                  type="button"
                  onClick={() => moveGallery(1)}
                  aria-label="الصورة التالية"
                  className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-blue-700 shadow-md transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 sm:right-4 sm:h-12 sm:w-12"
                >
                  <ChevronRight aria-hidden="true" size={24} />
                </button>
              </div>

              {zoomPosition && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[calc(100%+1rem)] top-1/2 z-30 hidden aspect-square w-[min(42vw,32rem)] -translate-y-1/2 overflow-hidden rounded-xl border border-zinc-200 bg-white lg:block"
                >
                  <img
                    src={activeProduct.image}
                    alt=""
                    decoding="async"
                    draggable="false"
                    className="absolute max-w-none select-none"
                    style={{
                      width: `${ZOOM_FACTOR * 100}%`,
                      height: `${ZOOM_FACTOR * 100}%`,
                      left: `${Math.max(
                        100 - ZOOM_FACTOR * 100,
                        Math.min(0, 50 - zoomPosition.x * ZOOM_FACTOR * 100),
                      )}%`,
                      top: `${Math.max(
                        100 - ZOOM_FACTOR * 100,
                        Math.min(0, 50 - zoomPosition.y * ZOOM_FACTOR * 100),
                      )}%`,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto mt-3 grid max-w-lg grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3" aria-label="صور المنتجات">
            {gallery.map((product, slideIndex) => (
              <button
                key={product.id}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={`عرض صورة ${product.name}`}
                aria-pressed={index === slideIndex}
                className={`aspect-square min-w-0 overflow-hidden rounded-xl border-2 bg-white p-1.5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 sm:rounded-2xl sm:p-2 ${
                  index === slideIndex
                    ? "border-blue-700 ring-2 ring-blue-200"
                    : "border-white/90"
                }`}
              >
                <img
                  src={product.thumbnail}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full rounded-lg object-contain"
                />
              </button>
            ))}
          </div>
        </div>

        {open && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeProduct.name}
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق الصورة"
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center border border-white/40 text-2xl text-white hover:bg-white hover:text-black"
            >
              ×
            </button>
            <img
              src={activeProduct.image}
              alt={activeProduct.name}
              decoding="async"
              className="max-h-[85vh] max-w-full object-contain"
            />
          </div>
        )}

        <div className="relative z-10 flex flex-col justify-center text-right lg:w-1/2" dir="rtl">
          {/* <p className="mb-4 text-sm font-bold uppercase tracking-[.16em] text-zinc-500">العاب اطفال</p> */}
          <h1 className="text-3xl font-black leading-tight text-zinc-950 sm:text-5xl xl:text-6xl">
            حقيبة ألعاب
            <span className="mt-1 block text-zinc-500">للتعلم والمرح</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-zinc-600 sm:text-lg">
            كل ما يحتاجه الطفل كي يمرن عقله
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-zinc-500">سعر الحقيبة</span>
              <span className="font-black leading-none text-blue-800" dir="rtl">
                <span className="text-4xl sm:text-5xl xl:text-6xl">{unitPrice.toLocaleString("fr-DZ")}</span>
                <span className="mr-2 text-xl sm:text-2xl">دج</span>
              </span>
            </div>
            <div className="flex flex-col gap-1 pb-1">
              <span className="text-lg font-semibold text-zinc-400 line-through decoration-2 sm:text-xl">
                {originalUnitPrice.toLocaleString("fr-DZ")} دج
              </span>
              {/* <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 ring-1 ring-blue-100"> */}
                {/* وفر {(originalUnitPrice - unitPrice).toLocaleString("fr-DZ")} دج */}
              {/* </span> */}
            </div>
          </div>

          <a href="#order" className="mt-7 inline-flex min-h-12 w-fit items-center justify-center bg-blue-700 px-7 text-base font-bold text-white transition-colors hover:bg-blue-800">
            اطلب المجموعة
          </a>

        
        </div>
      </div>
    </section>
  );
}
