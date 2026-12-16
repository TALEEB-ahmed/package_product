import { lazy, Suspense, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./Pages/Home.jsx";
import ProtectedRoute from './Pages/ProtectedRoute.jsx';
const Login = lazy(() => import("./component/Login.jsx"));
const Dashboard = lazy(() => import("./Pages/Dashboard.jsx"));

function ScrollMotion() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/") return;

    let cancelled = false;
    let animationContext;

    const loadMotion = () => {
      Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]).then(([gsapModule, scrollTriggerModule]) => {
          if (cancelled) return;

          const gsap = gsapModule.gsap;
          gsap.registerPlugin(scrollTriggerModule.ScrollTrigger);
          animationContext = gsap.matchMedia();
          animationContext.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.utils.toArray(".storefront .reveal").forEach((element) => {
              gsap.fromTo(
                element,
                { autoAlpha: 0, y: 22 },
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: 0.7,
                  ease: "power2.out",
                  scrollTrigger: { trigger: element, start: "top 88%", once: true },
                },
              );
            });
          });
        });
    };

    let idleHandle;
    let timeoutHandle;
    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(loadMotion, { timeout: 2500 });
    } else {
      timeoutHandle = window.setTimeout(loadMotion, 1200);
    }

    return () => {
      cancelled = true;
      if (idleHandle != null) window.cancelIdleCallback(idleHandle);
      if (timeoutHandle != null) window.clearTimeout(timeoutHandle);
      animationContext?.revert();
    };
  }, [location.pathname]);

  return null;
}

function CursorMotion() {
  const location = useLocation();
  const cursorRef = useRef(null);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!pointerQuery.matches || !motionQuery.matches) return;

    let cancelled = false;
    let cleanup = () => {};

    import("gsap").then(({ gsap }) => {
      if (cancelled || !cursorRef.current) return;

      const cursor = cursorRef.current;
      gsap.set(cursor, { xPercent: -50, yPercent: -50 });
      const moveX = gsap.quickTo(cursor, "x", { duration: 0.24, ease: "power3" });
      const moveY = gsap.quickTo(cursor, "y", { duration: 0.24, ease: "power3" });

      function handlePointerMove(event) {
        moveX(event.clientX);
        moveY(event.clientY);
        gsap.to(cursor, { autoAlpha: 1, duration: 0.2, overwrite: true });
      }

      function handlePointerOver(event) {
        if (event.target.closest("a, button, input, select, textarea")) {
          gsap.to(cursor, { scale: 1.5, duration: 0.2, overwrite: true });
        }
      }

      function handlePointerOut(event) {
        if (event.target.closest("a, button, input, select, textarea")) {
          gsap.to(cursor, { scale: 1, duration: 0.2, overwrite: true });
        }
      }

      window.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerover", handlePointerOver);
      document.addEventListener("pointerout", handlePointerOut);
      cleanup = () => {
        window.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerover", handlePointerOver);
        document.removeEventListener("pointerout", handlePointerOut);
        gsap.killTweensOf(cursor);
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [location.pathname]);

  return <span ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}

function MetaPixelPageView() {
  const location = useLocation();
  const lastTrackedLocation = useRef("");

  useEffect(() => {
    const currentLocation = `${location.pathname}${location.search}`;
    if (lastTrackedLocation.current === currentLocation) return;
    lastTrackedLocation.current = currentLocation;
    window.fbq?.("track", "PageView");
  }, [location.pathname, location.search]);

  return null;
}

function App() {
  return (
    <>
      <BrowserRouter>
        <MetaPixelPageView />
        <ScrollMotion />
        <CursorMotion />
        <Suspense fallback={<div className="route-loading" role="status">جاري تحميل الصفحة...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<Dashboard />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
