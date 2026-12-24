import { useState } from "react";
import { Link } from "react-router-dom";
import { Waypoints } from "lucide-react";
import { API_URL } from "../config";

// Verses with a similar meaning.
function Related({ verseRef }) {
  const [verses, setVerses] = useState(null);

  const load = async () => {
    try {
      const response = await fetch(`${API_URL}/api/ai/similar?refs=${verseRef}`);
      setVerses((await response.json()).verses || []);
    } catch {
      setVerses([]);
    }
  };

  return (
    <div className="related">
      <button type="button" className="tool" onClick={load}>
        <Waypoints className="ic" />
        Related verses
      </button>
      {verses && (
        <ul>
          {verses.map((v) => (
            <li key={v.ref}>
              <Link to={`/chapters/${v.chapterNumber}?verse=${v.verseNumber}`}>Gita {v.ref}</Link>{" "}
              {v.englishMeaning}
            </li>
          ))}
          {!verses.length && <li>Nothing found yet.</li>}
        </ul>
      )}
    </div>
  );
}

export default Related;
