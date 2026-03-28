// Mock data for Suno AI Clone

export const mockSongs = [
  {
    id: '1',
    title: 'Midnight Dreams',
    style: 'Synthwave, 80s, Electronic',
    lyrics: 'Verse 1:\nNeon lights are calling me tonight\nCity streets are glowing bright\nChasing shadows in the moonlight\nLiving for the moment, feeling right',
    duration: 180,
    imageUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop',
    audioUrl: '/mock-audio.mp3',
    persona: 'Female Vocalist',
    createdAt: new Date('2025-03-20'),
    plays: 1250,
    likes: 89,
    public: true
  },
  {
    id: '2',
    title: 'Mountain Echo',
    style: 'Folk, Acoustic, Indie',
    lyrics: 'Verse 1:\nUp in the mountains where eagles fly\nEchoes of the past reach the sky\nWhispers of wind through ancient trees\nNature\'s symphony puts my mind at ease',
    duration: 210,
    imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&h=400&fit=crop',
    audioUrl: '/mock-audio.mp3',
    persona: 'Male Singer',
    createdAt: new Date('2025-03-19'),
    plays: 890,
    likes: 67,
    public: true
  },
  {
    id: '3',
    title: 'Digital Horizon',
    style: 'EDM, Future Bass, Electronic',
    lyrics: '',
    duration: 195,
    imageUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop',
    audioUrl: '/mock-audio.mp3',
    instrumental: true,
    createdAt: new Date('2025-03-18'),
    plays: 2100,
    likes: 156,
    public: true
  },
  {
    id: '4',
    title: 'Jazz Nights',
    style: 'Jazz, Smooth, Piano',
    lyrics: 'Verse 1:\nSmoke-filled room and dim lights glow\nSaxophone playing soft and slow\nFingers dancing on ivory keys\nMelodies floating on the breeze',
    duration: 240,
    imageUrl: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&h=400&fit=crop',
    audioUrl: '/mock-audio.mp3',
    persona: 'Jazz Vocalist',
    createdAt: new Date('2025-03-17'),
    plays: 670,
    likes: 54,
    public: true
  },
  {
    id: '5',
    title: 'Thunder Road',
    style: 'Rock, Alternative, Guitar',
    lyrics: 'Verse 1:\nRiding down this thunder road\nLightning strikes the heavy load\nGuitar screaming through the night\nRebel heart burning bright',
    duration: 225,
    imageUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&h=400&fit=crop',
    audioUrl: '/mock-audio.mp3',
    persona: 'Rock Singer',
    createdAt: new Date('2025-03-16'),
    plays: 1560,
    likes: 98,
    public: true
  },
  {
    id: '6',
    title: 'Ocean Waves',
    style: 'Ambient, Chill, Atmospheric',
    lyrics: '',
    duration: 300,
    imageUrl: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=400&h=400&fit=crop',
    audioUrl: '/mock-audio.mp3',
    instrumental: true,
    createdAt: new Date('2025-03-15'),
    plays: 3400,
    likes: 234,
    public: true
  }
];

export const mockPersonas = [
  { id: 'p1', name: 'Female Vocalist', description: 'Smooth female vocals with emotional depth' },
  { id: 'p2', name: 'Male Singer', description: 'Powerful male voice with rich tone' },
  { id: 'p3', name: 'Jazz Vocalist', description: 'Classic jazz style with sultry undertones' },
  { id: 'p4', name: 'Rock Singer', description: 'Raw, energetic rock vocals' },
  { id: 'p5', name: 'Choir', description: 'Harmonious multi-voice ensemble' }
];

export const mockStyles = [
  'Pop', 'Rock', 'Jazz', 'Electronic', 'Hip Hop', 'Classical',
  'Folk', 'Country', 'R&B', 'Blues', 'Reggae', 'Metal',
  'Indie', 'Alternative', 'EDM', 'House', 'Techno', 'Ambient',
  'Synthwave', 'Lo-fi', 'Punk', 'Soul', 'Funk', 'Disco'
];

export const mockExploreSongs = [
  {
    id: 'e1',
    title: 'Summer Vibes',
    artist: 'MusicMaker23',
    style: 'Pop, Upbeat, Summer',
    duration: 185,
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
    plays: 5600,
    likes: 423
  },
  {
    id: 'e2',
    title: 'Dark Symphony',
    artist: 'AIProduser',
    style: 'Orchestral, Cinematic, Epic',
    duration: 270,
    imageUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&h=400&fit=crop',
    plays: 8900,
    likes: 789
  },
  {
    id: 'e3',
    title: 'City Lights',
    artist: 'UrbanBeats',
    style: 'Hip Hop, Trap, Urban',
    duration: 200,
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop',
    plays: 12300,
    likes: 1024
  },
  {
    id: 'e4',
    title: 'Acoustic Sunset',
    artist: 'GuitarHero',
    style: 'Acoustic, Folk, Peaceful',
    duration: 195,
    imageUrl: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400&h=400&fit=crop',
    plays: 4200,
    likes: 356
  }
];
