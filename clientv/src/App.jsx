import Music from "./components/Music";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Chapters from "./pages/Chapters";
import ChapterDetails from "./pages/ChapterDetails";
import Bookmarks from "./pages/Bookmarks";
import Profile from "./pages/Profile";
import ChatBot from "./components/ChatBot";
import Petals from "./components/Petals";
import useTilt from "./components/useTilt";

function App() {
  useTilt();

  return (
    <>
    <Petals />
      <Music />
    <Routes>

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/dashboard"
        element={<Dashboard />}
      />

      <Route
        path="/chapters"
        element={<Chapters />}
      />

      <Route
        path="/chapters/:chapterNumber"
        element={<ChapterDetails />}
      />

      <Route
        path="/bookmarks"
        element={<Bookmarks />}
      />

      <Route
  path="/profile"
  element={<Profile />}
/>

    </Routes>
    <ChatBot />
    </>
  );
}

export default App;