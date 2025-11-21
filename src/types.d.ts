export interface ITheme {
  title: string;
  icon: IconType;
}

export interface INavLink extends ITheme {
  path: string;
}

export interface IMovie {
  id: string;
  poster_path: string;
  original_title: string;
  name: string;
  overview: string;
  backdrop_path: string;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
}

// Watchlist Types
export type WatchStatus = 'want_to_watch' | 'watching' | 'watched';

export interface IWatchlistItem {
  // From TMDB (extends IMovie)
  id: string;
  poster_path: string;
  original_title?: string;
  name?: string;
  overview: string;
  backdrop_path: string;

  // Watchlist-specific
  category: 'movie' | 'tv';
  addedAt: string;           // ISO 8601 timestamp
  status: WatchStatus;
  notes: string;

  // Optional TMDB metadata
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
}

export interface IWatchlistContext {
  watchlist: IWatchlistItem[];
  addToWatchlist: (item: IMovie, category: 'movie' | 'tv') => void;
  removeFromWatchlist: (id: string) => void;
  isInWatchlist: (id: string) => boolean;
  updateStatus: (id: string, status: WatchStatus) => void;
  updateNotes: (id: string, notes: string) => void;
  clearWatchlist: () => void;
  getWatchlistCount: () => number;
  filterByStatus: (status: WatchStatus) => IWatchlistItem[];
  exportWatchlist: () => void;
  importWatchlist: (file: File) => Promise<void>;
}

