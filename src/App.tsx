import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GlobalCursor from "./components/global-context/global-cursor";

// Each page loads on its own, so the letter page doesn't download three.js
// or the anniversary artwork it never shows.
const LetterPage = lazy(() => import("./page/letter"));
const TextingPage = lazy(() => import("./page/texting"));
const PixelPage3D = lazy(() => import("./page/3d-heart"));
const AsciiRose = lazy(() => import("./components/ascii-rose/ascii-rose"));
const AnniversaryPage = lazy(() => import("./page/anniversary"));
const HeartTestPage = lazy(() => import("./page/heart-test"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/love" element={<PixelPage3D />} />
          <Route path="/rose-preview" element={<AsciiRose />} />
          <Route path="/anniversary" element={<AnniversaryPage />} />
          <Route path="/heart-test" element={<HeartTestPage />} />
          <Route path="/texting" element={<TextingPage />} />
          <Route path="*" element={<LetterPage />} />
        </Routes>
      </Suspense>
      <GlobalCursor />
    </BrowserRouter>
  );
}

export default App;
