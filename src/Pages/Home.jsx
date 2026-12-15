import Header from "../component/Header";
import Hero from "../component/Hero";
import Orderpart from "../component/Orderpart.jsx";
import Footer from "../component/Footer";

export default function Home() {
  return (
    <main className="storefront min-h-screen bg-white text-zinc-950">
      <Header />
      <Hero />
      <Orderpart />
      <Footer />
    </main>
  );
}
