import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import MusicPlayer from "./components/MusicPlayer";
import Home from "./pages/Home";
import CreateNew from "./pages/CreateNew";
import Library from "./pages/Library";
import Explore from "./pages/Explore";
import Radio from "./pages/Radio";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import StudioFunctional from "./pages/StudioProfessional";
import AITools from "./pages/AITools";
import Distribution from "./pages/Distribution";
import VideoCreator from "./pages/VideoCreator";
import ArtistCreator from "./pages/ArtistCreator";
import VideoToSong from "./pages/VideoToSong";
import Pricing from "./pages/Pricing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import { Toaster } from "./components/ui/toaster";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import './i18n/config'; // Import i18n config

function App() {
  const [currentSong, setCurrentSong] = useState(null);

  // Register service worker for PWA
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
          .then((registration) => {
            console.log('SW registered:', registration);
          })
          .catch((error) => {
            console.log('SW registration failed:', error);
          });
      });
    }
  }, []);

  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public routes - No auth required */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Studio - Full screen */}
            <Route path="/studio" element={
              <ProtectedRoute>
                <StudioFunctional />
              </ProtectedRoute>
            } />
            
            {/* Main layout with sidebar */}
            <Route path="*" element={
              <div className="flex">
                <Sidebar />
                <div className="flex-1 ml-64 pb-24">
                  <Routes>
                    {/* Public pages - Anyone can view */}
                    <Route path="/" element={<Home setCurrentSong={setCurrentSong} />} />
                    <Route path="/explore" element={<Explore setCurrentSong={setCurrentSong} />} />
                    <Route path="/radio" element={<Radio setCurrentSong={setCurrentSong} />} />
                    <Route path="/pricing" element={<Pricing />} />
                    
                    {/* Pages visible to all, but actions require login */}
                    <Route path="/create" element={<CreateNew />} />
                    <Route path="/ai-tools" element={<AITools />} />
                    <Route path="/video-creator" element={<VideoCreator />} />
                    <Route path="/video-to-song" element={<VideoToSong />} />
                    <Route path="/distribution" element={<Distribution />} />
                    <Route path="/artists" element={<ArtistCreator />} />
                    <Route path="/library" element={<Library setCurrentSong={setCurrentSong} />} />
                    
                    {/* Protected pages - Require login to view */}
                    <Route path="/profile" element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } />
                    <Route path="/settings" element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin" element={
                      <ProtectedRoute>
                        <Admin />
                      </ProtectedRoute>
                    } />
                  </Routes>
                </div>
                <MusicPlayer currentSong={currentSong} />
              </div>
            } />
          </Routes>
          <Toaster />
          <PWAInstallPrompt />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
