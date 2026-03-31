import React, { useState, useEffect } from 'react';
import { Sparkles, User, Music, Mic, Guitar, Zap, Save, Trash2, Edit } from 'lucide-react';
import { Button } from '../components/ui/button';
import { artistsAPI } from '../services/api';
import { toast } from '../hooks/use-toast';

const ArtistCreator = () => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    voiceCharacter: 'Smooth Male',
    instruments: [],
    genres: [],
    bioStyle: '',
    emotionalTone: 'Balanced',
    energy: 5
  });

  const voiceOptions = [
    'Smooth Male', 'Powerful Female', 'Raspy Rock', 'Soft Female', 
    'Deep Bass', 'High Tenor', 'Soulful', 'Aggressive', 'Whispery'
  ];

  const instrumentOptions = [
    'Guitar', 'Piano', 'Drums', 'Bass', 'Synth', 'Violin', 
    'Saxophone', 'Trumpet', 'Flute', 'Cello', 'Harp'
  ];

  const genreOptions = [
    'Rock', 'Pop', 'Jazz', 'Hip Hop', 'Electronic', 'Classical', 
    'R&B', 'Country', 'Metal', 'Folk', 'Blues', 'Reggae', 'Indie'
  ];

  const emotionalTones = [
    'Melancholic', 'Energetic', 'Romantic', 'Aggressive', 
    'Peaceful', 'Mysterious', 'Joyful', 'Balanced'
  ];

  useEffect(() => {
    loadArtists();
  }, []);

  const loadArtists = async () => {
    try {
      setLoading(true);
      const data = await artistsAPI.getAll();
      setArtists(data);
    } catch (error) {
      console.error('Failed to load artists:', error);
      toast({
        title: 'Error',
        description: 'Failed to load artists',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || formData.instruments.length === 0 || formData.genres.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    try {
      if (editingId) {
        await artistsAPI.update(editingId, formData);
        toast({
          title: '✅ Artist Updated',
          description: `${formData.name}'s DNA profile has been updated`
        });
      } else {
        await artistsAPI.create(formData);
        toast({
          title: '🎭 Artist Created!',
          description: `${formData.name} is ready to create music`
        });
      }
      
      resetForm();
      loadArtists();
      setShowForm(false);
    } catch (error) {
      console.error('Failed to save artist:', error);
      toast({
        title: 'Error',
        description: 'Failed to save artist',
        variant: 'destructive'
      });
    }
  };

  const handleEdit = (artist) => {
    setFormData({
      name: artist.name,
      voiceCharacter: artist.voiceCharacter,
      instruments: artist.instruments,
      genres: artist.genres,
      bioStyle: artist.bioStyle,
      emotionalTone: artist.emotionalTone,
      energy: artist.energy
    });
    setEditingId(artist.id);
    setShowForm(true);
  };

  const handleDelete = async (artistId) => {
    if (!window.confirm('Are you sure you want to delete this artist?')) return;
    
    try {
      await artistsAPI.delete(artistId);
      toast({
        title: 'Artist Deleted',
        description: 'Artist removed successfully'
      });
      loadArtists();
    } catch (error) {
      console.error('Failed to delete artist:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete artist',
        variant: 'destructive'
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      voiceCharacter: 'Smooth Male',
      instruments: [],
      genres: [],
      bioStyle: '',
      emotionalTone: 'Balanced',
      energy: 5
    });
    setEditingId(null);
  };

  const toggleSelection = (array, item) => {
    if (array.includes(item)) {
      return array.filter(i => i !== item);
    } else {
      return [...array, item];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in-down">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 animate-glow">
                <User className="w-8 h-8 text-white" />
              </div>
              Sanal Sanatçılarım
            </h1>
            <p className="text-slate-400">
              Her sanatçı benzersiz bir müzikal DNA'ya sahip. Tutarlı stil ve ses karakteri için sanatçı profilleri oluşturun.
            </p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowForm(!showForm);
            }}
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 hover:scale-105 transition-all duration-200 button-ripple"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {showForm ? 'İptal' : 'Yeni Sanatçı'}
          </Button>
        </div>

        {/* Creation Form */}
        {showForm && (
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 p-8 mb-8 animate-scale-in">
            <h2 className="text-2xl font-bold text-white mb-6">
              {editingId ? 'Sanatçıyı Düzenle' : 'Yeni Sanatçı Oluştur'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Artist Name */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Sanatçı Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="örn: Luna Starlight, The Midnight Echoes"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 outline-none focus:border-pink-500"
                  required
                />
              </div>

              {/* Voice Character */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Ses Karakteri
                </label>
                <select
                  value={formData.voiceCharacter}
                  onChange={(e) => setFormData({...formData, voiceCharacter: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-pink-500"
                >
                  {voiceOptions.map(voice => (
                    <option key={voice} value={voice}>{voice}</option>
                  ))}
                </select>
              </div>

              {/* Instruments */}
              <div>
                <label className="block text-sm font-semibold text-white mb-3">
                  İmza Enstrümanları * (En az 1 seçin)
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {instrumentOptions.map(instrument => (
                    <button
                      key={instrument}
                      type="button"
                      onClick={() => setFormData({
                        ...formData, 
                        instruments: toggleSelection(formData.instruments, instrument)
                      })}
                      className={`p-3 rounded-lg text-sm font-medium transition-all ${
                        formData.instruments.includes(instrument)
                          ? 'bg-gradient-to-br from-pink-500 to-purple-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {instrument}
                    </button>
                  ))}
                </div>
              </div>

              {/* Genres */}
              <div>
                <label className="block text-sm font-semibold text-white mb-3">
                  Müzik Türleri * (En az 1 seçin)
                </label>
                <div className="grid grid-cols-5 gap-3">
                  {genreOptions.map(genre => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => setFormData({
                        ...formData, 
                        genres: toggleSelection(formData.genres, genre)
                      })}
                      className={`p-3 rounded-lg text-sm font-medium transition-all ${
                        formData.genres.includes(genre)
                          ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* Emotional Tone */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Duygusal Ton
                </label>
                <select
                  value={formData.emotionalTone}
                  onChange={(e) => setFormData({...formData, emotionalTone: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-pink-500"
                >
                  {emotionalTones.map(tone => (
                    <option key={tone} value={tone}>{tone}</option>
                  ))}
                </select>
              </div>

              {/* Energy Level */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Enerji Seviyesi: {formData.energy}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.energy}
                  onChange={(e) => setFormData({...formData, energy: parseInt(e.target.value)})}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>Sakin</span>
                  <span>Yüksek Enerji</span>
                </div>
              </div>

              {/* Bio Style */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Sanatçı Bio / Stil Açıklaması
                </label>
                <textarea
                  value={formData.bioStyle}
                  onChange={(e) => setFormData({...formData, bioStyle: e.target.value})}
                  placeholder="Bu sanatçının benzersiz stilini tanımlayın... örn: 'Elektronik ve rock'ın füzyonu, karanlık ve melankolik temalar'"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 outline-none focus:border-pink-500 resize-none"
                  rows="4"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-3">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 py-6 text-lg"
                >
                  <Save className="w-5 h-5 mr-2" />
                  {editingId ? 'Güncelle' : 'Sanatçıyı Kaydet'}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  variant="outline"
                  className="px-8 border-slate-700 text-white hover:bg-slate-800"
                >
                  İptal
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Artists Grid */}
        <div className="grid grid-cols-3 gap-6">
          {artists.map((artist, index) => (
            <div
              key={artist.id}
              className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 p-6 hover:border-pink-500/50 transition-all hover-lift animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Artist Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{artist.name}</h3>
                    <p className="text-xs text-slate-400">{artist.totalSongs} şarkı</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(artist)}
                    className="p-2 text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(artist.id)}
                    className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* DNA Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Mic className="w-4 h-4 text-pink-400" />
                  <span className="text-slate-300">{artist.voiceCharacter}</span>
                </div>
                
                <div className="flex items-start gap-2 text-sm">
                  <Guitar className="w-4 h-4 text-purple-400 mt-0.5" />
                  <span className="text-slate-300">
                    {artist.instruments.slice(0, 3).join(', ')}
                    {artist.instruments.length > 3 && ` +${artist.instruments.length - 3}`}
                  </span>
                </div>
                
                <div className="flex items-start gap-2 text-sm">
                  <Music className="w-4 h-4 text-blue-400 mt-0.5" />
                  <span className="text-slate-300">
                    {artist.genres.slice(0, 2).join(', ')}
                    {artist.genres.length > 2 && ` +${artist.genres.length - 2}`}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <div className="flex-1">
                    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-yellow-400 to-orange-500"
                        style={{ width: `${artist.energy * 10}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-slate-400 text-xs">{artist.energy}/10</span>
                </div>

                {artist.bioStyle && (
                  <p className="text-xs text-slate-400 italic mt-3 line-clamp-2">
                    "{artist.bioStyle}"
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {artists.length === 0 && !loading && !showForm && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-800 mb-4">
              <User className="w-10 h-10 text-slate-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Henüz sanatçı yok</h3>
            <p className="text-slate-400 mb-6">
              İlk sanal sanatçınızı oluşturun ve benzersiz müzikal kimliğinizi tanımlayın
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              İlk Sanatçıyı Oluştur
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtistCreator;
