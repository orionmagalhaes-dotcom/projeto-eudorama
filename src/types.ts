// =============================================
// EuDorama - Types
// =============================================

// Usuário do sistema
export interface EuDoramaUser {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  expiresAt?: string;
  isBlocked: boolean;
  maxDevices: number;
  role: 'user' | 'admin';
  favorites: string[];
  watchHistory: WatchHistoryItem[];
}

// Sessão de dispositivo
export interface DeviceSession {
  id: string;
  userId: string;
  deviceFingerprint: string;
  browserInfo: string;
  lastActive: string;
  createdAt: string;
}

// Histórico de visualização
export interface WatchHistoryItem {
  seriesSlug: string;
  seriesTitle: string;
  episodeSlug: string;
  episodeTitle: string;
  watchedAt: string;
  progress: number;
}

// Drama/Série
export interface Drama {
  slug: string;
  title: string;
  titlePt?: string;
  thumbnail: string;
  genres: string[];
  genresPt?: string[];
  status: 'ongoing' | 'completed';
  statusPt?: string;
  country?: string;
  countryPt?: string;
  year?: string;
  synopsis?: string;
  synopsisPt?: string;
  cast?: string[];
  director?: string;
  network?: string;
  episodes?: Episode[];
  rating?: number;
  isMovie?: boolean;
}

// Episódio
export interface Episode {
  slug: string;
  title: string;
  number: number;
  date?: string;
  subtitles?: string;
}

// Página inicial com seções
export interface HomePageData {
  featured: Drama[];
  hotSeries: Drama[];
  latestReleases: Drama[];
  recommendations: Drama[];
  popular: Drama[];
  ongoing: Drama[];
  movies: Drama[];
}

// Resultado de busca
export interface SearchResult {
  dramas: Drama[];
  total: number;
}

// Contexto de autenticação
export interface AuthContextType {
  user: EuDoramaUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

// Estado do App
export type AppView =
  | 'login'
  | 'register'
  | 'home'
  | 'series-list'
  | 'az-list'
  | 'series-detail'
  | 'episode'
  | 'search'
  | 'favorites'
  | 'history'
  | 'admin';

export interface AppState {
  view: AppView;
  seriesSlug?: string;
  episodeSlug?: string;
  searchQuery?: string;
}
