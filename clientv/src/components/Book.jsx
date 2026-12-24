import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PageFlip } from "page-flip";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./Book.css";

/*
 * A book whose pages curl and turn. page-flip moves page elements around the DOM,
 * so it gets elements React never touches, and React draws into them with portals.
 */
function Book({ pages, start = 0 }) {
  const shelf = useRef(null);
  const flip = useRef(null);
  const [sheets, setSheets] = useState([]);
  const [page, setPage] = useState(start);
  const count = pages.length;

  useEffect(() => {
    const host = document.createElement("div");
    shelf.current.appendChild(host);
    const nodes = Array.from({ length: count }, (_, i) => {
      const node = document.createElement("div");
      const edge = i === 0 || i === count - 1;
      node.className = `leaf${edge ? " leaf-cover" : ""}`;
      if (edge) node.dataset.density = "hard";
      return node;
    });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const book = new PageFlip(host, {
      width: 480,
      height: 660,
      size: "stretch",
      minWidth: 290,
      maxWidth: 560,
      minHeight: 420,
      maxHeight: 760,
      showCover: true,
      flippingTime: calm ? 1 : 900,
      maxShadowOpacity: 0.45,
      mobileScrollSupport: true,
      disableFlipByClick: true,
      startPage: start,
    });
    book.loadFromHTML(nodes);
    book.on("flip", (e) => setPage(e.data));
    flip.current = book;
    const frame = requestAnimationFrame(() => {
      setSheets(nodes);
      setPage(start);
    });
    return () => {
      cancelAnimationFrame(frame);
      flip.current = null;
      book.destroy();
    };
  }, [count, start]);

  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea/i.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") flip.current?.flipNext();
      if (e.key === "ArrowLeft") flip.current?.flipPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="book">
      <div ref={shelf} className="book-shelf" />
      {sheets.map((node, i) => pages[i] && createPortal(pages[i], node, String(i)))}
      <div className="book-controls">
        <button type="button" onClick={() => flip.current?.flipPrev()} aria-label="Previous page">
          <ChevronLeft className="ic" />
        </button>
        <span>
          Page {page + 1} of {count}
        </span>
        <button type="button" onClick={() => flip.current?.flipNext()} aria-label="Next page">
          <ChevronRight className="ic" />
        </button>
      </div>
      <p className="book-hint">Drag a page corner, use the arrow keys, or swipe to turn.</p>
    </div>
  );
}

export default Book;
