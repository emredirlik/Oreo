import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import MusicPlayer from "./components/MusicPlayer";
import Home from "./pages/Home";
import CreateNew from "./pages/CreateNew";
import Library from "./pages/Library";
import Explore from "./pages/Explore";
import Radio from "./pages/Radio";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import StudioFunctional from "./pages/StudioFunctional";
import AITools from "./pages/AITools";
import Distribution from "./pages/Distribution";
import VideoCreator from "./pages/VideoCreator";
import ArtistCreator from "./pages/ArtistCreator";
import VideoToSong from "./pages/VideoToSong";
import Pricing from "./pages/Pricing";
import { Toaster } from "./components/ui/toaster";

function App() {
  const [currentSong, setCurrentSong] = useState(null);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          {/* Studio - Full screen without sidebar */}
          <Route path="/studio" element={<StudioFunctional />} />
          
          {/* Other pages with sidebar */}
          <Route path="*" element={
            <div className="flex">
              <Sidebar />
              <div className="flex-1 ml-64 pb-24">
                <Routes>
                  <Route path="/" element={<Home setCurrentSong={setCurrentSong} />} />
                  <Route path="/create" element={<CreateNew />} />
                  <Route path="/ai-tools" element={<AITools />} />
                  <Route path="/video-creator" element={<VideoCreator />} />
                  <Route path="/video-to-song" element={<VideoToSong />} />
                  <Route path="/distribution" element={<Distribution />} />
                  <Route path="/artists" element={<ArtistCreator />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/library" element={<Library setCurrentSong={setCurrentSong} />} />
                  <Route path="/explore" element={<Explore setCurrentSong={setCurrentSong} />} />
                  <Route path="/radio" element={<Radio setCurrentSong={setCurrentSong} />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </div>
              <MusicPlayer currentSong={currentSong} />
            </div>
          } />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </div>
  );
}

export default App;
