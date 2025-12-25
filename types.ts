
export type AppTab = 'vision' | 'voice' | 'songs' | 'questions';

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export interface GeneratedAudio {
  id: string;
  text: string;
  voice: string;
  url?: string;
  blob?: Uint8Array;
  timestamp: number;
}

export const PREBUILT_VOICES = [
  { name: 'Kore', label: 'Balanced & Clear' },
  { name: 'Puck', label: 'Deep & Energetic' },
  { name: 'Fenrir', label: 'Warm & Wise' },
  { name: 'Zephyr', label: 'Soft & Ethereal' },
  { name: 'Charon', label: 'Gravelly & Intense' },
  { name: 'Aoede', label: 'Melodic & Bright' },
  { name: 'Erebus', label: 'Deep & Mysterious' },
  { name: 'Nyx', label: 'Soft & Whispering' },
  { name: 'Selene', label: 'Calm & Soothing' },
  { name: 'Helios', label: 'Bold & Radiant' },
  { name: 'Atlas', label: 'Solid & Authoritative' },
  { name: 'Vesper', label: 'Velvet & Dark' },
  { name: 'Orion', label: 'Cinematic & Wide' },
  { name: 'Lyra', label: 'Lyrical & Sweet' },
  { name: 'Gaia', label: 'Grounding & Organic' },
  { name: 'Chronos', label: 'Ancient & Steady' },
  { name: 'Astra', label: 'Star-bright & Precise' },
  { name: 'Juno', label: 'Commanding & Rich' },
  { name: 'Hermes', label: 'Swift & Articulate' },
  { name: 'Hestia', label: 'Cozy & Familiar' },
  { name: 'Sol', label: 'Burning & High-Def' },
  { name: 'Luna', label: 'Silver & Serene' },
  { name: 'Titan', label: 'Heavy & Rumbling' },
  { name: 'Sprite', label: 'Light & Spirited' },
  { name: 'Muse', label: 'Inspired & Fluid' },
  { name: 'Echo', label: 'Enigmatic & Airy' },
  { name: 'Nova', label: 'Bursting & Vibrant' },
  { name: 'Pulse', label: 'Electric & Modern' },
  { name: 'Flux', label: 'Shifting & Smooth' },
  { name: 'Ion', label: 'Crisp & Technical' }
];

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export interface WorldSongGenre {
  id: string;
  name: string;
  region: string;
  description: string;
  visualPrompt: string;
  voicePrompt: string;
  color: string;
  spotifyId: string; // Spotify Playlist or Track ID
}

export const WORLD_SONGS: WorldSongGenre[] = [
  {
    id: '1',
    name: 'Afrobeat',
    region: 'West Africa',
    description: 'A vibrant fusion of traditional Yoruba music, jazz, and highlife.',
    visualPrompt: 'A vibrant Nigerian street festival, people dancing to Afrobeat, sunset colors, energetic oil painting style, hyper-detailed.',
    voicePrompt: 'The rhythm of the heart beats in the drums of Lagos. Afrobeat is not just music; it is the pulse of a revolution.',
    color: 'from-orange-500 to-red-600',
    spotifyId: '37i9dQZF1DX6S9Jve07798'
  },
  {
    id: '2',
    name: 'Bossa Nova',
    region: 'Brazil',
    description: 'Smooth, lyrical fusion of samba and jazz with soft vocals.',
    visualPrompt: 'A quiet evening on Ipanema beach, soft candlelight, a vintage guitar resting against a palm tree, cinematic lighting, 8k.',
    voicePrompt: 'Close your eyes and let the soft waves of Rio carry you. Bossa Nova is a whisper of the sea and a touch of the breeze.',
    color: 'from-cyan-500 to-blue-600',
    spotifyId: '37i9dQZF1DX4v9jOnTqodp'
  },
  {
    id: '3',
    name: 'J-Pop',
    region: 'Japan',
    description: 'High-energy, colorful pop music with electronic and rock influences.',
    visualPrompt: 'A futuristic Tokyo neon cityscape, holographic J-Pop idols performing, vibrant pink and blue aesthetics, anime art style.',
    voicePrompt: 'In the bright lights of Shibuya, melody becomes color. J-Pop is the sound of tomorrow, today.',
    color: 'from-pink-500 to-purple-600',
    spotifyId: '37i9dQZF1DXdbX4ghIuNYZ'
  },
  {
    id: '4',
    name: 'Celtic Folk',
    region: 'Ireland/Scotland',
    description: 'Mystical melodies played on harps, fiddles, and bagpipes.',
    visualPrompt: 'Mystical green highlands of Ireland, fog rolling over ancient ruins, a bard with a harp, ethereal lighting, fantasy art.',
    voicePrompt: 'The winds of the North carry secrets of old. Listen to the fiddle, for it tells the story of our ancestors.',
    color: 'from-emerald-500 to-green-700',
    spotifyId: '37i9dQZF1DX0S8unUis701'
  },
  {
    id: '5',
    name: 'Flamenco',
    region: 'Spain',
    description: 'Passionate and rhythmic folk music involving singing, guitar, and dance.',
    visualPrompt: 'A dramatic flamenco performance in Seville, flying red skirts, intense facial expressions, shadows and firelight, cinematic.',
    voicePrompt: 'The soul of Spain is found in the strike of a heel and the weep of a guitar. Flamenco is pure passion unleashed.',
    color: 'from-red-600 to-rose-800',
    spotifyId: '37i9dQZF1DX9u8In68iH28'
  },
  {
    id: '6',
    name: 'Reggae',
    region: 'Jamaica',
    description: 'Laid-back, bass-heavy rhythm emphasizing the offbeat.',
    visualPrompt: 'A tropical Jamaican paradise, golden hour sun, vintage sound system in a lush garden, Rasta colors, dreamy atmosphere.',
    voicePrompt: 'One love, one heart. Let the bass line ground your spirit and the rhythm lift your soul.',
    color: 'from-yellow-500 to-green-600',
    spotifyId: '37i9dQZF1DXbS8unUis701'
  },
  {
    id: '7',
    name: 'Salsa',
    region: 'Caribbean/Latin America',
    description: 'A spicy, high-tempo dance music with complex brass arrangements.',
    visualPrompt: 'A crowded Havana club, steam rising, vibrant brass instruments, silhouettes dancing, warm golden lighting.',
    voicePrompt: 'Salsa is the spice of life. Every step is a heartbeat, and every beat is a celebration.',
    color: 'from-amber-600 to-orange-700',
    spotifyId: '37i9dQZF1DX2pSTOxoPbx9'
  },
  {
    id: '8',
    name: 'K-Pop',
    region: 'South Korea',
    description: 'Polished, high-production pop with synchronized choreography.',
    visualPrompt: 'A high-tech concert stage in Seoul, laser lights, synchronized dancers, futuristic fashion, ultra-modern aesthetic.',
    voicePrompt: 'A global phenomenon that knows no borders. K-Pop is the perfect harmony of precision and soul.',
    color: 'from-indigo-500 to-fuchsia-600',
    spotifyId: '37i9dQZF1DX9tPFwB86tYg'
  }
];
