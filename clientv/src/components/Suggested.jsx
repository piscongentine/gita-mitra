import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { API_URL } from "../config";

// Verses close in meaning to the ones this reader saved.
function Suggested({ bookmarks }) {
  const [verses, setVerses] = useState([]);
  const refs = bookmarks.map((b) => `${b.chapterNumber}.${b.verseNumber}`).slice(-30).join(",");

  useEffect(() => {
    if (!refs) return;
    let stale = false;
    fetch(`${API_URL}/api/ai/similar?refs=${refs}`)
      .then((response) => response.json())
      .then((data) => !stale && setVerses(data.verses || []))
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, [refs]);

  if (!refs || !verses.length) return null;

  return (
    <section className="dawn-block">
      <h2>
        <Sparkles className="ic" /> You may also love
      </h2>
      <div className="answers">
        {verses.map((v) => (
          <Link key={v.ref} to={`/chapters/${v.chapterNumber}?verse=${v.verseNumber}`} className="answer-card">
            <span>Gita {v.ref}</span>
            {v.englishMeaning}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Suggested;
