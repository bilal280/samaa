// src/client/api.ts

// بيانات وهمية للتصنيفات
const mockCategories = [
  {
    id: 'cat1',
    name: 'أناشيد إسلامية',
    description: 'مجموعة من الأناشيد الإسلامية الجميلة',
    imageUrl: 'https://example.com/islamic.jpg',
    isActive: true,
    createdAt: new Date().toISOString(),
    _count: { tracks: 5 }
  },
  {
    id: 'cat2',
    name: 'أناشيد وطنية',
    description: 'مجموعة من الأناشيد الوطنية',
    imageUrl: 'https://example.com/national.jpg',
    isActive: true,
    createdAt: new Date().toISOString(),
    _count: { tracks: 3 }
  }
];

// بيانات وهمية للمنشدين
const mockArtists = [
  {
    id: 'art1',
    name: 'مشاري راشد العفاسي',
    biography: 'منشد كويتي مشهور، ولد في الكويت عام 1976. اشتهر بصوته العذب وأدائه المميز للقرآن الكريم والأناشيد الإسلامية.',
    imageUrl: 'https://example.com/mishary.jpg',
    isActive: true,
    createdAt: new Date().toISOString(),
    _count: { tracks: 15 }
  },
  {
    id: 'art2',
    name: 'أبو علي',
    biography: 'منشد سوري معروف بأناشيده الوطنية والإسلامية. له العديد من الألبومات المميزة التي لاقت استحسان الجمهور.',
    imageUrl: 'https://example.com/abuali.jpg',
    isActive: true,
    createdAt: new Date().toISOString(),
    _count: { tracks: 8 }
  },
  {
    id: 'art3',
    name: 'ماهر زين',
    biography: 'مغني وملحن لبناني سويدي، ولد عام 1981. اشتهر بأغانيه الإسلامية باللغتين العربية والإنجليزية.',
    imageUrl: 'https://example.com/maher.jpg',
    isActive: true,
    createdAt: new Date().toISOString(),
    _count: { tracks: 12 }
  },
  {
    id: 'art4',
    name: 'سامي يوسف',
    biography: 'مغني وملحن بريطاني من أصول أذربيجانية، ولد عام 1980. يعتبر من أشهر منشدي الموسيقى الإسلامية المعاصرة.',
    imageUrl: 'https://example.com/sami.jpg',
    isActive: true,
    createdAt: new Date().toISOString(),
    _count: { tracks: 10 }
  }
];

// بيانات وهمية للمسارات
const mockTracks = [
  {
    id: 'track1',
    title: 'طلع البدر علينا',
    artistId: 'art1',
    categoryId: 'cat1',
    album: 'أناشيد نبوية',
    duration: 240,
    audioUrl: 'https://example.com/audio/tala-al-badr.mp3',
    coverUrl: 'https://example.com/covers/tala-al-badr.jpg',
    lyrics: 'طلع البدر علينا من ثنيات الوداع...',
    isActive: true,
    playCount: 1500,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    artist: mockArtists[0],
    category: mockCategories[0],
    _count: { favorites: 120 }
  },
  {
    id: 'track2',
    title: 'قصيدة بردة',
    artistId: 'art1',
    categoryId: 'cat1',
    album: 'قصائد',
    duration: 320,
    audioUrl: 'https://example.com/audio/burda.mp3',
    coverUrl: 'https://example.com/covers/burda.jpg',
    lyrics: 'مولاي صل وسلم دائما أبدا...',
    isActive: true,
    playCount: 1200,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    artist: mockArtists[0],
    category: mockCategories[0],
    _count: { favorites: 100 }
  },
  {
    id: 'track3',
    title: 'موطني',
    artistId: 'art2',
    categoryId: 'cat2',
    album: 'أناشيد وطنية',
    duration: 180,
    audioUrl: 'https://example.com/audio/mawtini.mp3',
    coverUrl: 'https://example.com/covers/mawtini.jpg',
    lyrics: 'موطني موطني...',
    isActive: true,
    playCount: 800,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    artist: mockArtists[1],
    category: mockCategories[1],
    _count: { favorites: 80 }
  },
  {
    id: 'track4',
    title: 'رحمن يا رحمن',
    artistId: 'art3',
    categoryId: 'cat1',
    album: 'فرجيفنس',
    duration: 210,
    audioUrl: 'https://example.com/audio/rahman.mp3',
    coverUrl: 'https://example.com/covers/rahman.jpg',
    lyrics: 'رحمن يا رحمن...',
    isActive: true,
    playCount: 950,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    artist: mockArtists[2],
    category: mockCategories[0],
    _count: { favorites: 95 }
  },
  {
    id: 'track5',
    title: 'حسبي ربي',
    artistId: 'art4',
    categoryId: 'cat1',
    album: 'ويريفر يو آر',
    duration: 240,
    audioUrl: 'https://example.com/audio/hasbi-rabbi.mp3',
    coverUrl: 'https://example.com/covers/hasbi-rabbi.jpg',
    lyrics: 'حسبي ربي جل الله...',
    isActive: true,
    playCount: 1100,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    artist: mockArtists[3],
    category: mockCategories[0],
    _count: { favorites: 110 }
  }
];

