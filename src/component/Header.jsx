export default function Header() {
  const items = [
    "🎮 ألعاب ممتعة للصغار",
    "🧚‍♀️ اكتشفوا عالم الجنيات",
    "🎁 هدايا صغيرة وفرحة كبيرة",
    "✨ وقت اللعب صار أحلى",
    "🦋 مغامرات وخيال كل يوم",
    "💖 اختاروا اللعبة المفضلة",
    "للطلب والاستفسار: 0797932027",
  ];

  return (
    <header className="flex min-h-14 items-center justify-between gap-4 border-b border-zinc-800 bg-black px-4 text-white sm:px-8">
      <a href="#top" className="text-base font-black tracking-wide sm:text-lg">العاب اطفال</a>
      <div className="flex items-center gap-4 text-sm font-semibold">
        <a className="border border-white px-4 py-2 transition-colors hover:bg-white hover:text-black" href="#order">اطلب الآن</a>
      </div>
    </header>
  );
}
