import { StrictMode, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Canvas } from "@react-three/fiber";
import Scene from "./Scene.jsx";
import { Leva } from "leva";

// Root component
function Root() {
  // Debugger state
  const [isDebug, setIsDebug] = useState(window.location.hash === "#debug");

  useEffect(() => {
    const handleHashChange = () => {
      setIsDebug(window.location.hash === "#debug");
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return (
    <>
      {/* Debugger */}
      <Leva hidden={!isDebug} />

      {/* 3D Scene */}
      <Canvas>
        <Scene />
      </Canvas>
    </>
  );
}

createRoot(document.getElementById("root")).render(
  /**
   * El Strict Mode avisa de pptenciales problemas en la aplicacion
   */
  <StrictMode>
    <Root />
  </StrictMode>,
);
