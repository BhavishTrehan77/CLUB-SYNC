import { useState, useEffect } from "react";

export function useDevicePerformance() {
  const [state, setState] = useState({
    reducedMotion: false,
    isMobile: false,
    lowEnd: false,
    canRender3D: true,
    dpr: [1, 1.5],
  });

  useEffect(() => {
    const check = () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isMobile = window.innerWidth < 768;
      const cores = navigator.hardwareConcurrency || 4;
      const mem = navigator.deviceMemory || 4;
      const lowEnd = cores <= 2 && mem <= 2;

      let webglOk = true;
      try {
        const canvas = document.createElement("canvas");
        webglOk = !!(
          window.WebGLRenderingContext &&
          (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
        );
      } catch {
        webglOk = false;
      }

      setState({
        reducedMotion,
        isMobile,
        lowEnd,
        canRender3D: webglOk && !reducedMotion && !lowEnd,
        dpr: isMobile ? [1, 1.25] : [1, 1.5],
      });
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return state;
}
