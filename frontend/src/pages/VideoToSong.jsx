import React, { useState } from 'react';
import { Upload, Video, Sparkles, Music, Play, Loader2, Film, Wand2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';
import { videoAPI, songsAPI } from '../services/api';

const VideoToSong = () => {
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [videoAnalysis, setVideoAnalysis] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [generatedSong, setGeneratedSong] = useState(null);

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please select a video under 100MB',
        variant: 'destructive'
      });
      return;
    }

    setVideoFile(file);
    
    // Create preview
    const preview = URL.createObjectURL(file);
    setVideoPreview(preview);
    
    // Auto-upload and analyze
    handleUploadAndAnalyze(file);
  };

  const handleUploadAndAnalyze = async (file) => {
    try {
      setUploading(true);
      
      const analysis = await videoAPI.uploadVideo(file);
      setVideoAnalysis(analysis);
      
      toast({
        title: '✅ Video Analyzed!',
        description: `Duration: ${analysis.duration.toFixed(1)}s • ${analysis.suggestedMood.type} mood detected`,
        duration: 5000
      });
      
    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        title: 'Upload failed',
        description: error.response?.data?.detail || 'Failed to analyze video',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateSoundtrack = async () => {
    if (!videoAnalysis) return;

    try {
      setGenerating(true);

      const songData = {
        mode: 'simple',
        prompt: videoAnalysis.suggestedPrompt,
        style: videoAnalysis.suggestedMood.type,
        generateCount: 1,
        videoId: videoAnalysis.id
      };

      const response = await songsAPI.generate(songData);
      const songId = response.id;

      toast({
        title: '🎵 Generating Soundtrack',
        description: 'Your AI-generated soundtrack will be ready in 30-60 seconds'
      });

      // Poll for completion
      let attempts = 0;
      const maxAttempts = 24;

      const checkStatus = async () => {
        if (attempts >= maxAttempts) {
          setGenerating(false);
          toast({
            title: 'Generation timeout',
            description: 'Check Library for your soundtrack',
            variant: 'destructive'
          });
          return;
        }

        attempts++;

        try {
          const status = await songsAPI.getStatus(songId);

          if (status.status === 'completed') {
            setGenerating(false);
            setGeneratedSong(status);

            toast({
              title: '✅ Soundtrack Ready!',
              description: 'Your video soundtrack has been generated'
            });
          } else if (status.status === 'failed') {
            setGenerating(false);
            toast({
              title: 'Generation failed',
              description: 'Please try again',
              variant: 'destructive'
            });
          } else {
            setTimeout(checkStatus, 5000);
          }
        } catch (error) {
          setTimeout(checkStatus, 5000);
        }
      };

      setTimeout(checkStatus, 5000);

    } catch (error) {
      setGenerating(false);
      console.error('Generate error:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate soundtrack',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-8 animate-fade-in-down">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 animate-glow">
              <Film className="w-8 h-8 text-white" />
            </div>
            Video to Song
          </h1>
          <p className="text-slate-400">
            Upload a video and AI will create the perfect soundtrack based on its mood and tempo
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Upload Section */}
          {!videoFile && (
            <div className="bg-slate-800/50 rounded-2xl p-12 border-2 border-dashed border-slate-700 hover:border-pink-500/50 transition-all animate-fade-in-up">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mb-6">
                  <Upload className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Upload Your Video</h2>
                <p className="text-slate-400 mb-6">
                  Supports MP4, MOV, AVI, WebM • Max 100MB
                </p>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoSelect}
                  className="hidden"
                  id="video-upload"
                />
                <label htmlFor="video-upload">
                  <Button
                    as="span"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 cursor-pointer"
                  >
                    <Upload className="w-5 h-5 mr-2" />
                    Choose Video
                  </Button>
                </label>
              </div>
            </div>
          )}

          {/* Video Preview & Analysis */}
          {videoFile && (
            <div className="grid grid-cols-2 gap-8 animate-fade-in-up">
              {/* Video Preview */}
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Video className="w-5 h-5 text-purple-400" />
                  Video Preview
                </h3>
                <video
                  src={videoPreview}
                  controls
                  className="w-full rounded-xl"
                />
                <div className="mt-4 p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-sm text-slate-400">
                    {videoFile.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>

              {/* Analysis */}
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-pink-400" />
                  AI Analysis
                </h3>

                {uploading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-12 h-12 text-pink-500 animate-spin mb-4" />
                    <p className="text-white">Analyzing video...</p>
                  </div>
                ) : videoAnalysis ? (
                  <div className="space-y-4">
                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-xs text-slate-400 mb-1">Duration</p>
                      <p className="text-white font-semibold">{videoAnalysis.duration.toFixed(1)}s</p>
                    </div>

                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-xs text-slate-400 mb-1">Resolution</p>
                      <p className="text-white font-semibold">{videoAnalysis.resolution}</p>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg">
                      <p className="text-xs text-purple-300 mb-2">Detected Mood</p>
                      <p className="text-sm text-white mb-2">
                        <strong>Type:</strong> {videoAnalysis.suggestedMood.type}
                      </p>
                      <p className="text-sm text-white mb-2">
                        <strong>Tempo:</strong> {videoAnalysis.suggestedMood.tempo}
                      </p>
                      <p className="text-sm text-white">
                        <strong>Energy:</strong> {videoAnalysis.suggestedMood.energy}/100
                      </p>
                    </div>

                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-xs text-slate-400 mb-2">Suggested Prompt</p>
                      <p className="text-sm text-white italic">
                        "{videoAnalysis.suggestedPrompt}"
                      </p>
                    </div>

                    <Button
                      onClick={handleGenerateSoundtrack}
                      disabled={generating}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 py-6 text-lg mt-4"
                    >
                      {generating ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Generating Soundtrack...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-5 h-5 mr-2" />
                          Generate AI Soundtrack
                        </>
                      )}
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* Generated Soundtrack */}
          {generatedSong && (
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 animate-scale-in">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Music className="w-5 h-5 text-pink-400" />
                Generated Soundtrack
              </h3>
              <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl">
                <img
                  src={generatedSong.imageUrl}
                  alt={generatedSong.title}
                  className="w-20 h-20 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-white">{generatedSong.title}</h4>
                  <p className="text-sm text-slate-400">{generatedSong.style}</p>
                </div>
                <Button
                  onClick={() => {
                    // Play song logic
                    toast({
                      title: '🎵 Playing',
                      description: generatedSong.title
                    });
                  }}
                  className="bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Play
                </Button>
              </div>
            </div>
          )}

          {/* Reset Button */}
          {videoFile && (
            <div className="text-center">
              <Button
                onClick={() => {
                  setVideoFile(null);
                  setVideoPreview(null);
                  setVideoAnalysis(null);
                  setGeneratedSong(null);
                }}
                variant="outline"
                className="border-slate-700 text-white hover:bg-slate-800"
              >
                Upload Another Video
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoToSong;
