import Logo from "../components/Logo";
import { API_URL } from "../config";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Bookmark, BookOpen, List, ScrollText } from "lucide-react";
import Book from "../components/Book";
import ListenButton from "../components/ListenButton";
import Recite from "../components/Recite";
import Related from "../components/Related";

function ChapterDetails() {
  const { chapterNumber } = useParams();

  const [chapter, setChapter] = useState(null);
  const [shlokas, setShlokas] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [asList, setAsList] = useState(false);
  const [params] = useSearchParams();
  const wanted = Number(params.get("verse"));

  // =========================
  // BOOKMARK ID
  // =========================
  const getBookmarkId = (shloka) => {
    return `${shloka.chapterNumber}-${shloka.verseNumber}`;
  };

  // =========================
  // TOGGLE BOOKMARK
  // =========================
  const toggleBookmark = (shloka) => {
    const savedBookmarks =
      JSON.parse(localStorage.getItem("gitaBookmarks")) || [];

    const bookmarkId = getBookmarkId(shloka);

    const alreadyBookmarked = savedBookmarks.some(
      (bookmark) => bookmark.id === bookmarkId
    );

    let updatedBookmarks;

    if (alreadyBookmarked) {
      // Remove bookmark
      updatedBookmarks = savedBookmarks.filter(
        (bookmark) => bookmark.id !== bookmarkId
      );
    } else {
      // Add bookmark
      const newBookmark = {
        id: bookmarkId,
        chapterNumber: shloka.chapterNumber,
        verseNumber: shloka.verseNumber,
        sanskrit: shloka.sanskrit || "",
        transliteration: shloka.transliteration || "",
        hindiMeaning: shloka.hindiMeaning || "",
        englishMeaning: shloka.englishMeaning || "",
        explanation: shloka.explanation || "",
      };

      updatedBookmarks = [
        ...savedBookmarks,
        newBookmark,
      ];
    }

    localStorage.setItem(
      "gitaBookmarks",
      JSON.stringify(updatedBookmarks)
    );

    setBookmarkedIds(
      updatedBookmarks.map((bookmark) => bookmark.id)
    );
  };

  // =========================
  // FETCH CHAPTER DATA
  // =========================
  useEffect(() => {
    const fetchChapterData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch chapter
        const chapterResponse = await fetch(
          `${API_URL}/api/chapters/${chapterNumber}`
        );

        if (!chapterResponse.ok) {
          throw new Error("Chapter not found");
        }

        const chapterData = await chapterResponse.json();

        // Fetch shlokas
        const shlokaResponse = await fetch(
          `${API_URL}/api/shlokas/chapter/${chapterNumber}`
        );

        if (!shlokaResponse.ok) {
          throw new Error("Failed to load shlokas");
        }

        const shlokaData = await shlokaResponse.json();

        setChapter(chapterData);
        setShlokas(shlokaData);

        // Load saved bookmarks
        const savedBookmarks =
          JSON.parse(localStorage.getItem("gitaBookmarks")) || [];

        setBookmarkedIds(
          savedBookmarks.map((bookmark) => bookmark.id)
        );
      } catch (err) {
        console.error("Chapter Details Error:", err);
        setError("Unable to load chapter information.");
      } finally {
        setLoading(false);
      }
    };

    fetchChapterData();
  }, [chapterNumber]);

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="chapter-loading">
        <div className="loader"></div>

        <h2>Loading Bhagavad Gita...</h2>

        <p>Please wait...</p>
      </div>
    );
  }

  // =========================
  // ERROR
  // =========================
  if (error) {
    return (
      <div className="chapter-error-page">
        <h2>Something went wrong</h2>

        <p>{error}</p>

        <Link to="/chapters">
          <ArrowLeft className="ic" /> Back to Chapters
        </Link>
      </div>
    );
  }

  // =========================
  // SAFETY CHECK
  // =========================
  if (!chapter) {
    return (
      <div className="chapter-error-page">
        <h2>Chapter not found</h2>

        <Link to="/chapters">
          <ArrowLeft className="ic" /> Back to Chapters
        </Link>
      </div>
    );
  }

  // =========================
  // PAGE
  // =========================
  const saveButton = (shloka) => {
    const saved = bookmarkedIds.includes(getBookmarkId(shloka));
    return (
      <button type="button" className={`tool${saved ? " saved" : ""}`} onClick={() => toggleBookmark(shloka)} aria-pressed={saved}>
        <Bookmark className="ic" fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  };

  const meanings = (shloka) =>
    [
      ["hindi", "हिन्दी अर्थ", shloka.hindiMeaning],
      ["english", "English meaning", shloka.englishMeaning],
      [null, "Explanation", shloka.explanation],
    ].filter(([, , value]) => value);

  // Two facing pages for each verse: the shloka on the left, its meaning on the right.
  const bookPages = [
    <div className="leaf-body" key="cover">
      <img className="cover-art" src="/art/counsel.webp" alt="" />
      <span className="verse-mark">Chapter {chapter.chapterNumber}</span>
      <h2>{chapter.name}</h2>
      <p lang="sa" className="shloka">{chapter.sanskritName}</p>
      <p>{chapter.description}</p>
    </div>,
    ...shlokas.flatMap((shloka) => [
      <div className="leaf-body" key={`${shloka._id}-s`}>
        <span className="verse-mark">Verse {chapter.chapterNumber}.{shloka.verseNumber}</span>
        <span className="ornament" aria-hidden="true">❖ ❖ ❖</span>
        <p lang="sa" className="shloka">{shloka.sanskrit}</p>
        {shloka.transliteration && <p><em>{shloka.transliteration}</em></p>}
        <div className="tools">
          <ListenButton id={shloka._id} language="sanskrit" label="Listen" />
          {saveButton(shloka)}
        </div>
        <Recite verse={shloka.sanskrit} />
      </div>,
      <div className="leaf-body" key={`${shloka._id}-m`}>
        {meanings(shloka).map(([, title, value]) => (
          <div key={title}>
            <h4>{title}</h4>
            <p>{value}</p>
          </div>
        ))}
        <div className="tools">
          {meanings(shloka).filter(([language]) => language).map(([language]) => (
            <ListenButton key={language} id={shloka._id} language={language} label={language === "hindi" ? "हिन्दी" : "English"} />
          ))}
        </div>
        <Related verseRef={`${shloka.chapterNumber}.${shloka.verseNumber}`} />
      </div>,
    ]),
    <div className="leaf-body" key="end">
      <h2>॥ इति ॥</h2>
      <p>End of chapter {chapter.chapterNumber}</p>
      {chapter.chapterNumber < 18 && (
        <Link className="tool" to={`/chapters/${chapter.chapterNumber + 1}`}>
          <BookOpen className="ic" /> Open chapter {chapter.chapterNumber + 1}
        </Link>
      )}
    </div>,
  ];

  const startAt = Math.max(0, shlokas.findIndex((v) => v.verseNumber === wanted) * 2 + 1);

  return (
    <div className="chapter-details-page">

      {/* =========================
          NAVBAR
      ========================= */}
      <nav className="chapter-navbar">

        <Link to="/" className="chapter-logo">
          <Logo /> GitaMitra
        </Link>

        <div className="chapter-nav-links">

          <Link to="/">
            Home
          </Link>

          <Link to="/chapters">
            Chapters
          </Link>

          <Link to="/dashboard">
            Dashboard
          </Link>

          <Link to="/bookmarks">
            Bookmarks
          </Link>

        </div>

      </nav>

      {/* =========================
          CHAPTER HEADER
      ========================= */}
      <header className="chapter-details-header">

        <div className="chapter-big-number">
          {chapter.chapterNumber}
        </div>

        <p>
          CHAPTER {chapter.chapterNumber}
        </p>

        <h1>
          {chapter.name}
        </h1>

        <h3 lang="sa">
          {chapter.sanskritName}
        </h3>

        <p className="chapter-details-description">
          {chapter.description}
        </p>

        <div className="chapter-stats">

          <span>
            <BookOpen className="ic" /> {chapter.totalVerses} Verses
          </span>

        </div>

      </header>

      {/* =========================
          SHLOKAS
      ========================= */}
      <main className="shlokas-container">

        <div className="shlokas-heading">

          <div>

            <p>
              DIVINE WISDOM
            </p>

            <h2>
              Chapter {chapter.chapterNumber} Shlokas
            </h2>

          </div>

          {shlokas.length > 0 && (
            <button type="button" className="tool" onClick={() => setAsList(!asList)}>
              {asList ? <BookOpen className="ic" /> : <List className="ic" />}
              {asList ? "Read as a book" : "Read as a list"}
            </button>
          )}

        </div>

        {shlokas.length === 0 ? (

          <div className="no-shlokas">

            <div>
              <ScrollText className="ic" />
            </div>

            <h3>
              Shlokas are coming soon
            </h3>

            <p>
              The Sanskrit verses and their meanings
              will appear here.
            </p>

          </div>

        ) : asList ? (

          <div className="shloka-list">

            {shlokas.map((shloka) => {

              const bookmarkId = getBookmarkId(shloka);

              const isBookmarked =
                bookmarkedIds.includes(bookmarkId);

              return (
                <article
                  className="shloka-card"
                  key={shloka._id}
                >

                  {/* =========================
                      VERSE HEADER
                  ========================= */}
                  <div className="shloka-top">

                    <span className="verse-number">
                      Verse {shloka.verseNumber}
                    </span>

                    <button
                      type="button"
                      className={`bookmark-button ${
                        isBookmarked
                          ? "bookmarked"
                          : ""
                      }`}
                      onClick={() =>
                        toggleBookmark(shloka)
                      }
                      title={
                        isBookmarked
                          ? "Remove Bookmark"
                          : "Add Bookmark"
                      }
                    >
                      <Bookmark className="ic" fill={isBookmarked ? "currentColor" : "none"} />
                    </button>

                  </div>

                  {/* =========================
                      SANSKRIT
                  ========================= */}
                  {shloka.sanskrit && (
                    <div className="sanskrit-section">

                      <h4>
                        Sanskrit
                      </h4>

                      <p>
                        {shloka.sanskrit}
                      </p>

                    </div>
                  )}

                  {/* =========================
                      TRANSLITERATION
                  ========================= */}
                  {shloka.transliteration && (
                    <div className="meaning-section">

                      <h4>
                        Transliteration
                      </h4>

                      <p>
                        {shloka.transliteration}
                      </p>

                    </div>
                  )}

                  {/* =========================
                      HINDI
                  ========================= */}
                  {shloka.hindiMeaning && (
                    <div className="meaning-section">

                      <h4>
                        Hindi Meaning
                      </h4>

                      <p>
                        {shloka.hindiMeaning}
                      </p>

                    </div>
                  )}

                  {/* =========================
                      ENGLISH
                  ========================= */}
                  {shloka.englishMeaning && (
                    <div className="meaning-section">

                      <h4>
                        English Meaning
                      </h4>

                      <p>
                        {shloka.englishMeaning}
                      </p>

                    </div>
                  )}

                  {/* =========================
                      EXPLANATION
                  ========================= */}
                  {shloka.explanation && (
                    <div className="explanation-section">

                      <h4>
                        Explanation
                      </h4>

                      <p>
                        {shloka.explanation}
                      </p>

                    </div>
                  )}

                </article>
              );
            })}

          </div>

        ) : (

          <Book key={chapter.chapterNumber} pages={bookPages} start={startAt} />

        )}

      </main>

      {/* =========================
          FOOTER
      ========================= */}
      <footer className="chapter-details-footer">

        <h3>
          <Logo size={30} /> GitaMitra
        </h3>

        <p>
          Discover wisdom. Find peace. Live with purpose.
        </p>

        <p>
          © 2026 GitaMitra
        </p>

      </footer>

    </div>
  );
}

export default ChapterDetails;