import React, { useState, useRef, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
  useParams,
} from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Home,
  Search,
  Heart,
  User,
  Settings,
  Play,
  Pause,
  Plus,
  Music,
  Loader2,
  Grid3X3,
  Users,
  ArrowLeft,
  Mic,
  SkipBack,
  SkipForward,
  Volume2,
  Shuffle,
  Repeat,
  Download,
  Share,
  Languages,
  LogIn,
  Shield,
  Moon,
  Sun,
  MoreVertical,
  DollarSign,
  Gift,
  Bell,
} from "lucide-react";
import { apiClient } from "~/client/api";
import { useAuth, useToast } from "~/client/utils";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Textarea,
  Badge,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "~/components/ui";

// Theme Context
const ThemeContext = React.createContext<{
  theme: string;
  setTheme: (theme: string) => void;
} | null>(null);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") || "light";
    }
    return "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

// Language Context
const LanguageContext = React.createContext<{
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
} | null>(null);

function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState("ar");

  const translations = {
    ar: {
      appName: "سماع",
      appTagline: "منصة موسيقية شاملة للاستماع والاستمتاع",
      heroTitle: "اكتشف عالم الأناشيد الجميلة",
      heroDescription:
        "استمع إلى أجمل الأناشيد الإسلامية والوطنية والتراثية من أشهر المنشدين في العالم العربي",
      categories: "التصنيفات",
      popularTracks: "الأناشيد الشائعة",
      recentTracks: "الأناشيد الحديثة",
      advertisements: "الإعلانات",
      profile: "الملف الشخصي",
      login: "تسجيل الدخول",
      register: "إنشاء حساب",
      dashboard: "لوحة التحكم",
      viewAll: "عرض الكل",
    },
    en: {
      appName: "Sama'a",
      appTagline: "Comprehensive Music Platform for Listening and Enjoyment",
      heroTitle: "Discover the World of Beautiful Chants",
      heroDescription:
        "Listen to the most beautiful Islamic, patriotic and traditional chants from the most famous chanters in the Arab world",
      categories: "Categories",
      popularTracks: "Popular Tracks",
      recentTracks: "Recent Tracks",
      advertisements: "Advertisements",
      profile: "Profile",
      login: "Login",
      register: "Register",
      dashboard: "Dashboard",
      viewAll: "View All",
    },
  };

  const t = (key: string) => {
    return (
      translations[language as keyof typeof translations]?.[
        key as keyof typeof translations.ar
      ] || key
    );
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

function useLanguage() {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}

// Top Header Component
function TopHeader() {
  const auth = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { data: isAdmin } = useQuery(
    ["checkAdminStatus"],
    apiClient.checkAdminStatus,
    { enabled: auth.status === "authenticated" },
  );
  const { data: unreadCount } = useQuery(
    ["unreadNotificationCount"],
    apiClient.getUnreadNotificationCount,
    { enabled: auth.status === "authenticated" },
  );

  const toggleLanguage = () => {
    setLanguage(language === "ar" ? "en" : "ar");
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/10 shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-80 transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary/80 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all duration-300 group-hover:scale-105">
              <Music className="h-7 w-7 text-white drop-shadow-lg" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent drop-shadow-sm">
                {t("appName")}
              </span>
              <span className="text-xs text-muted-foreground hidden sm:block">
                {t("appTagline")}
              </span>
            </div>
          </Link>

          {/* Right Side Menu */}
          <div className="flex items-center gap-3">
            {auth.status === "authenticated" ? (
              <>
                {/* Notifications Bell */}
                <Link to="/notifications" className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="relative p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105 shadow-lg"
                  >
                    <Bell className="h-5 w-5 text-foreground" />
                    {unreadCount && unreadCount.count > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                        <span className="text-xs font-bold text-white">
                          {unreadCount.count > 9 ? "9+" : unreadCount.count}
                        </span>
                      </div>
                    )}
                  </Button>
                </Link>

                {/* User Avatar Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="relative p-1 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 backdrop-blur-sm border-2 border-primary/30 hover:border-primary/50 transition-all duration-300 hover:scale-105 shadow-lg"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-inner">
                        <User className="h-5 w-5 text-white" />
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-64 bg-background/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-2"
                  >
                    {/* User Info Header */}
                    <div className="px-3 py-4 border-b border-white/10 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                          <User className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            مستخدم مسجل
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {auth.userId?.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Profile Link */}
                    <DropdownMenuItem
                      asChild
                      className="cursor-pointer rounded-xl mb-1"
                    >
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 p-3"
                      >
                        <User className="h-5 w-5 text-primary" />
                        <span className="font-medium">{t("profile")}</span>
                      </Link>
                    </DropdownMenuItem>

                    {/* Admin Dashboard */}
                    {isAdmin?.isAdmin && (
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl mb-1"
                      >
                        <Link
                          to="/admin"
                          className="flex items-center gap-3 p-3"
                        >
                          <Shield className="h-5 w-5 text-primary" />
                          <span className="font-medium">{t("dashboard")}</span>
                          <Badge
                            variant="secondary"
                            className="ml-auto text-xs bg-primary/10 text-primary"
                          >
                            إدارة
                          </Badge>
                        </Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator className="bg-white/10 my-2" />

                    {/* Theme Toggle */}
                    <DropdownMenuItem
                      onClick={toggleTheme}
                      className="cursor-pointer rounded-xl mb-1 p-3"
                    >
                      <div className="flex items-center gap-3">
                        {theme === "light" ? (
                          <Moon className="h-5 w-5 text-primary" />
                        ) : (
                          <Sun className="h-5 w-5 text-primary" />
                        )}
                        <span className="font-medium">
                          {theme === "light" ? "الوضع الليلي" : "الوضع النهاري"}
                        </span>
                      </div>
                    </DropdownMenuItem>

                    {/* Language Toggle */}
                    <DropdownMenuItem
                      onClick={toggleLanguage}
                      className="cursor-pointer rounded-xl mb-1 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Languages className="h-5 w-5 text-primary" />
                        <span className="font-medium">
                          {language === "ar" ? "English" : "العربية"}
                        </span>
                      </div>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-white/10 my-2" />

                    {/* Settings */}
                    <DropdownMenuItem className="cursor-pointer rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        <Settings className="h-5 w-5 text-primary" />
                        <span className="font-medium">الإعدادات</span>
                      </div>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                {/* Login Button */}
                <Button
                  onClick={() => auth.signIn()}
                  variant="ghost"
                  size="sm"
                  className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105 shadow-lg rounded-full px-6"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  <span className="font-medium">{t("login")}</span>
                </Button>

                {/* Quick Actions Menu for Non-authenticated Users */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105 shadow-lg"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 bg-background/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-2"
                  >
                    {/* Theme Toggle */}
                    <DropdownMenuItem
                      onClick={toggleTheme}
                      className="cursor-pointer rounded-xl mb-1 p-3"
                    >
                      <div className="flex items-center gap-3">
                        {theme === "light" ? (
                          <Moon className="h-5 w-5 text-primary" />
                        ) : (
                          <Sun className="h-5 w-5 text-primary" />
                        )}
                        <span className="font-medium">
                          {theme === "light" ? "الوضع الليلي" : "الوضع النهاري"}
                        </span>
                      </div>
                    </DropdownMenuItem>

                    {/* Language Toggle */}
                    <DropdownMenuItem
                      onClick={toggleLanguage}
                      className="cursor-pointer rounded-xl mb-1 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Languages className="h-5 w-5 text-primary" />
                        <span className="font-medium">
                          {language === "ar" ? "English" : "العربية"}
                        </span>
                      </div>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-white/10 my-2" />

                    {/* Settings */}
                    <DropdownMenuItem className="cursor-pointer rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        <Settings className="h-5 w-5 text-primary" />
                        <span className="font-medium">الإعدادات</span>
                      </div>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

// Hero Section Component
function HeroSection() {
  return (
    <section className="hero-section mb-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/90 via-accent/80 to-primary/70 shadow-2xl">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')",
          }}
        />

        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-transparent to-accent/60" />

        {/* Content */}
        <div className="relative z-10 px-8 py-12 md:py-16">
          <div className="max-w-4xl mx-auto text-center">
            {/* Welcome Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-6">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="text-white/90 text-sm font-medium">
                مرحباً بك في منصة سماع
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              <span className="block bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                اكتشف عالم
              </span>
              <span className="block bg-gradient-to-r from-yellow-200 to-white bg-clip-text text-transparent">
                الأناشيد الجميلة
              </span>
            </h1>

            {/* Description */}
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-8 leading-relaxed">
              استمع إلى أجمل الأناشيد الإسلامية والوطنية من أشهر المنشدين
              <br className="hidden md:block" />
              <span className="text-yellow-200">في رحلة روحانية مميزة</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/tracks">
                <Button className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                  <Music className="h-5 w-5 mr-2" />
                  استكشف الأناشيد
                </Button>
              </Link>
              <Link to="/categories">
                <Button
                  variant="outline"
                  className="border-2 border-white/50 text-white hover:bg-white/10 backdrop-blur-sm font-semibold px-8 py-3 rounded-full transition-all duration-300"
                >
                  <Grid3X3 className="h-5 w-5 mr-2" />
                  تصفح التصنيفات
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mt-12 pt-8 border-t border-white/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">1000+</div>
                <div className="text-white/70 text-sm">أنشودة</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">50+</div>
                <div className="text-white/70 text-sm">منشد</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">10+</div>
                <div className="text-white/70 text-sm">تصنيف</div>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm animate-pulse" />
        <div
          className="absolute bottom-10 left-10 w-16 h-16 rounded-full bg-yellow-200/20 backdrop-blur-sm animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 left-20 w-8 h-8 rounded-full bg-white/20 animate-bounce"
          style={{ animationDelay: "2s" }}
        />
      </div>
    </section>
  );
}

// Types
type Track = {
  id: string;
  title: string;
  artist: {
    id: string;
    name: string;
    biography: string | null;
    imageUrl: string | null;
  };
  category: {
    id: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
  };
  album: string | null;
  duration: number;
  audioUrl: string;
  coverUrl: string | null;
  lyrics: string | null;
  playCount: number;
  _count: { favorites: number };
};

// Now using real data from the database instead of mock data

// Audio Player Context
const AudioPlayerContext = React.createContext<{
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  tracksPlayed: number;
  playTrack: (track: Track) => void;
  togglePlay: () => void;
  setVolume: (volume: number) => void;
  seekTo: (time: number) => void;
  playAd: (adUrl: string) => void;
} | null>(null);

function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [tracksPlayed, setTracksPlayed] = useState(0);
  const [isPlayingAd, setIsPlayingAd] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const adAudioRef = useRef<HTMLAudioElement>(null);

  const { data: activeAds = [] } = useQuery(
    ["activeAdvertisements"],
    apiClient.getActiveAdvertisements,
  );

  const recordAdPlayMutation = useMutation(apiClient.recordAdPlay);

  const playTrack = (track: Track) => {
    // Check if we should play an ad before the track
    const shouldPlayAd = tracksPlayed > 0 && activeAds.length > 0;

    if (shouldPlayAd) {
      // Find the ad with highest priority that should play based on frequency
      const eligibleAds = activeAds.filter(
        (ad) => tracksPlayed % ad.frequency === 0,
      );

      if (eligibleAds.length > 0) {
        const selectedAd = eligibleAds.sort(
          (a, b) => b.priority - a.priority,
        )[0];
        if (selectedAd) {
          playAd(selectedAd.audioUrl, selectedAd.id);
          // Set the track to play after the ad
          setTimeout(() => {
            setCurrentTrack(track);
            setIsPlaying(true);
            setTracksPlayed((prev) => prev + 1);
          }, 100);
          return;
        }
      }
    }

    setCurrentTrack(track);
    setIsPlaying(true);
    setTracksPlayed((prev) => prev + 1);
  };

  const playAd = (adUrl: string, adId?: string) => {
    if (adAudioRef.current) {
      setIsPlayingAd(true);
      setIsPlaying(false); // Pause current track

      adAudioRef.current.src = adUrl;
      adAudioRef.current.volume = volume;
      adAudioRef.current.play();

      if (adId) {
        recordAdPlayMutation.mutate({ adId });
      }
    }
  };

  const togglePlay = () => {
    if (isPlayingAd) return; // Don't allow control during ads

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    if (adAudioRef.current) {
      adAudioRef.current.volume = newVolume;
    }
  };

  const seekTo = (time: number) => {
    if (isPlayingAd) return; // Don't allow seeking during ads

    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.src = currentTrack.audioUrl;
    audio.volume = volume;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    if (isPlaying && !isPlayingAd) {
      audio.play();
    }

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentTrack, isPlaying, volume, isPlayingAd]);

  useEffect(() => {
    const adAudio = adAudioRef.current;
    if (!adAudio) return;

    const handleAdEnded = () => {
      setIsPlayingAd(false);
      // Resume normal playback
      if (currentTrack && audioRef.current) {
        setIsPlaying(true);
      }
    };

    adAudio.addEventListener("ended", handleAdEnded);

    return () => {
      adAudio.removeEventListener("ended", handleAdEnded);
    };
  }, [currentTrack]);

  return (
    <AudioPlayerContext.Provider
      value={{
        currentTrack,
        isPlaying: isPlayingAd ? true : isPlaying,
        currentTime,
        duration,
        volume,
        tracksPlayed,
        playTrack,
        togglePlay,
        setVolume: handleVolumeChange,
        seekTo,
        playAd,
      }}
    >
      {children}
      <audio ref={audioRef} />
      <audio ref={adAudioRef} />
      {isPlayingAd && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-primary text-primary-foreground p-2 text-center text-sm">
          🎵 يتم تشغيل إعلان... سيتم استكمال الأنشودة بعد قليل
        </div>
      )}
    </AudioPlayerContext.Provider>
  );
}

function useAudioPlayer() {
  const context = React.useContext(AudioPlayerContext);
  if (!context) {
    throw new Error("useAudioPlayer must be used within AudioPlayerProvider");
  }
  return context;
}

// Advertisement Card Component
function AdvertisementCard({ ad }: { ad: any }) {
  const { playAd } = useAudioPlayer();

  const handlePlayAd = () => {
    playAd(ad.audioUrl);
  };

  return (
    <Card className="track-card-hover cursor-pointer" onClick={handlePlayAd}>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          {ad.imageUrl ? (
            <img
              src={ad.imageUrl}
              alt={ad.title}
              className="w-16 h-16 rounded-lg object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
              <Volume2 className="h-8 w-8 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground truncate">
                {ad.title}
              </h3>
              <Badge variant="outline" className="text-xs">
                إعلان
              </Badge>
            </div>
            {ad.description && (
              <p className="text-sm text-muted-foreground truncate">
                {ad.description}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {ad.playCount} تشغيل
            </p>
          </div>
          <Button variant="secondary" size="sm">
            <Play className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Components
// Enhanced Track Card with Dynamic Colors
function EnhancedTrackCard({
  track,
  colorScheme,
  index,
}: {
  track: Track;
  colorScheme: any;
  index: number;
}) {
  const { playTrack, currentTrack, isPlaying } = useAudioPlayer();
  const { toast } = useToast();
  const auth = useAuth();
  const queryClient = useQueryClient();

  const { data: favoriteStatus } = useQuery(["favoriteStatus", track.id], () =>
    apiClient.checkFavoriteStatus({ trackId: track.id }),
  );

  const toggleFavoriteMutation = useMutation(apiClient.toggleFavorite, {
    onSuccess: () => {
      queryClient.invalidateQueries(["favoriteStatus", track.id]);
      queryClient.invalidateQueries(["userFavorites"]);
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "يجب تسجيل الدخول أولاً",
      });
    },
  });

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const isCurrentTrack = currentTrack?.id === track.id;

  return (
    <Card
      className={`group hover:shadow-xl transition-all duration-300 ${colorScheme.border} border-2 hover:scale-[1.02] cursor-pointer overflow-hidden`}
    >
      <CardContent className="p-0">
        <div className="flex items-center">
          {/* Track Number & Cover */}
          <div className="flex items-center gap-4 p-4">
            <div
              className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colorScheme.primary} flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-110 transition-transform`}
            >
              {index + 1}
            </div>
            {track.coverUrl ? (
              <img
                src={track.coverUrl}
                alt={track.title}
                className="w-16 h-16 rounded-xl object-cover shadow-md group-hover:shadow-lg transition-shadow"
              />
            ) : (
              <div
                className={`w-16 h-16 rounded-xl ${colorScheme.secondary} flex items-center justify-center shadow-md`}
              >
                <Music className={`h-8 w-8 ${colorScheme.accent}`} />
              </div>
            )}
          </div>

          {/* Track Info */}
          <div className="flex-1 min-w-0 p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">
                  {track.title}
                </h3>
                <p className="text-muted-foreground truncate">
                  {track.artist.name}
                </p>
                {track.album && (
                  <p className="text-sm text-muted-foreground truncate">
                    {track.album}
                  </p>
                )}
                <div className="flex items-center gap-4 mt-2">
                  <span className={`text-sm ${colorScheme.accent} font-medium`}>
                    {formatDuration(track.duration)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {track.playCount} تشغيل
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {track._count.favorites} إعجاب
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 ml-4">
                {auth.status === "authenticated" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteMutation.mutate({ trackId: track.id });
                    }}
                    disabled={toggleFavoriteMutation.isLoading}
                    className="hover:bg-red-50 hover:text-red-500 transition-colors"
                  >
                    <Heart
                      className={`h-5 w-5 transition-all ${
                        favoriteStatus?.isFavorite
                          ? "fill-red-500 text-red-500 scale-110"
                          : "hover:scale-110"
                      }`}
                    />
                  </Button>
                )}
                <Button
                  variant={isCurrentTrack ? "default" : "secondary"}
                  size="sm"
                  onClick={() => playTrack(track)}
                  className={`${isCurrentTrack ? `bg-gradient-to-r ${colorScheme.primary} hover:opacity-90` : ""} shadow-md hover:shadow-lg transition-all`}
                >
                  {isCurrentTrack && isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar for Current Track */}
        {isCurrentTrack && (
          <div className="px-4 pb-4">
            <div className="w-full bg-secondary rounded-full h-2">
              <div
                className={`bg-gradient-to-r ${colorScheme.primary} h-2 rounded-full transition-all duration-300`}
                style={{ width: "45%" }} // This would be dynamic based on actual progress
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TrackCard({
  track,
  showPlayButton = true,
  showAddToPlaylist = true,
}: {
  track: Track;
  showPlayButton?: boolean;
  showAddToPlaylist?: boolean;
}) {
  const { playTrack, currentTrack, isPlaying } = useAudioPlayer();
  const { toast } = useToast();
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [showPlaylistDialog, setShowPlaylistDialog] = useState(false);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const { data: favoriteStatus } = useQuery(["favoriteStatus", track.id], () =>
    apiClient.checkFavoriteStatus({ trackId: track.id }),
  );

  const { data: playlists = [] } = useQuery(
    ["userPlaylists"],
    apiClient.getUserPlaylists,
    { enabled: auth.status === "authenticated" },
  );

  const toggleFavoriteMutation = useMutation(apiClient.toggleFavorite, {
    onSuccess: () => {
      queryClient.invalidateQueries(["favoriteStatus", track.id]);
      queryClient.invalidateQueries(["userFavorites"]);
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "يجب تسجيل الدخول أولاً",
      });
    },
  });

  const addToPlaylistMutation = useMutation(apiClient.addTrackToPlaylist, {
    onSuccess: () => {
      queryClient.invalidateQueries(["userPlaylists"]);
      setShowPlaylistDialog(false);
      toast({
        title: "تم بنجاح",
        description: "تم إضافة الأنشودة إلى القائمة",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ",
        description: error?.message || "فشل في إضافة الأنشودة",
      });
    },
  });

  const createPlaylistMutation = useMutation(apiClient.createPlaylist, {
    onSuccess: (newPlaylist) => {
      queryClient.invalidateQueries(["userPlaylists"]);
      // Add track to the newly created playlist
      addToPlaylistMutation.mutate({
        playlistId: newPlaylist.id,
        trackId: track.id,
      });
      setShowCreatePlaylist(false);
      setNewPlaylistName("");
      toast({
        title: "تم بنجاح",
        description: `تم إنشاء قائمة "${newPlaylist.name}" وإضافة الأنشودة`,
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "فشل في إنشاء القائمة",
      });
    },
  });

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const isCurrentTrack = currentTrack?.id === track.id;

  return (
    <>
      <Card className="track-card-hover cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {track.coverUrl && (
              <img
                src={track.coverUrl}
                alt={track.title}
                className="w-16 h-16 rounded-lg object-cover"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">
                {track.title}
              </h3>
              <p className="text-sm text-muted-foreground truncate">
                {track.artist.name}
              </p>
              {track.album && (
                <p className="text-xs text-muted-foreground truncate">
                  {track.album}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-muted-foreground">
                  {formatDuration(track.duration)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {track.playCount} تشغيل
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {auth.status === "authenticated" && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteMutation.mutate({ trackId: track.id });
                    }}
                    disabled={toggleFavoriteMutation.isLoading}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favoriteStatus?.isFavorite
                          ? "fill-red-500 text-red-500"
                          : ""
                      }`}
                    />
                  </Button>
                  {showAddToPlaylist && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPlaylistDialog(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  )}
                </>
              )}
              {showPlayButton && (
                <Button
                  variant={isCurrentTrack ? "default" : "secondary"}
                  size="sm"
                  onClick={() => playTrack(track)}
                >
                  {isCurrentTrack && isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add to Playlist Dialog */}
      <Dialog open={showPlaylistDialog} onOpenChange={setShowPlaylistDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة إلى قائمة تشغيل</DialogTitle>
          </DialogHeader>

          {showCreatePlaylist ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="playlistName">اسم القائمة الجديدة</Label>
                <Input
                  id="playlistName"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="أدخل اسم القائمة"
                  className="mt-1"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    if (newPlaylistName.trim()) {
                      createPlaylistMutation.mutate({
                        name: newPlaylistName.trim(),
                        description: "",
                        isPublic: false,
                      });
                    }
                  }}
                  disabled={
                    !newPlaylistName.trim() || createPlaylistMutation.isLoading
                  }
                  className="flex-1"
                >
                  {createPlaylistMutation.isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  إنشاء القائمة
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCreatePlaylist(false);
                    setNewPlaylistName("");
                  }}
                >
                  إلغاء
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Create New Playlist Button */}
              <Button
                variant="outline"
                className="w-full justify-start h-auto p-3 border-2 border-dashed border-primary/30 hover:border-primary/50 hover:bg-primary/5"
                onClick={() => setShowCreatePlaylist(true)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Plus className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-primary">
                      إنشاء قائمة جديدة
                    </p>
                    <p className="text-sm text-muted-foreground">
                      أنشئ قائمة تشغيل جديدة
                    </p>
                  </div>
                </div>
              </Button>

              {/* Existing Playlists */}
              <div className="max-h-64 overflow-y-auto">
                {playlists.map((playlist) => (
                  <Button
                    key={playlist.id}
                    variant="ghost"
                    className="w-full justify-start h-auto p-3 hover:bg-accent/50"
                    onClick={() =>
                      addToPlaylistMutation.mutate({
                        playlistId: playlist.id,
                        trackId: track.id,
                      })
                    }
                    disabled={addToPlaylistMutation.isLoading}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                        <Music className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium">{playlist.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {playlist._count.tracks} أغنية
                        </p>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>

              {playlists.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  <Music className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>لا توجد قوائم تشغيل</p>
                  <p className="text-sm">أنشئ قائمة جديدة أولاً</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlay, currentTime, duration } =
    useAudioPlayer();
  const location = useLocation();

  if (!currentTrack || location.pathname === "/player") return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Link to="/player">
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t p-4 z-50 cursor-pointer hover:bg-accent/50 transition-colors">
        <div className="flex items-center gap-4">
          {currentTrack.coverUrl && (
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              className="w-12 h-12 rounded object-cover"
            />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">{currentTrack.title}</h4>
            <p className="text-sm text-muted-foreground truncate">
              {currentTrack.artist.name}
            </p>
            <div className="w-full bg-secondary rounded-full h-1 mt-2">
              <div
                className="bg-primary h-1 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              togglePlay();
            }}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>
    </Link>
  );
}

function HomePage() {
  const { t } = useLanguage();
  const { data: popularTracks = [] } = useQuery(
    ["popularTracks"],
    apiClient.getPopularTracks,
  );
  const { data: recentTracks = [] } = useQuery(
    ["recentTracks"],
    apiClient.getRecentTracks,
  );
  const { data: categories = [] } = useQuery(
    ["categories"],
    apiClient.listCategories,
  );
  const { data: artists = [] } = useQuery(["artists"], apiClient.listArtists);
  const { data: activeAds = [] } = useQuery(
    ["activeAdvertisements"],
    apiClient.getActiveAdvertisements,
  );

  return (
    <div className="space-y-8 pb-24">
      <HeroSection />

      {/* New Anasheed Section */}
      <section
        className="animate-fade-in-up"
        style={{ animationDelay: "0.1s" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">الأناشيد الجديدة</h2>
          <Link to="/tracks" className="text-primary text-sm">
            عرض الكل
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {recentTracks.slice(0, 8).map((track) => (
            <div key={track.id} className="flex-shrink-0 w-40">
              <HorizontalTrackCard track={track} />
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Section */}
      <section
        className="animate-fade-in-up"
        style={{ animationDelay: "0.2s" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">مقترح لك</h2>
          <Link to="/tracks" className="text-primary text-sm">
            عرض الكل
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {popularTracks.slice(0, 8).map((track) => (
            <div key={track.id} className="flex-shrink-0 w-40">
              <HorizontalTrackCard track={track} />
            </div>
          ))}
        </div>
      </section>

      {/* Trending Section */}
      <section
        className="animate-fade-in-up"
        style={{ animationDelay: "0.3s" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">الأكثر استماعاً</h2>
          <Link to="/tracks" className="text-primary text-sm">
            عرض الكل
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {popularTracks.slice(0, 8).map((track) => (
            <div key={track.id} className="flex-shrink-0 w-40">
              <HorizontalTrackCard track={track} />
            </div>
          ))}
        </div>
      </section>

      {/* Top Reciters Section */}
      <section
        className="animate-fade-in-up"
        style={{ animationDelay: "0.4s" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">أشهر المنشدين</h2>
          <Link to="/artists" className="text-primary text-sm">
            عرض الكل
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {artists.slice(0, 8).map((artist) => (
            <div key={artist.id} className="flex-shrink-0">
              <Link to={`/artist/${artist.id}`}>
                <div className="w-32 text-center">
                  {artist.imageUrl ? (
                    <img
                      src={artist.imageUrl}
                      alt={artist.name}
                      className="w-24 h-24 rounded-full mx-auto mb-2 object-cover shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full mx-auto mb-2 bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                      <Mic className="h-8 w-8 text-white" />
                    </div>
                  )}
                  <h3 className="font-medium text-sm truncate">
                    {artist.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {artist._count.tracks} أنشودة
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Categories by Theme */}
      <section
        className="animate-fade-in-up"
        style={{ animationDelay: "0.5s" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">تصفح حسب النوع</h2>
          <Link to="/search" className="text-primary text-sm">
            جميع التصنيفات
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {categories.slice(0, 6).map((category) => (
            <Link key={category.id} to={`/category/${category.id}`}>
              <Card className="track-card-hover overflow-hidden">
                <div className="relative h-24">
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <Grid3X3 className="h-8 w-8 text-primary" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <h3 className="font-semibold text-white text-sm">
                      {category.name}
                    </h3>
                    <p className="text-xs text-white/80">
                      {category._count.tracks} أنشودة
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Advertisement Section */}
      {activeAds.length > 0 && (
        <section
          className="animate-fade-in-up"
          style={{ animationDelay: "0.6s" }}
        >
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-4">
              {t("advertisements")}
            </h2>
            <div className="space-y-3">
              {activeAds.slice(0, 2).map((ad) => (
                <AdvertisementCard key={ad.id} ad={ad} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// New component for horizontal track cards
function HorizontalTrackCard({
  track,
  index,
}: {
  track: Track;
  index?: number;
}) {
  const { playTrack, currentTrack, isPlaying } = useAudioPlayer();
  const { toast } = useToast();
  const auth = useAuth();
  const queryClient = useQueryClient();

  const { data: favoriteStatus } = useQuery(["favoriteStatus", track.id], () =>
    apiClient.checkFavoriteStatus({ trackId: track.id }),
  );

  const toggleFavoriteMutation = useMutation(apiClient.toggleFavorite, {
    onSuccess: () => {
      queryClient.invalidateQueries(["favoriteStatus", track.id]);
      queryClient.invalidateQueries(["userFavorites"]);
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "يجب تسجيل الدخول أولاً",
      });
    },
  });

  const isCurrentTrack = currentTrack?.id === track.id;

  return (
    <Card className="track-card-hover overflow-hidden">
      <div className="relative">
        {track.coverUrl ? (
          <img
            src={track.coverUrl}
            alt={track.title}
            className="w-full h-32 object-cover"
          />
        ) : (
          <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <Music className="h-8 w-8 text-primary" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full bg-white/90 hover:bg-white"
            onClick={() => playTrack(track)}
          >
            {isCurrentTrack && isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Track number badge */}
        {typeof index !== "undefined" && (
          <div className="absolute top-3 left-3 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">{index + 1}</span>
          </div>
        )}

        {/* Favorite button */}
        {auth.status === "authenticated" && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 text-white hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavoriteMutation.mutate({ trackId: track.id });
            }}
            disabled={toggleFavoriteMutation.isLoading}
          >
            <Heart
              className={`h-4 w-4 ${
                favoriteStatus?.isFavorite ? "fill-red-500 text-red-500" : ""
              }`}
            />
          </Button>
        )}
      </div>

      <CardContent className="p-3">
        <h3 className="font-semibold text-sm truncate mb-1">{track.title}</h3>
        <p className="text-xs text-muted-foreground truncate">
          {track.artist.name}
        </p>
        <p className="text-xs text-muted-foreground">{track.playCount} تشغيل</p>
      </CardContent>
    </Card>
  );
}

function CategoriesPage() {
  const { data: categories = [] } = useQuery(
    ["categories"],
    apiClient.listCategories,
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 py-4">
        <Link to="/" className="p-2">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="text-2xl font-bold">التصنيفات</h1>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {categories.map((category) => (
          <Link key={category.id} to={`/category/${category.id}`}>
            <Card className="track-card-hover">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Grid3X3 className="h-8 w-8 text-primary" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold">{category.name}</h3>
                    {category.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {category.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {category._count.tracks} أنشودة
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const { data: category, isLoading } = useQuery(
    ["category", id],
    () => apiClient.getCategory({ id: id! }),
    { enabled: !!id },
  );

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        التصنيف غير موجود
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Enhanced Header with Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/30 via-accent/20 to-primary/15 shadow-2xl mb-6">
        {category.imageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40"
            style={{ backgroundImage: `url('${category.imageUrl}')` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/70 via-transparent to-accent/50" />

        <div className="relative z-10 px-6 py-12">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/search"
              className="p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-110 shadow-lg"
            >
              <ArrowLeft className="h-6 w-6 text-white" />
            </Link>
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-2 leading-tight drop-shadow-lg">
                {category.name}
              </h1>
              {category.description && (
                <p className="text-white/90 text-lg leading-relaxed drop-shadow">
                  {category.description}
                </p>
              )}
            </div>
          </div>

          {/* Category Stats */}
          <div className="flex flex-wrap gap-4 text-white/90">
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30 shadow-lg">
              <Music className="h-5 w-5" />
              <span className="font-medium">
                {category.tracks.length} أنشودة
              </span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30 shadow-lg">
              <Grid3X3 className="h-5 w-5" />
              <span className="font-medium">تصنيف</span>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-6 right-6 w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm animate-pulse" />
        <div
          className="absolute bottom-6 left-6 w-12 h-12 rounded-full bg-white/5 backdrop-blur-sm animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Horizontal Scroll Track List */}
      {category.tracks.length > 0 ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">جميع الأناشيد</h2>
            <Badge variant="secondary">{category.tracks.length} أنشودة</Badge>
          </div>

          {/* Horizontal scrolling track cards */}
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {category.tracks.map((track, index) => (
              <div key={track.id} className="flex-shrink-0 w-48">
                <HorizontalTrackCard track={track} index={index} />
              </div>
            ))}
          </div>

          {/* View All Button */}
          <div className="flex justify-center mt-6">
            <Button
              variant="outline"
              size="lg"
              className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30 hover:from-primary/20 hover:to-accent/20 transition-all duration-300"
            >
              <Music className="h-5 w-5 mr-2" />
              عرض جميع الأناشيد كقائمة
            </Button>
          </div>
        </section>
      ) : (
        <div className="text-center py-12 rounded-3xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Music className="h-10 w-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-primary">
            لا توجد أناشيد بعد
          </h3>
          <p className="text-muted-foreground mb-4">
            سيتم إضافة أناشيد في تصنيف "{category.name}" قريباً
          </p>
          <Link to="/">
            <Button className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90">
              <Home className="h-4 w-4 mr-2" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function TracksPage() {
  const { data: tracks = [] } = useQuery(["tracks"], apiClient.listTracks);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 py-4">
        <Link to="/" className="p-2">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="text-2xl font-bold">جميع الأناشيد</h1>
      </div>

      <div className="space-y-3">
        <div className="space-y-3">
          {tracks.map((track) => (
            <TrackCard key={track.id} track={track} showAddToPlaylist={true} />
          ))}
        </div>
      </div>

      {tracks.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          لا توجد أناشيد متاحة بعد
        </div>
      )}
    </div>
  );
}

function ArtistsPage() {
  const { data: artists = [] } = useQuery(["artists"], apiClient.listArtists);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter artists based on search query
  const filteredArtists = artists.filter(
    (artist) =>
      artist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (artist.biography &&
        artist.biography.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="space-y-6 pb-24">
      {/* Enhanced Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 py-4">
        <div className="flex items-center gap-4 mb-4">
          <Link to="/" className="p-2">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">المنشدين</h1>
            <p className="text-muted-foreground text-sm">
              {artists.length} منشد متاح
            </p>
          </div>
          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-8 w-8 p-0"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-8 w-8 p-0"
            >
              <Music className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <Input
          type="search"
          placeholder="ابحث عن المنشدين..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Artists Display */}
      {viewMode === "grid" ? (
        /* Grid View */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredArtists.map((artist, index) => (
            <Link key={artist.id} to={`/artist/${artist.id}`}>
              <Card className="track-card-hover overflow-hidden group">
                <div className="relative">
                  {artist.imageUrl ? (
                    <img
                      src={artist.imageUrl}
                      alt={artist.name}
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:from-primary/30 group-hover:to-accent/30 transition-colors duration-300">
                      <Mic className="h-12 w-12 text-primary group-hover:scale-110 transition-transform duration-300" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-bold text-white text-sm mb-1 drop-shadow-lg truncate">
                      {artist.name}
                    </h3>
                    <p className="text-xs text-white/90 drop-shadow">
                      {artist._count.tracks} أنشودة
                    </p>
                  </div>
                  {/* Artist Badge */}
                  <div className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Mic className="h-4 w-4 text-white" />
                  </div>
                  {/* Entrance Animation */}
                  <div
                    className="opacity-0 animate-fade-in-up"
                    style={{
                      animationDelay: `${index * 100}ms`,
                      animationFillMode: "forwards",
                    }}
                  />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {filteredArtists.map((artist) => (
            <Link key={artist.id} to={`/artist/${artist.id}`}>
              <Card className="track-card-hover group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {artist.imageUrl ? (
                      <img
                        src={artist.imageUrl}
                        alt={artist.name}
                        className="w-16 h-16 rounded-full object-cover shadow-lg group-hover:shadow-xl transition-shadow duration-300"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                        <Mic className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors duration-300 truncate">
                        {artist.name}
                      </h3>
                      {artist.biography && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {artist.biography}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-sm text-primary font-medium">
                          {artist._count.tracks} أنشودة
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          منشد
                        </Badge>
                      </div>
                    </div>
                    {/* Arrow Indicator */}
                    <div className="flex items-center text-muted-foreground group-hover:text-primary transition-colors duration-300">
                      <ArrowLeft className="h-5 w-5 rotate-180" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredArtists.length === 0 && searchQuery && (
        <div className="text-center py-12">
          <Mic className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">لا توجد نتائج</h3>
          <p className="text-muted-foreground mb-4">
            لم نجد منشدين يطابقون البحث "{searchQuery}"
          </p>
          <Button variant="outline" onClick={() => setSearchQuery("")}>
            مسح البحث
          </Button>
        </div>
      )}

      {/* No Artists State */}
      {artists.length === 0 && (
        <div className="text-center py-12">
          <Mic className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">لا توجد منشدين بعد</h3>
          <p className="text-muted-foreground mb-4">
            سيتم إضافة المنشدين قريباً
          </p>
          <Link to="/">
            <Button>
              <Home className="h-4 w-4 mr-2" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function PlayerPage() {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    currentTime,
    duration,
    volume,
    setVolume,
    seekTo,
  } = useAudioPlayer();
  const { toast } = useToast();
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [showLyrics, setShowLyrics] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const { data: favoriteStatus } = useQuery(
    ["favoriteStatus", currentTrack?.id],
    () => apiClient.checkFavoriteStatus({ trackId: currentTrack!.id }),
    { enabled: !!currentTrack },
  );

  const toggleFavoriteMutation = useMutation(apiClient.toggleFavorite, {
    onSuccess: () => {
      if (currentTrack) {
        queryClient.invalidateQueries(["favoriteStatus", currentTrack.id]);
        queryClient.invalidateQueries(["userFavorites"]);
      }
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "يجب تسجيل الدخول أولاً",
      });
    },
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    seekTo(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };
  const handleShare = () => {
    if (navigator.share && currentTrack) {
      navigator.share({
        title: currentTrack.title,
        text: `استمع إلى "${currentTrack.title}" للمنشد ${currentTrack.artist.name}`,
        url: window.location.href,
      });
    } else {
      // Fallback to clipboard using copy-to-clipboard module
      const copy = require("copy-to-clipboard");
      copy(window.location.href);
      toast({
        title: "تم النسخ",
        description: "تم نسخ رابط الأنشودة",
      });
    }
  };
  if (!currentTrack) {
    return (
      <div className="min-h-screen flex items-center justify-center pb-24">
        <div className="text-center">
          <Music className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">
            لا توجد أنشودة قيد التشغيل
          </h2>
          <p className="text-muted-foreground mb-4">
            اختر أنشودة من المكتبة لبدء التشغيل
          </p>
          <Link to="/">
            <Button>تصفح الأناشيد</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Generate dynamic color scheme based on track/artist
  const getTrackColorScheme = (trackTitle: string, artistName: string) => {
    const colorSchemes = [
      "from-blue-600 via-purple-600 to-indigo-700",
      "from-green-600 via-teal-600 to-cyan-700",
      "from-orange-600 via-red-600 to-pink-700",
      "from-purple-600 via-pink-600 to-rose-700",
      "from-indigo-600 via-blue-600 to-cyan-700",
      "from-rose-600 via-pink-600 to-purple-700",
      "from-amber-600 via-orange-600 to-red-700",
      "from-emerald-600 via-green-600 to-teal-700",
    ];

    const hash = (trackTitle + artistName)
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colorSchemes[hash % colorSchemes.length];
  };

  const dynamicGradient = getTrackColorScheme(
    currentTrack.title,
    currentTrack.artist.name,
  );
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${dynamicGradient} pb-24 relative overflow-hidden`}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/5 animate-pulse" />
        <div
          className="absolute top-40 right-20 w-24 h-24 rounded-full bg-white/10 animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-40 left-20 w-20 h-20 rounded-full bg-white/5 animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-20 right-10 w-28 h-28 rounded-full bg-white/10 animate-pulse"
          style={{ animationDelay: "3s" }}
        />
      </div>

      <div className="container mx-auto px-4 py-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="p-3 text-white hover:bg-white/10 rounded-full transition-all duration-300 backdrop-blur-sm"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div className="text-center">
            <h1 className="text-white font-bold text-lg">مشغل الأناشيد</h1>
            <p className="text-white/70 text-sm">استمتع بالاستماع</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 backdrop-blur-sm"
              onClick={handleShare}
            >
              <Share className="h-5 w-5" />
            </Button>
            {/* More Menu */}
            <DropdownMenu open={showMoreMenu} onOpenChange={setShowMoreMenu}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/10 backdrop-blur-sm"
                >
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 bg-background/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-xl"
              >
                <DropdownMenuItem
                  onClick={() => setShowLyrics(!showLyrics)}
                  className="cursor-pointer"
                >
                  <Music className="h-4 w-4 mr-2" />
                  {showLyrics ? "إخفاء الكلمات" : "عرض الكلمات"}
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Download className="h-4 w-4 mr-2" />
                  تحميل الأنشودة
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="h-4 w-4 mr-2" />
                  إعدادات المشغل
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Track Cover with Enhanced Design */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {currentTrack.coverUrl ? (
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                className="w-80 h-80 rounded-3xl shadow-2xl object-cover border-4 border-white/20 backdrop-blur-sm"
              />
            ) : (
              <div className="w-80 h-80 rounded-3xl bg-white/10 flex items-center justify-center border-4 border-white/20 backdrop-blur-sm">
                <Music className="h-24 w-24 text-white/70" />
              </div>
            )}
            {/* Vinyl Record Effect */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-transparent via-white/5 to-transparent" />
            {/* Playing Animation */}
            {isPlaying && (
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
                <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {/* Track Info with Enhanced Typography */}
        <div className="text-center mb-8 backdrop-blur-sm bg-white/5 rounded-2xl p-6 border border-white/10">
          <h2 className="text-3xl font-bold text-white mb-3 leading-tight">
            {currentTrack.title}
          </h2>
          <p className="text-white/90 text-xl mb-2 font-medium">
            {currentTrack.artist.name}
          </p>
          {currentTrack.album && (
            <p className="text-white/70 text-lg">{currentTrack.album}</p>
          )}
          <div className="flex items-center justify-center gap-6 mt-4 text-white/60">
            <span className="flex items-center gap-1">
              <Music className="h-4 w-4" />
              {currentTrack.playCount} تشغيل
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {currentTrack._count.favorites} إعجاب
            </span>
          </div>
        </div>

        {/* Enhanced Progress Bar */}
        <div className="mb-8">
          <div
            className="w-full bg-white/20 rounded-full h-3 cursor-pointer backdrop-blur-sm border border-white/10 shadow-lg"
            onClick={handleSeek}
          >
            <div
              className="bg-gradient-to-r from-white to-white/80 h-3 rounded-full transition-all duration-300 shadow-sm relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-lg" />
            </div>
          </div>
          <div className="flex justify-between text-white/80 text-sm mt-3 font-medium">
            <span className="bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
              {formatTime(currentTime)}
            </span>
            <span className="bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Enhanced Control Buttons */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="lg"
            className="text-white hover:bg-white/10 w-14 h-14 rounded-full backdrop-blur-sm border border-white/20 transition-all duration-300 hover:scale-110"
          >
            <Shuffle className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="text-white hover:bg-white/10 w-16 h-16 rounded-full backdrop-blur-sm border border-white/20 transition-all duration-300 hover:scale-110"
          >
            <SkipBack className="h-8 w-8" />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="text-white hover:bg-white/10 w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 transition-all duration-300 hover:scale-110 shadow-2xl"
            onClick={togglePlay}
          >
            {isPlaying ? (
              <Pause className="h-12 w-12" />
            ) : (
              <Play className="h-12 w-12 ml-1" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="text-white hover:bg-white/10 w-16 h-16 rounded-full backdrop-blur-sm border border-white/20 transition-all duration-300 hover:scale-110"
          >
            <SkipForward className="h-8 w-8" />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="text-white hover:bg-white/10 w-14 h-14 rounded-full backdrop-blur-sm border border-white/20 transition-all duration-300 hover:scale-110"
          >
            <Repeat className="h-6 w-6" />
          </Button>
        </div>

        {/* Enhanced Bottom Controls */}
        <div className="flex items-center justify-between backdrop-blur-sm bg-white/5 rounded-2xl p-4 border border-white/10">
          {/* Favorite Button */}
          {auth.status === "authenticated" && (
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 rounded-full w-12 h-12 transition-all duration-300 hover:scale-110"
              onClick={() =>
                toggleFavoriteMutation.mutate({ trackId: currentTrack.id })
              }
              disabled={toggleFavoriteMutation.isLoading}
            >
              <Heart
                className={`h-6 w-6 transition-all ${
                  favoriteStatus?.isFavorite
                    ? "fill-red-500 text-red-500 scale-110"
                    : ""
                }`}
              />
            </Button>
          )}

          {/* Volume Control */}
          <div className="flex items-center gap-3 flex-1 max-w-xs mx-6">
            <Volume2 className="h-5 w-5 text-white/80" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer backdrop-blur-sm"
            />
          </div>

          {/* Track Stats */}
          <div className="text-right">
            <p className="text-white/80 text-sm font-medium">
              {currentTrack.playCount} تشغيل
            </p>
            <p className="text-white/80 text-sm font-medium">
              {currentTrack._count.favorites} إعجاب
            </p>
          </div>
        </div>

        {/* Enhanced Lyrics Section */}
        {currentTrack.lyrics && showLyrics && (
          <div className="mt-8 p-8 bg-white/10 rounded-3xl backdrop-blur-sm border border-white/20 shadow-2xl">
            <h3 className="text-white font-bold mb-6 text-center text-xl flex items-center justify-center gap-2">
              <Music className="h-6 w-6" />
              كلمات الأنشودة
            </h3>
            <div className="text-white/90 text-center leading-relaxed whitespace-pre-line text-lg font-medium max-h-64 overflow-y-auto">
              {currentTrack.lyrics}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const { data: artist, isLoading } = useQuery(
    ["artist", id],
    () => apiClient.getArtist({ id: id! }),
    { enabled: !!id },
  );
  const { data: donations = [] } = useQuery(
    ["artistDonations", id],
    () => apiClient.getArtistDonations({ artistId: id! }),
    { enabled: !!id },
  );
  const auth = useAuth();

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        المنشد غير موجود
      </div>
    );
  }

  const totalDonations = donations.reduce(
    (sum, donation) => sum + donation.amount,
    0,
  );

  // Generate dynamic color scheme based on artist name
  const getArtistColorScheme = (artistName: string) => {
    const colorSchemes = [
      {
        gradient: "from-blue-600 via-purple-600 to-indigo-700",
        primary: "from-blue-500 to-purple-600",
        secondary: "bg-blue-50 dark:bg-blue-950/20",
        accent: "text-blue-600 dark:text-blue-400",
        border: "border-blue-200 dark:border-blue-800",
        card: "bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20",
      },
      {
        gradient: "from-green-600 via-teal-600 to-cyan-700",
        primary: "from-green-500 to-teal-600",
        secondary: "bg-green-50 dark:bg-green-950/20",
        accent: "text-green-600 dark:text-green-400",
        border: "border-green-200 dark:border-green-800",
        card: "bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950/20 dark:to-teal-950/20",
      },
      {
        gradient: "from-orange-600 via-red-600 to-pink-700",
        primary: "from-orange-500 to-red-600",
        secondary: "bg-orange-50 dark:bg-orange-950/20",
        accent: "text-orange-600 dark:text-orange-400",
        border: "border-orange-200 dark:border-orange-800",
        card: "bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20",
      },
      {
        gradient: "from-purple-600 via-pink-600 to-rose-700",
        primary: "from-purple-500 to-pink-600",
        secondary: "bg-purple-50 dark:bg-purple-950/20",
        accent: "text-purple-600 dark:text-purple-400",
        border: "border-purple-200 dark:border-purple-800",
        card: "bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20",
      },
      {
        gradient: "from-indigo-600 via-blue-600 to-cyan-700",
        primary: "from-indigo-500 to-blue-600",
        secondary: "bg-indigo-50 dark:bg-indigo-950/20",
        accent: "text-indigo-600 dark:text-indigo-400",
        border: "border-indigo-200 dark:border-indigo-800",
        card: "bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-blue-950/20",
      },
      {
        gradient: "from-rose-600 via-pink-600 to-purple-700",
        primary: "from-rose-500 to-pink-600",
        secondary: "bg-rose-50 dark:bg-rose-950/20",
        accent: "text-rose-600 dark:text-rose-400",
        border: "border-rose-200 dark:border-rose-800",
        card: "bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20",
      },
      {
        gradient: "from-amber-600 via-orange-600 to-red-700",
        primary: "from-amber-500 to-orange-600",
        secondary: "bg-amber-50 dark:bg-amber-950/20",
        accent: "text-amber-600 dark:text-amber-400",
        border: "border-amber-200 dark:border-amber-800",
        card: "bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20",
      },
      {
        gradient: "from-emerald-600 via-green-600 to-teal-700",
        primary: "from-emerald-500 to-green-600",
        secondary: "bg-emerald-50 dark:bg-emerald-950/20",
        accent: "text-emerald-600 dark:text-emerald-400",
        border: "border-emerald-200 dark:border-emerald-800",
        card: "bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-green-950/20",
      },
    ];

    const hash = artistName
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colorSchemes[hash % colorSchemes.length];
  };

  const colorScheme = getArtistColorScheme(artist.name) || {
    gradient: "from-blue-600 via-purple-600 to-indigo-700",
    primary: "from-blue-500 to-purple-600",
    secondary: "bg-blue-50 dark:bg-blue-950/20",
    accent: "text-blue-600 dark:text-blue-400",
    border: "border-blue-200 dark:border-blue-800",
    card: "bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20",
  };

  return (
    <div className="space-y-6 pb-24 relative">
      {/* Dynamic Background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${colorScheme.gradient} opacity-5 rounded-3xl`}
      />

      {/* Enhanced Header */}
      <div className="relative z-10">
        <div
          className={`rounded-3xl p-6 ${colorScheme.card} border-2 ${colorScheme.border} shadow-xl backdrop-blur-sm`}
        >
          <div className="flex items-center gap-4 mb-4">
            <Link
              to="/artists"
              className={`p-3 rounded-full ${colorScheme.secondary} hover:scale-110 transition-all duration-300 shadow-lg`}
            >
              <ArrowLeft className={`h-6 w-6 ${colorScheme.accent}`} />
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                {artist.imageUrl ? (
                  <div className="relative">
                    <img
                      src={artist.imageUrl}
                      alt={artist.name}
                      className="w-20 h-20 rounded-full object-cover border-4 border-white/50 shadow-2xl"
                    />
                    <div
                      className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorScheme.primary} opacity-20`}
                    />
                  </div>
                ) : (
                  <div
                    className={`w-20 h-20 rounded-full bg-gradient-to-br ${colorScheme.primary} flex items-center justify-center shadow-2xl border-4 border-white/50`}
                  >
                    <Mic className="h-10 w-10 text-white" />
                  </div>
                )}
                <div className="flex-1">
                  <h1
                    className={`text-3xl font-bold bg-gradient-to-r ${colorScheme.primary} bg-clip-text text-transparent mb-2`}
                  >
                    {artist.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div
                      className={`flex items-center gap-1 px-3 py-1 rounded-full ${colorScheme.secondary} border ${colorScheme.border}`}
                    >
                      <Music className={`h-4 w-4 ${colorScheme.accent}`} />
                      <span className={colorScheme.accent}>
                        {artist._count.tracks} أنشودة
                      </span>
                    </div>
                    <div
                      className={`flex items-center gap-1 px-3 py-1 rounded-full ${colorScheme.secondary} border ${colorScheme.border}`}
                    >
                      <Gift className={`h-4 w-4 ${colorScheme.accent}`} />
                      <span className={colorScheme.accent}>
                        {donations.length} تبرع
                      </span>
                    </div>
                    <div
                      className={`flex items-center gap-1 px-3 py-1 rounded-full ${colorScheme.secondary} border ${colorScheme.border}`}
                    >
                      <DollarSign className={`h-4 w-4 ${colorScheme.accent}`} />
                      <span className={colorScheme.accent}>
                        ${totalDonations.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {artist.biography && (
                <div
                  className={`p-4 rounded-2xl ${colorScheme.secondary} border ${colorScheme.border} mb-4`}
                >
                  <p className="text-muted-foreground leading-relaxed">
                    {artist.biography}
                  </p>
                </div>
              )}

              {/* Enhanced Donation Button */}
              {auth.status === "authenticated" && (
                <div className="flex justify-center">
                  <DonateToArtistDialog
                    artistId={artist.id}
                    artistName={artist.name}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Donations with Dynamic Styling */}
      {donations.length > 0 && (
        <Card
          className={`${colorScheme.card} border-2 ${colorScheme.border} shadow-xl backdrop-blur-sm relative z-10`}
        >
          <CardHeader>
            <CardTitle
              className={`flex items-center gap-2 ${colorScheme.accent}`}
            >
              <Gift className="h-6 w-6" />
              التبرعات الأخيرة
              <div
                className={`ml-auto px-3 py-1 rounded-full ${colorScheme.secondary} border ${colorScheme.border}`}
              >
                <span className={`text-sm font-bold ${colorScheme.accent}`}>
                  ${totalDonations.toFixed(2)}
                </span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {donations.slice(0, 5).map((donation, index) => (
                <div
                  key={donation.id}
                  className={`flex items-center justify-between p-4 rounded-xl ${colorScheme.secondary} border ${colorScheme.border} hover:scale-[1.02] transition-all duration-300 shadow-md`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${colorScheme.primary} flex items-center justify-center shadow-lg`}
                    >
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold">
                        {donation.user.name || "مستخدم مجهول"}
                      </p>
                      {donation.message && (
                        <p className="text-sm text-muted-foreground italic">
                          "{donation.message}"
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${colorScheme.accent}`}>
                      ${donation.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(donation.createdAt).toLocaleDateString("ar")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Artist Tracks */}
      <div className="relative z-10">
        <div
          className={`flex items-center justify-between mb-6 p-4 rounded-2xl ${colorScheme.card} border ${colorScheme.border} shadow-lg`}
        >
          <h2
            className={`text-2xl font-bold bg-gradient-to-r ${colorScheme.primary} bg-clip-text text-transparent flex items-center gap-3`}
          >
            <Music className={`h-7 w-7 ${colorScheme.accent}`} />
            أناشيد {artist.name}
          </h2>
          <Badge
            className={`${colorScheme.secondary} ${colorScheme.accent} border ${colorScheme.border} px-3 py-1`}
          >
            {artist.tracks.length} أنشودة
          </Badge>
        </div>
        <div className="space-y-4">
          {artist.tracks.map((track, index) => (
            <EnhancedTrackCard
              key={track.id}
              track={track}
              colorScheme={colorScheme}
              index={index}
            />
          ))}
        </div>
      </div>

      {artist.tracks.length === 0 && (
        <div
          className={`text-center py-12 rounded-3xl ${colorScheme.card} border-2 ${colorScheme.border} shadow-xl backdrop-blur-sm relative z-10`}
        >
          <div
            className={`w-20 h-20 rounded-full bg-gradient-to-br ${colorScheme.primary} flex items-center justify-center mx-auto mb-4 shadow-2xl`}
          >
            <Music className="h-10 w-10 text-white" />
          </div>
          <h3 className={`text-xl font-semibold mb-2 ${colorScheme.accent}`}>
            لا توجد أناشيد بعد
          </h3>
          <p className="text-muted-foreground">
            سيتم إضافة أناشيد {artist.name} قريباً
          </p>
        </div>
      )}
    </div>
  );
}

function SearchPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const { data: searchResults = [], isLoading } = useQuery(
    ["searchTracks", debouncedQuery],
    () => apiClient.searchTracks({ query: debouncedQuery }),
    { enabled: debouncedQuery.length > 0 },
  );

  const { data: categories = [] } = useQuery(
    ["categories"],
    apiClient.listCategories,
  );

  const { data: categoryTracks = [] } = useQuery(
    ["categoryTracks", selectedCategory],
    () => apiClient.getTracksByCategory({ categoryId: selectedCategory! }),
    { enabled: !!selectedCategory },
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 py-4">
        <Input
          type="search"
          placeholder="ابحث عن الأناشيد والمنشدين..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full mb-4"
        />
      </div>

      {/* Categories Section */}
      {!query && (
        <section>
          <h2 className="text-xl font-semibold mb-4">تصنيفات الأناشيد</h2>
          <div className="grid grid-cols-2 gap-4">
            {categories.map((category) => (
              <Card
                key={category.id}
                className="track-card-hover cursor-pointer overflow-hidden group"
                onClick={() => setSelectedCategory(category.id)}
              >
                <div className="relative h-32">
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:from-primary/30 group-hover:to-accent/30 transition-colors duration-300">
                      <Grid3X3 className="h-12 w-12 text-primary group-hover:scale-110 transition-transform duration-300" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-bold text-white text-lg mb-1 drop-shadow-lg">
                      {category.name}
                    </h3>
                    <p className="text-sm text-white/90 drop-shadow">
                      {category._count.tracks} أنشودة
                    </p>
                  </div>
                  {/* Category Icon Overlay */}
                  <div className="absolute top-3 right-3 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Grid3X3 className="h-5 w-5 text-white" />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* All Categories Button */}
          <div className="mt-6 flex justify-center">
            <Button
              variant="outline"
              size="lg"
              className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30 hover:from-primary/20 hover:to-accent/20 transition-all duration-300"
            >
              <Grid3X3 className="h-5 w-5 mr-2" />
              جميع التصنيفات
            </Button>
          </div>
        </section>
      )}

      {/* Category Tracks */}
      {selectedCategory && (
        <section>
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-xl font-semibold">
              {categories.find((c) => c.id === selectedCategory)?.name}
            </h2>
          </div>
          <div className="space-y-3">
            {categoryTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        </section>
      )}

      {/* Search Results */}
      {query && (
        <section>
          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-3">
              {searchResults.map((track) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>
          )}

          {debouncedQuery && !isLoading && searchResults.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد نتائج للبحث "{debouncedQuery}"
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function LibraryPage() {
  const auth = useAuth({ required: true });
  const { data: favorites = [] } = useQuery(
    ["userFavorites"],
    apiClient.getUserFavorites,
  );
  const { data: playlists = [] } = useQuery(
    ["userPlaylists"],
    apiClient.getUserPlaylists,
  );

  if (auth.status === "loading") {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24">
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">الأغاني المفضلة</h2>
          <Badge variant="secondary">{favorites.length}</Badge>
        </div>
        <div className="space-y-3">
          {favorites.map((favorite) => (
            <TrackCard key={favorite.id} track={favorite.track} />
          ))}
        </div>
        {favorites.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد أغاني مفضلة بعد
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">قوائم التشغيل</h2>
          <CreatePlaylistDialog />
        </div>
        <div className="grid gap-4">
          {playlists.map((playlist) => (
            <Card key={playlist.id}>
              <CardContent className="p-4">
                <h3 className="font-semibold">{playlist.name}</h3>
                {playlist.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {playlist.description}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {playlist._count.tracks} أغنية
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        {playlists.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            لا توجد قوائم تشغيل بعد
          </div>
        )}
      </section>
    </div>
  );
}

function CreatePlaylistDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPlaylistMutation = useMutation(apiClient.createPlaylist, {
    onSuccess: () => {
      queryClient.invalidateQueries(["userPlaylists"]);
      setOpen(false);
      setName("");
      setDescription("");
      toast({
        title: "تم إنشاء قائمة التشغيل",
        description: "تم إنشاء قائمة التشغيل بنجاح",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          إنشاء قائمة
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>إنشاء قائمة تشغيل جديدة</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">اسم القائمة</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="أدخل اسم القائمة"
            />
          </div>
          <div>
            <Label htmlFor="description">الوصف (اختياري)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="أدخل وصف القائمة"
            />
          </div>
          <Button
            onClick={() => createPlaylistMutation.mutate({ name, description })}
            disabled={!name.trim() || createPlaylistMutation.isLoading}
            className="w-full"
          >
            {createPlaylistMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            إنشاء القائمة
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProfilePage() {
  const auth = useAuth({ required: true });
  const { toast } = useToast();
  const { data: userDonations = [] } = useQuery(
    ["userDonations"],
    apiClient.getUserDonations,
    { enabled: auth.status === "authenticated" },
  );
  const { data: notifications = [] } = useQuery(
    ["userNotifications"],
    apiClient.getUserNotifications,
    { enabled: auth.status === "authenticated" },
  );
  const { data: unreadCount } = useQuery(
    ["unreadNotificationCount"],
    apiClient.getUnreadNotificationCount,
    { enabled: auth.status === "authenticated" },
  );

  const setAdminMutation = useMutation(apiClient.setUserAsAdmin, {
    onSuccess: () => {
      toast({
        title: "تم تفعيل صلاحيات الإدارة",
        description: "يمكنك الآن الوصول لوحة الإدارة",
      });
    },
  });

  if (auth.status === "loading") {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const totalDonated = userDonations.reduce(
    (sum, donation) => sum + donation.amount,
    0,
  );
  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 pb-24">
      <Card>
        <CardHeader>
          <CardTitle>الملف الشخصي</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{auth.userId}</h3>
              <p className="text-sm text-muted-foreground">مستخدم مسجل</p>
            </div>
          </div>

          <Button
            onClick={() => setAdminMutation.mutate()}
            disabled={setAdminMutation.isLoading}
            variant="outline"
            className="w-full"
          >
            {setAdminMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            تفعيل صلاحيات الإدارة
          </Button>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Gift className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">${totalDonated.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">إجمالي التبرعات</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Bell className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{unreadNotifications}</p>
            <p className="text-sm text-muted-foreground">إشعارات جديدة</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <Link to="/donations">
          <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Gift className="h-5 w-5 text-primary" />
                  <div>
                    <h4 className="font-medium">تبرعاتي</h4>
                    <p className="text-sm text-muted-foreground">
                      عرض جميع التبرعات ({userDonations.length})
                    </p>
                  </div>
                </div>
                <ArrowLeft className="h-5 w-5 text-muted-foreground rotate-180" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/notifications">
          <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-primary" />
                  <div>
                    <h4 className="font-medium">الإشعارات</h4>
                    <p className="text-sm text-muted-foreground">
                      {unreadCount?.count || 0} إشعار جديد
                    </p>
                  </div>
                </div>
                <ArrowLeft className="h-5 w-5 text-muted-foreground rotate-180" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}

function AdminPage() {
  const auth = useAuth({ required: true });
  const [activeTab, setActiveTab] = useState("dashboard");
  const { data: stats } = useQuery(
    ["enhancedAdminStats"],
    apiClient.getEnhancedAdminStats,
  );
  const { data: isAdmin } = useQuery(
    ["checkAdminStatus"],
    apiClient.checkAdminStatus,
  );

  if (auth.status === "loading") {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!isAdmin?.isAdmin) {
    return (
      <div className="text-center py-12 pb-24">
        <Settings className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-xl font-semibold mb-2">الوصول محظور</h2>
        <p className="text-muted-foreground mb-4">
          تحتاج إلى صلاحيات الإدارة للوصول لهذه الصفحة
        </p>
        <Link to="/profile">
          <Button>الذهاب للملف الشخصي</Button>
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: "dashboard", label: "الإحصائيات", icon: Grid3X3 },
    { id: "tracks", label: "الأناشيد", icon: Music },
    { id: "artists", label: "المنشدين", icon: Mic },
    { id: "categories", label: "التصنيفات", icon: Grid3X3 },
    { id: "ads", label: "الإعلانات", icon: Volume2 },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">لوحة التحكم</h1>
        <Badge variant="secondary">إدارة</Badge>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab(tab.id)}
              className="flex-shrink-0"
            >
              <Icon className="h-4 w-4 mr-2" />
              {tab.label}
            </Button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "dashboard" && <AdminDashboard stats={stats} />}
      {activeTab === "tracks" && <AdminTracks />}
      {activeTab === "artists" && <AdminArtists />}
      {activeTab === "categories" && <AdminCategories />}
      {activeTab === "ads" && <AdminAdvertisements />}
    </div>
  );
}

function AdminDashboard({ stats }: { stats: any }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Music className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{stats?.totalTracks || 0}</p>
            <p className="text-sm text-muted-foreground">الأناشيد</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{stats?.totalUsers || 0}</p>
            <p className="text-sm text-muted-foreground">المستخدمين</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Mic className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{stats?.totalArtists || 0}</p>
            <p className="text-sm text-muted-foreground">المنشدين</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Volume2 className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{stats?.totalAds || 0}</p>
            <p className="text-sm text-muted-foreground">الإعلانات</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>الأناشيد الحديثة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.recentTracks?.map((track: any) => (
                <div key={track.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                    <Music className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{track.title}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {track.artist.name}
                    </p>
                  </div>
                </div>
              )) || []}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الأناشيد الأكثر استماعاً</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.topTracks?.map((track: any) => (
                <div key={track.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                    <Music className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{track.title}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {track.playCount} تشغيل
                    </p>
                  </div>
                </div>
              )) || []}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AdminTracks() {
  const { data: tracks = [] } = useQuery(["tracks"], apiClient.listTracks);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteTrackMutation = useMutation(apiClient.deleteTrack, {
    onSuccess: () => {
      queryClient.invalidateQueries(["tracks"]);
      toast({ title: "تم حذف الأنشودة بنجاح" });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">إدارة الأناشيد</h3>
        <AddTrackSheet />
      </div>

      <div className="space-y-3">
        {tracks.map((track) => (
          <Card key={track.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold">{track.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {track.artist.name} • {track.category.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {track.playCount} تشغيل
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteTrackMutation.mutate({ id: track.id })}
                  disabled={deleteTrackMutation.isLoading}
                >
                  حذف
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminArtists() {
  const { data: artists = [] } = useQuery(["artists"], apiClient.listArtists);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteArtistMutation = useMutation(apiClient.deleteArtist, {
    onSuccess: () => {
      queryClient.invalidateQueries(["artists"]);
      toast({ title: "تم حذف المنشد بنجاح" });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">إدارة المنشدين</h3>
        <AddArtistSheet />
      </div>

      <div className="space-y-3">
        {artists.map((artist) => (
          <Card key={artist.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold">{artist.name}</h4>
                  {artist.biography && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {artist.biography}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {artist._count.tracks} أنشودة
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteArtistMutation.mutate({ id: artist.id })}
                  disabled={deleteArtistMutation.isLoading}
                >
                  حذف
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminCategories() {
  const { data: categories = [] } = useQuery(
    ["categories"],
    apiClient.listCategories,
  );
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteCategoryMutation = useMutation(apiClient.deleteCategory, {
    onSuccess: () => {
      queryClient.invalidateQueries(["categories"]);
      toast({ title: "تم حذف التصنيف بنجاح" });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">إدارة التصنيفات</h3>
        <AddCategorySheet />
      </div>

      <div className="space-y-3">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold">{category.name}</h4>
                  {category.description && (
                    <p className="text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {category._count.tracks} أنشودة
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() =>
                    deleteCategoryMutation.mutate({ id: category.id })
                  }
                  disabled={deleteCategoryMutation.isLoading}
                >
                  حذف
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminAdvertisements() {
  const { data: ads = [] } = useQuery(
    ["advertisements"],
    apiClient.listAdvertisements,
  );
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteAdMutation = useMutation(apiClient.deleteAdvertisement, {
    onSuccess: () => {
      queryClient.invalidateQueries(["advertisements"]);
      toast({ title: "تم حذف الإعلان بنجاح" });
    },
  });

  const toggleAdMutation = useMutation(apiClient.updateAdvertisement, {
    onSuccess: () => {
      queryClient.invalidateQueries(["advertisements"]);
      toast({ title: "تم تحديث الإعلان بنجاح" });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">إدارة الإعلانات</h3>
        <AddAdvertisementSheet />
      </div>

      <div className="space-y-3">
        {ads.map((ad) => (
          <Card key={ad.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{ad.title}</h4>
                    <Badge variant={ad.isActive ? "default" : "secondary"}>
                      {ad.isActive ? "نشط" : "معطل"}
                    </Badge>
                  </div>
                  {ad.description && (
                    <p className="text-sm text-muted-foreground mb-1">
                      {ad.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    يتكرر كل {ad.frequency} أناشيد • {ad.playCount} تشغيل
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      toggleAdMutation.mutate({
                        id: ad.id,
                        isActive: !ad.isActive,
                      })
                    }
                    disabled={toggleAdMutation.isLoading}
                  >
                    {ad.isActive ? "تعطيل" : "تفعيل"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteAdMutation.mutate({ id: ad.id })}
                    disabled={deleteAdMutation.isLoading}
                  >
                    حذف
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AddTrackSheet() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    artistId: "",
    categoryId: "",
    album: "",
    duration: 0,
    audioFile: null as File | null,
    coverFile: null as File | null,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: artists = [] } = useQuery(["artists"], apiClient.listArtists);
  const { data: categories = [] } = useQuery(
    ["categories"],
    apiClient.listCategories,
  );

  const createTrackMutation = useMutation(apiClient.createTrack, {
    onSuccess: () => {
      queryClient.invalidateQueries(["tracks"]);
      queryClient.invalidateQueries(["popularTracks"]);
      queryClient.invalidateQueries(["recentTracks"]);
      setOpen(false);
      setFormData({
        title: "",
        artistId: "",
        categoryId: "",
        album: "",
        duration: 0,
        audioFile: null,
        coverFile: null,
      });
      toast({
        title: "تم إضافة الأنشودة",
        description: "تم رفع الأنشودة بنجاح",
      });
    },
  });

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (
      !formData.audioFile ||
      !formData.title ||
      !formData.artistId ||
      !formData.categoryId
    ) {
      toast({
        title: "خطأ",
        description: "يرجى ملء الحقول المطلوبة ورفع ملف صوتي",
      });
      return;
    }

    try {
      const audioBase64 = await readFileAsBase64(formData.audioFile);
      const coverBase64 = formData.coverFile
        ? await readFileAsBase64(formData.coverFile)
        : undefined;

      createTrackMutation.mutate({
        title: formData.title,
        artistId: formData.artistId,
        categoryId: formData.categoryId,
        album: formData.album || undefined,
        duration: formData.duration || 180,
        audioBase64,
        coverBase64,
      });
    } catch {
      toast({
        title: "خطأ",
        description: "فشل في معالجة الملفات",
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          إضافة أنشودة
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[90vh]">
        <SheetHeader>
          <SheetTitle>إضافة أنشودة جديدة</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 mt-6 overflow-y-auto">
          <div>
            <Label htmlFor="title">عنوان الأنشودة *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="artistId">المنشد *</Label>
            <select
              id="artistId"
              value={formData.artistId}
              onChange={(e) =>
                setFormData({ ...formData, artistId: e.target.value })
              }
              className="w-full p-2 border rounded"
            >
              <option value="">اختر منشد</option>
              {artists.map((artist) => (
                <option key={artist.id} value={artist.id}>
                  {artist.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="categoryId">التصنيف *</Label>
            <select
              id="categoryId"
              value={formData.categoryId}
              onChange={(e) =>
                setFormData({ ...formData, categoryId: e.target.value })
              }
              className="w-full p-2 border rounded"
            >
              <option value="">اختر تصنيف</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="album">الألبوم</Label>
            <Input
              id="album"
              value={formData.album}
              onChange={(e) =>
                setFormData({ ...formData, album: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="duration">المدة (بالثواني)</Label>
            <Input
              id="duration"
              type="number"
              value={formData.duration}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  duration: parseInt(e.target.value) || 0,
                })
              }
            />
          </div>
          <div>
            <Label htmlFor="audio">الملف الصوتي *</Label>
            <Input
              id="audio"
              type="file"
              accept="audio/*"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  audioFile: e.target.files?.[0] || null,
                })
              }
            />
          </div>
          <div>
            <Label htmlFor="cover">صورة الغلاف</Label>
            <Input
              id="cover"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  coverFile: e.target.files?.[0] || null,
                })
              }
            />
          </div>
          <Button
            onClick={handleSubmit}
            disabled={createTrackMutation.isLoading}
            className="w-full"
          >
            {createTrackMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            إضافة الأنشودة
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function AddArtistSheet() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    biography: "",
    imageFile: null as File | null,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createArtistMutation = useMutation(apiClient.createArtist, {
    onSuccess: () => {
      queryClient.invalidateQueries(["artists"]);
      setOpen(false);
      setFormData({ name: "", biography: "", imageFile: null });
      toast({ title: "تم إضافة المنشد بنجاح" });
    },
  });

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast({ title: "خطأ", description: "يرجى إدخال اسم المنشد" });
      return;
    }

    try {
      const imageBase64 = formData.imageFile
        ? await readFileAsBase64(formData.imageFile)
        : undefined;

      createArtistMutation.mutate({
        name: formData.name,
        biography: formData.biography || undefined,
        imageBase64,
      });
    } catch {
      toast({ title: "خطأ", description: "فشل في معالجة الملف" });
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          إضافة منشد
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[70vh]">
        <SheetHeader>
          <SheetTitle>إضافة منشد جديد</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 mt-6">
          <div>
            <Label htmlFor="name">اسم المنشد *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="biography">السيرة الذاتية</Label>
            <Textarea
              id="biography"
              value={formData.biography}
              onChange={(e) =>
                setFormData({ ...formData, biography: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="image">صورة المنشد</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  imageFile: e.target.files?.[0] || null,
                })
              }
            />
          </div>
          <Button
            onClick={handleSubmit}
            disabled={createArtistMutation.isLoading}
            className="w-full"
          >
            {createArtistMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            إضافة المنشد
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function AddCategorySheet() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    imageFile: null as File | null,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createCategoryMutation = useMutation(apiClient.createCategory, {
    onSuccess: () => {
      queryClient.invalidateQueries(["categories"]);
      setOpen(false);
      setFormData({ name: "", description: "", imageFile: null });
      toast({ title: "تم إضافة التصنيف بنجاح" });
    },
  });

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast({ title: "خطأ", description: "يرجى إدخال اسم التصنيف" });
      return;
    }

    try {
      const imageBase64 = formData.imageFile
        ? await readFileAsBase64(formData.imageFile)
        : undefined;

      createCategoryMutation.mutate({
        name: formData.name,
        description: formData.description || undefined,
        imageBase64,
      });
    } catch {
      toast({ title: "خطأ", description: "فشل في معالجة الملف" });
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          إضافة تصنيف
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[70vh]">
        <SheetHeader>
          <SheetTitle>إضافة تصنيف جديد</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 mt-6">
          <div>
            <Label htmlFor="name">اسم التصنيف *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="description">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="image">صورة التصنيف</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  imageFile: e.target.files?.[0] || null,
                })
              }
            />
          </div>
          <Button
            onClick={handleSubmit}
            disabled={createCategoryMutation.isLoading}
            className="w-full"
          >
            {createCategoryMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            إضافة التصنيف
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Donation Dialog Component
function DonateToArtistDialog({
  artistId,
  artistName,
}: {
  artistId: string;
  artistName: string;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const donateMutation = useMutation(apiClient.createDonation, {
    onSuccess: () => {
      queryClient.invalidateQueries(["artistDonations", artistId]);
      queryClient.invalidateQueries(["userDonations"]);
      setOpen(false);
      setAmount("");
      setMessage("");
      toast({
        title: "شكراً لك!",
        description: `تم إرسال تبرعك بقيمة ${amount} إلى ${artistName}`,
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "فشل في إرسال التبرع، يرجى المحاولة مرة أخرى",
      });
    },
  });

  const handleDonate = () => {
    const donationAmount = parseFloat(amount);
    if (!donationAmount || donationAmount <= 0) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال مبلغ صحيح",
      });
      return;
    }

    donateMutation.mutate({
      artistId,
      amount: donationAmount,
      message: message.trim() || undefined,
    });
  };

  const predefinedAmounts = [5, 10, 25, 50];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90">
          <Gift className="h-4 w-4 mr-2" />
          تبرع للمنشد
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            تبرع لـ {artistName}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="amount">المبلغ ($)</Label>
            <div className="grid grid-cols-4 gap-2 mt-2 mb-3">
              {predefinedAmounts.map((preset) => (
                <Button
                  key={preset}
                  variant={amount === preset.toString() ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAmount(preset.toString())}
                >
                  ${preset}
                </Button>
              ))}
            </div>
            <Input
              id="amount"
              type="number"
              placeholder="أدخل المبلغ"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="0.01"
            />
          </div>
          <div>
            <Label htmlFor="message">رسالة (اختيارية)</Label>
            <Textarea
              id="message"
              placeholder="اكتب رسالة شكر أو تشجيع للمنشد..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={200}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {message.length}/200 حرف
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleDonate}
              disabled={donateMutation.isLoading || !amount}
              className="flex-1"
            >
              {donateMutation.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <DollarSign className="h-4 w-4 mr-2" />
              )}
              {donateMutation.isLoading ? "جاري الإرسال..." : "تبرع الآن"}
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Notifications Page Component
function NotificationsPage() {
  const { data: notifications = [], isLoading } = useQuery(
    ["userNotifications"],
    apiClient.getUserNotifications,
  );
  const { data: unreadCount } = useQuery(
    ["unreadNotificationCount"],
    apiClient.getUnreadNotificationCount,
  );
  const auth = useAuth({ required: true });
  const queryClient = useQueryClient();

  const markAsReadMutation = useMutation(apiClient.markNotificationAsRead, {
    onSuccess: () => {
      queryClient.invalidateQueries(["userNotifications"]);
      queryClient.invalidateQueries(["unreadNotificationCount"]);
    },
  });

  const markAllAsReadMutation = useMutation(
    apiClient.markAllNotificationsAsRead,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["userNotifications"]);
        queryClient.invalidateQueries(["unreadNotificationCount"]);
      },
    },
  );

  if (auth.status === "loading" || isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between py-4">
        <div className="flex items-center gap-4">
          <Link to="/profile" className="p-2">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-2xl font-bold">الإشعارات</h1>
        </div>
        {unreadNotifications.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isLoading}
          >
            {markAllAsReadMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Bell className="h-4 w-4 mr-2" />
            )}
            قراءة الكل
          </Button>
        )}
      </div>

      {/* Summary */}
      {unreadCount && unreadCount.count > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">
                  لديك {unreadCount.count} إشعار جديد
                </p>
                <p className="text-sm text-muted-foreground">
                  اقرأ الإشعارات لتبقى على اطلاع بآخر الأخبار
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={`cursor-pointer transition-colors ${
              !notification.isRead
                ? "bg-primary/5 border-primary/20"
                : "hover:bg-accent/50"
            }`}
            onClick={() => {
              if (!notification.isRead) {
                markAsReadMutation.mutate({ notificationId: notification.id });
              }
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div
                  className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    !notification.isRead ? "bg-primary" : "bg-transparent"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold truncate">
                      {notification.title}
                    </h4>
                    <Badge
                      variant={
                        notification.type === "new_track"
                          ? "default"
                          : notification.type === "daily_reminder"
                            ? "secondary"
                            : "outline"
                      }
                      className="text-xs flex-shrink-0"
                    >
                      {notification.type === "new_track"
                        ? "أنشودة جديدة"
                        : notification.type === "daily_reminder"
                          ? "تذكير يومي"
                          : notification.type === "new_artist"
                            ? "منشد جديد"
                            : "إشعار"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(notification.createdAt).toLocaleDateString("ar", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">لا توجد إشعارات بعد</h3>
          <p className="text-muted-foreground mb-4">
            ستظهر هنا إشعارات حول الأناشيد الجديدة والتذكيرات
          </p>
          <Link to="/">
            <Button>
              <Home className="h-4 w-4 mr-2" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

// User Donations Page Component
function UserDonationsPage() {
  const { data: donations = [], isLoading } = useQuery(
    ["userDonations"],
    apiClient.getUserDonations,
  );
  const auth = useAuth({ required: true });

  if (auth.status === "loading" || isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const totalDonated = donations.reduce(
    (sum, donation) => sum + donation.amount,
    0,
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 py-4">
        <Link to="/profile" className="p-2">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="text-2xl font-bold">تبرعاتي</h1>
      </div>

      {/* Summary Card */}
      <Card>
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center mx-auto mb-4">
            <Gift className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold mb-2">
            ${totalDonated.toFixed(2)}
          </h3>
          <p className="text-muted-foreground">إجمالي تبرعاتك</p>
          <p className="text-sm text-muted-foreground mt-1">
            {donations.length} تبرع لـ{" "}
            {new Set(donations.map((d) => d.artist.id)).size} منشد
          </p>
        </CardContent>
      </Card>

      {/* Donations List */}
      <div className="space-y-3">
        {donations.map((donation) => (
          <Card key={donation.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {donation.artist.imageUrl ? (
                    <img
                      src={donation.artist.imageUrl}
                      alt={donation.artist.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Mic className="h-6 w-6 text-primary" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-semibold">{donation.artist.name}</h4>
                    {donation.message && (
                      <p className="text-sm text-muted-foreground mt-1">
                        "{donation.message}"
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(donation.createdAt).toLocaleDateString("ar", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary">
                    ${donation.amount}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {donations.length === 0 && (
        <div className="text-center py-12">
          <Gift className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">لم تقم بأي تبرعات بعد</h3>
          <p className="text-muted-foreground mb-4">
            ادعم منشديك المفضلين وساعدهم على الاستمرار
          </p>
          <Link to="/artists">
            <Button>
              <Users className="h-4 w-4 mr-2" />
              تصفح المنشدين
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function AddAdvertisementSheet() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    frequency: 3,
    priority: 1,
    audioFile: null as File | null,
    imageFile: null as File | null,
    endDate: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createAdMutation = useMutation(apiClient.createAdvertisement, {
    onSuccess: () => {
      queryClient.invalidateQueries(["advertisements"]);
      setOpen(false);
      setFormData({
        title: "",
        description: "",
        frequency: 3,
        priority: 1,
        audioFile: null,
        imageFile: null,
        endDate: "",
      });
      toast({ title: "تم إضافة الإعلان بنجاح" });
    },
  });

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (!formData.audioFile || !formData.title) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال عنوان الإعلان ورفع ملف صوتي",
      });
      return;
    }

    try {
      const audioBase64 = await readFileAsBase64(formData.audioFile);
      const imageBase64 = formData.imageFile
        ? await readFileAsBase64(formData.imageFile)
        : undefined;

      createAdMutation.mutate({
        title: formData.title,
        description: formData.description || undefined,
        frequency: formData.frequency,
        priority: formData.priority,
        audioBase64,
        imageBase64,
        endDate: formData.endDate || undefined,
      });
    } catch {
      toast({ title: "خطأ", description: "فشل في معالجة الملفات" });
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          إضافة إعلان
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[90vh]">
        <SheetHeader>
          <SheetTitle>إضافة إعلان جديد</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 mt-6 overflow-y-auto">
          <div>
            <Label htmlFor="title">عنوان الإعلان *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="description">وصف الإعلان</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="frequency">تكرار الإعلان (كل كم أنشودة)</Label>
            <Input
              id="frequency"
              type="number"
              min="1"
              max="10"
              value={formData.frequency}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  frequency: parseInt(e.target.value) || 3,
                })
              }
            />
          </div>
          <div>
            <Label htmlFor="priority">أولوية الإعلان (1-5)</Label>
            <Input
              id="priority"
              type="number"
              min="1"
              max="5"
              value={formData.priority}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  priority: parseInt(e.target.value) || 1,
                })
              }
            />
          </div>
          <div>
            <Label htmlFor="audio">الملف الصوتي *</Label>
            <Input
              id="audio"
              type="file"
              accept="audio/*"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  audioFile: e.target.files?.[0] || null,
                })
              }
            />
          </div>
          <div>
            <Label htmlFor="image">صورة الإعلان</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  imageFile: e.target.files?.[0] || null,
                })
              }
            />
          </div>
          <div>
            <Label htmlFor="endDate">تاريخ انتهاء الإعلان</Label>
            <Input
              id="endDate"
              type="date"
              value={formData.endDate}
              onChange={(e) =>
                setFormData({ ...formData, endDate: e.target.value })
              }
            />
          </div>
          <Button
            onClick={handleSubmit}
            disabled={createAdMutation.isLoading}
            className="w-full"
          >
            {createAdMutation.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            إضافة الإعلان
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function BottomNavigation() {
  const location = useLocation();
  const auth = useAuth();

  const navItems = [
    { path: "/", icon: Home, label: "الرئيسية" },
    { path: "/library", icon: Heart, label: "قائمتي", requiresAuth: true },
    { path: "/artists", icon: Users, label: "المنشدين" },
    { path: "/search", icon: Search, label: "البحث" },
  ];

  // Don't show bottom nav on player page
  if (location.pathname === "/player") {
    return null;
  }

  return (
    <nav className="fixed bottom-4 left-4 right-4 mx-auto max-w-md bg-card/80 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-3 flex justify-around z-40">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        const canAccess = !item.requiresAuth || auth.status === "authenticated";

        if (!canAccess) {
          return (
            <div
              key={item.path}
              className="flex flex-col items-center p-2 opacity-50"
            >
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <span className="text-xs mt-1 text-muted-foreground">
                {item.label}
              </span>
            </div>
          );
        }

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${
              isActive
                ? "text-primary bg-primary/10 scale-105 shadow-lg"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50 hover:scale-105"
            }`}
          >
            <item.icon
              className={`h-5 w-5 transition-all ${
                isActive ? "scale-110" : ""
              }`}
            />
            <span
              className={`text-xs mt-1 font-medium transition-all ${
                isActive ? "text-primary" : ""
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

// Onboarding Components
function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("onboarding_completed") === "true";
    }
    return false;
  });
  const { data: categories = [] } = useQuery(
    ["categories"],
    apiClient.listCategories,
  );

  if (hasCompletedOnboarding) {
    return null; // Don't show onboarding if already completed
  }

  const completeOnboarding = () => {
    localStorage.setItem("onboarding_completed", "true");
    setHasCompletedOnboarding(true);
  };

  const steps = [
    {
      id: "splash",
      component: <SplashStep onNext={() => setCurrentStep(1)} />,
    },
    {
      id: "categories",
      component: (
        <CategoriesStep
          categories={categories}
          selectedCategories={selectedCategories}
          onCategoriesChange={setSelectedCategories}
          onNext={() => setCurrentStep(2)}
          onBack={() => setCurrentStep(0)}
        />
      ),
    },
    {
      id: "permissions",
      component: (
        <PermissionsStep
          onComplete={completeOnboarding}
          onBack={() => setCurrentStep(1)}
        />
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-background">
      {steps[currentStep]?.component}
    </div>
  );
}

function SplashStep({ onNext }: { onNext: () => void }) {
  const { t } = useLanguage();

  useEffect(() => {
    // Auto-advance after 3 seconds
    const timer = setTimeout(() => {
      onNext();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onNext]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/90 via-accent/80 to-primary/70 relative overflow-hidden">
      {/* Background Animation Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-32 h-32 rounded-full bg-white/10 animate-pulse" />
        <div
          className="absolute top-40 right-16 w-24 h-24 rounded-full bg-white/5 animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-40 left-16 w-20 h-20 rounded-full bg-white/10 animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-20 right-20 w-28 h-28 rounded-full bg-white/5 animate-pulse"
          style={{ animationDelay: "3s" }}
        />
      </div>

      <div className="text-center relative z-10">
        {/* App Logo */}
        <div className="w-32 h-32 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/30">
          <Music className="h-16 w-16 text-white drop-shadow-lg" />
        </div>

        {/* App Name */}
        <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
          {t("appName")}
        </h1>

        {/* Tagline */}
        <p className="text-xl text-white/90 max-w-md mx-auto mb-8 leading-relaxed drop-shadow">
          {t("appTagline")}
        </p>

        {/* Loading Indicator */}
        <div className="flex items-center justify-center gap-2 text-white/80">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm font-medium">جاري التحضير...</span>
        </div>

        {/* Skip Button */}
        <Button
          variant="ghost"
          className="text-white/70 hover:text-white hover:bg-white/10 mt-8"
          onClick={onNext}
        >
          تخطي
        </Button>
      </div>
    </div>
  );
}

function CategoriesStep({
  categories,
  selectedCategories,
  onCategoriesChange,
  onNext,
  onBack,
}: {
  categories: any[];
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const toggleCategory = (categoryId: string) => {
    if (selectedCategories.includes(categoryId)) {
      onCategoriesChange(selectedCategories.filter((id) => id !== categoryId));
    } else {
      onCategoriesChange([...selectedCategories, categoryId]);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-primary rounded-full" />
          <div className="w-2 h-2 bg-primary rounded-full" />
          <div className="w-2 h-2 bg-muted rounded-full" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-md mx-auto w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Heart className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">اختر اهتماماتك</h2>
          <p className="text-muted-foreground leading-relaxed">
            حدد التصنيفات المفضلة لديك لنقدم لك تجربة مخصصة
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {categories.map((category) => {
            const isSelected = selectedCategories.includes(category.id);
            return (
              <Card
                key={category.id}
                className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-lg"
                    : "hover:border-primary/50"
                }`}
                onClick={() => toggleCategory(category.id)}
              >
                <CardContent className="p-4 text-center">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                      isSelected ? "bg-white/20" : "bg-primary/10"
                    }`}
                  >
                    <Grid3X3
                      className={`h-6 w-6 ${
                        isSelected ? "text-white" : "text-primary"
                      }`}
                    />
                  </div>
                  <h3 className="font-semibold text-sm">{category.name}</h3>
                  <p
                    className={`text-xs mt-1 ${
                      isSelected ? "text-white/80" : "text-muted-foreground"
                    }`}
                  >
                    {category._count.tracks} أنشودة
                  </p>
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                      <Heart className="h-3 w-3 text-primary fill-current" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Continue Button */}
        <Button
          onClick={onNext}
          className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
          size="lg"
          disabled={selectedCategories.length === 0}
        >
          متابعة ({selectedCategories.length} مختار)
        </Button>

        <Button variant="ghost" className="w-full mt-2" onClick={onNext}>
          تخطي هذه الخطوة
        </Button>
      </div>
    </div>
  );
}

function PermissionsStep({
  onComplete,
  onBack,
}: {
  onComplete: () => void;
  onBack: () => void;
}) {
  const [permissionsGranted, setPermissionsGranted] = useState({
    notifications: false,
    storage: false,
  });

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      setPermissionsGranted((prev) => ({
        ...prev,
        notifications: permission === "granted",
      }));
    }
  };

  const requestStoragePermission = () => {
    // For storage, we'll just simulate the permission
    setPermissionsGranted((prev) => ({ ...prev, storage: true }));
  };

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-primary rounded-full" />
          <div className="w-2 h-2 bg-primary rounded-full" />
          <div className="w-2 h-2 bg-primary rounded-full" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-md mx-auto w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">الصلاحيات</h2>
          <p className="text-muted-foreground leading-relaxed">
            نحتاج بعض الصلاحيات لتقديم أفضل تجربة لك
          </p>
        </div>

        {/* Permissions List */}
        <div className="space-y-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bell className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">الإشعارات</h3>
                  <p className="text-sm text-muted-foreground">
                    لإرسال تنبيهات حول الأناشيد الجديدة
                  </p>
                </div>
              </div>
              <Button
                variant={
                  permissionsGranted.notifications ? "default" : "outline"
                }
                size="sm"
                onClick={requestNotificationPermission}
                disabled={permissionsGranted.notifications}
              >
                {permissionsGranted.notifications ? "تم السماح" : "السماح"}
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Download className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">التخزين</h3>
                  <p className="text-sm text-muted-foreground">
                    لحفظ الأناشيد المفضلة محلياً
                  </p>
                </div>
              </div>
              <Button
                variant={permissionsGranted.storage ? "default" : "outline"}
                size="sm"
                onClick={requestStoragePermission}
                disabled={permissionsGranted.storage}
              >
                {permissionsGranted.storage ? "تم السماح" : "السماح"}
              </Button>
            </div>
          </Card>
        </div>

        {/* Complete Button */}
        <Button
          onClick={onComplete}
          className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
          size="lg"
        >
          <Music className="h-5 w-5 mr-2" />
          ابدأ الاستماع
        </Button>

        <Button variant="ghost" className="w-full mt-2" onClick={onComplete}>
          تخطي الصلاحيات
        </Button>
      </div>
    </div>
  );
}

// Login Page Component
function LoginPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate login process
    setTimeout(() => {
      setIsLoading(false);
      auth.signIn();
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Music className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {t("login")}
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              مرحباً بك في {t("appName")}
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="أدخل بريدك الإلكتروني"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="password">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  required
                  className="mt-1"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {isLoading ? "جاري تسجيل الدخول..." : t("login")}
              </Button>
            </form>
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                ليس لديك حساب؟{" "}
                <Link
                  to="/register"
                  className="text-primary hover:underline font-medium"
                >
                  {t("register")}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Register Page Component
function RegisterPage() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "خطأ",
        description: "كلمات المرور غير متطابقة",
      });
      return;
    }

    setIsLoading(true);

    // Simulate registration process
    setTimeout(() => {
      setIsLoading(false);
      auth.signIn();
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Music className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {t("register")}
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              انضم إلى مجتمع {t("appName")}
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">الاسم الكامل</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="أدخل اسمك الكامل"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="أدخل بريدك الإلكتروني"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="password">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="أدخل كلمة المرور"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="أعد إدخال كلمة المرور"
                  required
                  className="mt-1"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {isLoading ? "جاري إنشاء الحساب..." : t("register")}
              </Button>
            </form>
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                لديك حساب؟{" "}
                <Link
                  to="/login"
                  className="text-primary hover:underline font-medium"
                >
                  {t("login")}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function App() {
  React.useEffect(() => {
    // Load Google Fonts
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700&family=Poppins:wght@300;400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Apply font to body
    document.body.style.fontFamily = "Tajawal, Poppins, system-ui, sans-serif";

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AudioPlayerProvider>
          <Router>
            <div
              className="min-h-screen bg-background text-foreground transition-colors duration-300"
              style={{ fontFamily: "Tajawal, Poppins, system-ui, sans-serif" }}
            >
              <OnboardingScreen />
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                  path="/*"
                  element={
                    <>
                      <TopHeader />
                      <div className="container mx-auto px-4 py-6">
                        <Routes>
                          <Route path="/" element={<HomePage />} />
                          <Route
                            path="/categories"
                            element={<CategoriesPage />}
                          />
                          <Route
                            path="/category/:id"
                            element={<CategoryPage />}
                          />
                          <Route path="/tracks" element={<TracksPage />} />
                          <Route path="/artists" element={<ArtistsPage />} />
                          <Route path="/artist/:id" element={<ArtistPage />} />
                          <Route path="/player" element={<PlayerPage />} />
                          <Route path="/search" element={<SearchPage />} />
                          <Route path="/library" element={<LibraryPage />} />
                          <Route path="/profile" element={<ProfilePage />} />
                          <Route
                            path="/donations"
                            element={<UserDonationsPage />}
                          />
                          <Route
                            path="/notifications"
                            element={<NotificationsPage />}
                          />
                          <Route path="/admin" element={<AdminPage />} />
                        </Routes>
                      </div>
                      <BottomNavigation />
                      <MiniPlayer />
                    </>
                  }
                />
              </Routes>
            </div>
          </Router>
        </AudioPlayerProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
