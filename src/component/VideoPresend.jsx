import video1 from "../assets/video/video1.mp4";
import image1 from "../assets/image1.webp";

const video = {
  title: "شاهدي الجنية الطائرة أثناء اللعب",
  description: "اكتشفي كيف تحلّق اللعبة وتمنح صغيرتك لحظات مليئة بالمرح.",
  src: video1,
  poster: image1,
};

export default function VideoPresend() {
  return (
    <section className="reveal mx-auto w-full px-3 py-8 sm:px-6 sm:py-12 lg:py-16" aria-labelledby="video-presentation-title">
      <div className="mx-auto max-w-7xl">
      

        <div className="mx-auto max-w-3xl" dir="rtl">
          <article className="overflow-hidden rounded-3xl border border-pink-100 bg-white p-3 shadow-[0_16px_45px_rgba(190,24,93,.10)] sm:rounded-[2rem] sm:p-4">
            <div className="overflow-hidden rounded-2xl bg-rose-50 sm:rounded-3xl">
              <video
                className="aspect-video w-full object-contain"
                src={video.src}
                poster={video.poster}
                controls
                muted
                onVolumeChange={(event) => {
                  const player = event.currentTarget;
                  player.muted = true;
                  player.volume = 0;
                }}
                playsInline
                preload="none"
                aria-label={video.title}
              >
                متصفحك لا يدعم تشغيل الفيديو.
              </video>
            </div>
            <div className="px-1 pb-1 pt-4 text-right sm:px-2 sm:pt-5">
              <h3 className="text-lg font-black text-rose-950 sm:text-xl">{video.title}</h3>
              <p className="mt-2 text-sm leading-7 text-rose-900/75 sm:text-base">
                {video.description}
              </p>
            </div>
          </article>
        </div>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 text-center sm:mt-9 sm:flex-row">
          <a
            href="#order"
            className="inline-flex w-full items-center justify-center rounded-full bg-pink-600 px-7 py-3.5 text-base font-extrabold text-white shadow-lg shadow-pink-600/20 transition hover:-translate-y-0.5 hover:bg-pink-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 sm:w-auto"
          >
            اطلبيها الآن <span className="mr-2" aria-hidden="true">💖</span>
          </a>
        </div>
      </div>
    </section>
  );
}
