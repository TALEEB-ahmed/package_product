export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="reveal relative w-full overflow-hidden border-t border-zinc-800 bg-black px-4 py-10 text-white sm:px-6 sm:py-14 lg:px-16">
      <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-pink-500/10 blur-3xl" />
      
      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
        
        <div className="flex min-w-0 flex-col gap-3 text-right" dir="rtl">
          <span className="text-sm font-bold tracking-wide text-pink-400">العاب اطفال</span>
          <h2 className="text-2xl font-bold tracking-wide text-white lg:text-3xl">شاركنا رأيك</h2>
          <p className="max-w-sm text-sm leading-relaxed text-gray-300 lg:text-base">
            نسعى دائماً لتحسين تجربتكم. .
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-300">
            <span className="font-semibold text-pink-400">العنوان:</span>
            <span>الجزائر، باب الزوار</span>
          <p>راسلنا على الرقم : 0797932027</p>
          </div>
        </div>

          


      </div>

      <div className="relative mx-auto mt-10 max-w-7xl border-t borde r-white/10 pt-6 text-center text-xs text-gray-400 sm:mt-12 lg:text-sm">
        <p>© {currentYear} جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
}