import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Landing from "@/pages/Landing";
import LevelSelect from "@/pages/LevelSelect";
import Game from "@/pages/Game";
import Profile from "@/pages/Profile";
import MusicPlayer from "@/components/MusicPlayer";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/levels" element={<LevelSelect />} />
          <Route path="/play/:levelId" element={<Game />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
        <MusicPlayer />
      </BrowserRouter>
      <Toaster theme="dark" position="top-center" />
    </div>
  );
}

export default App;
