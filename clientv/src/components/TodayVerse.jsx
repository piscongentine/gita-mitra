import { useEffect, useRef, useState } from "react";

const VERSE = "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥";

// The Sanskrit appears word by word when it scrolls into view.
function TodayVerse() {
  const ref = useRef(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="dawn-block">
      <div className="divider">ॐ</div>
      <h2>A verse to carry with you</h2>
      <div className="verse-panel">
        <p ref={ref} lang="sa" className={`verse-text${show ? " show" : ""}`}>
          {VERSE.split(" ").map((word, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.25}s` }}>
              {word}&nbsp;
            </span>
          ))}
        </p>
        <p>
          You have a right to your actions, never to their fruits. Do not act for reward, and do
          not cling to inaction.
          <br />
          <strong>Chapter 2, Verse 47</strong>
        </p>
      </div>
    </section>
  );
}

export default TodayVerse;