// بيانات وهمية للإعلانات
const mockAds = [
  {
    id: 'ad1',
    title: 'إعلان تجريبي',
    description: 'هذا إعلان تجريبي',
    audioUrl: 'https://example.com/ads/ad1.mp3',
    imageUrl: 'https://example.com/ads/ad1.jpg',
    isActive: true,
    frequency: 3,
    priority: 1,
    startDate: new Date().toISOString(),
    endDate: null,
    playCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// بيانات وهمية للتبرعات
const mockDonations = [
  {
    id: 'don1',
    userId: 'user1',
    artistId: 'art1',
    amount: 50,
    message: 'جزاك الله خيرًا على أناشيدك الرائعة',
    createdAt: new Date().toISOString(),
    user: { id: 'user1', name: 'أحمد محمد' }
  },
  {
    id: 'don2',
    userId: 'user2',
    artistId: 'art1',
    amount: 100,
    message: 'استمر في عملك الرائع',
    createdAt: new Date().toISOString(),
    user: { id: 'user2', name: 'محمد علي' }
  },
  {
    id: 'don3',
    userId: 'user3',
    artistId: 'art3',
    amount: 75,
    message: 'أحب أناشيدك كثيرًا',
    createdAt: new Date().toISOString(),
    user: { id: 'user3', name: 'خالد أحمد' }
  }
];

export const apiClient = {
  // Popular tracks for homepage
  getPopularTracks: async () => {
    console.log('Fetching popular tracks...');
    return [...mockTracks].sort((a, b) => b.playCount - a.playCount);
  },
  
  // Recent tracks
  getRecentTracks: async () => {
    console.log('Fetching recent tracks...');
    return [...mockTracks].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  
  // Categories
  listCategories: async () => {
    console.log('Fetching categories...');
    return mockCategories;
  },
  
  getCategory: async ({ id }: { id: string }) => {
    console.log(`Fetching category with id: ${id}`);
    const category = mockCategories.find(cat => cat.id === id);
    
    if (!category) {
      throw new Error('Category not found');
    }
    
    return {
      ...category,
      tracks: mockTracks.filter(track => track.categoryId === id)
    };
  },
  
  // Tracks
  listTracks: async () => {
    console.log('Fetching all tracks...');
    return mockTracks;
  },
  
  getTrack: async ({ id }: { id: string }) => {
    console.log(`Fetching track with id: ${id}`);
    const track = mockTracks.find(track => track.id === id);
    
    if (!track) {
      throw new Error('Track not found');
    }
    
    return track;
  },
  
  searchTracks: async ({ query }: { query: string }) => {
    console.log(`Searching tracks with query: ${query}`);
    if (!query.trim()) {
      return [];
    }
    
    const lowerQuery = query.toLowerCase();
    return mockTracks.filter(track => 
      track.title.toLowerCase().includes(lowerQuery) || 
      track.artist.name.toLowerCase().includes(lowerQuery) || 
      (track.album && track.album.toLowerCase().includes(lowerQuery))
    );
  },
  
  // Artists
  listArtists: async () => {
    console.log('Fetching artists...');
    return mockArtists;
  },
  
  getArtist: async ({ id }: { id: string }) => {
    console.log(`Fetching artist with id: ${id}`);
    const artist = mockArtists.find(artist => artist.id === id);
    
    if (!artist) {
      throw new Error('Artist not found');
    }
    
    // إضافة المسارات الخاصة بالمنشد
    const artistTracks = mockTracks.filter(track => track.artistId === id);
    
    return {
      ...artist,
      tracks: artistTracks
    };
  },
  
  getArtistDonations: async ({ artistId }: { artistId: string }) => {
    console.log(`Fetching donations for artist: ${artistId}`);
    return mockDonations.filter(donation => donation.artistId === artistId);
  },
  
  // Advertisements
  getActiveAdvertisements: async () => {
    console.log('Fetching active advertisements...');
    return mockAds;
  },
  
  // User favorites
  checkFavoriteStatus: async ({ trackId }: { trackId: string }) => {
    console.log(`Checking favorite status for track: ${trackId}`);
    return { isFavorite: false };
  },
  
  toggleFavorite: async ({ trackId }: { trackId: string }) => {
    console.log(`Toggling favorite for track: ${trackId}`);
    return { isFavorite: true };
  },
  
  getUserFavorites: async () => {
    console.log('Fetching user favorites...');
    return [];
  },
  
  // Playlists
  getUserPlaylists: async () => {
    console.log('Fetching user playlists...');
    return [];
  },
  
  createPlaylist: async (params: any) => {
    console.log('Creating playlist:', params);
    return { id: 'new-playlist', ...params };
  },
  
  // Admin
  checkAdminStatus: async () => {
    console.log('Checking admin status...');
    return { isAdmin: false };
  },
  
  getEnhancedAdminStats: async () => {
    console.log('Fetching admin stats...');
    return {
      totalTracks: mockTracks.length,
      totalUsers: 10,
      totalPlaylists: 5,
      totalPlays: mockTracks.reduce((sum, track) => sum + track.playCount, 0),
      totalCategories: mockCategories.length,
      totalArtists: mockArtists.length
    };
  },
  
  // User
  getUserDonations: async () => {
    console.log('Fetching user donations...');
    return [];
  },
  
  getUserNotifications: async () => {
    console.log('Fetching user notifications...');
    return [];
  },
  
  getUnreadNotificationCount: async () => {
    console.log('Fetching unread notification count...');
    return { count: 0 };
  }
};

export type inferRPCOutputType<T> = ReturnType<T>;
export type inferRPCInputType<T> = Parameters<T>[0];
