import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { IMovie, IWatchlistItem, IWatchlistContext, WatchStatus } from "@/types";
import { saveWatchlist, getWatchlist, exportWatchlistToFile, importWatchlistFromFile } from "@/utils/helper";

const WatchlistContext = createContext<IWatchlistContext>({
  watchlist: [],
  addToWatchlist: () => {},
  removeFromWatchlist: () => {},
  isInWatchlist: () => false,
  updateStatus: () => {},
  updateNotes: () => {},
  clearWatchlist: () => {},
  getWatchlistCount: () => 0,
  filterByStatus: () => [],
  exportWatchlist: () => {},
  importWatchlist: async () => {},
});

interface Props {
  children: React.ReactNode;
}

const WatchlistProvider = ({ children }: Props) => {
  const [watchlist, setWatchlist] = useState<IWatchlistItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load watchlist from localStorage on mount
  useEffect(() => {
    const savedWatchlist = getWatchlist();
    setWatchlist(savedWatchlist);
    setIsInitialized(true);
  }, []);

  // Save to localStorage whenever watchlist changes (but only after initial load)
  useEffect(() => {
    if (isInitialized) {
      saveWatchlist(watchlist);
    }
  }, [watchlist, isInitialized]);

  const addToWatchlist = useCallback((item: IMovie, category: 'movie' | 'tv') => {
    setWatchlist((prev) => {
      // Prevent duplicates
      if (prev.some(w => w.id === item.id)) {
        console.warn('Item already in watchlist');
        return prev;
      }

      const watchlistItem: IWatchlistItem = {
        ...item,
        category,
        addedAt: new Date().toISOString(),
        status: 'want_to_watch',
        notes: '',
      };

      return [watchlistItem, ...prev];
    });
  }, []);

  const removeFromWatchlist = useCallback((id: string) => {
    setWatchlist((prev) => prev.filter(item => item.id !== id));
  }, []);

  const isInWatchlist = useCallback((id: string): boolean => {
    return watchlist.some(item => item.id === id);
  }, [watchlist]);

  const updateStatus = useCallback((id: string, status: WatchStatus) => {
    setWatchlist((prev) =>
      prev.map(item =>
        item.id === id ? { ...item, status } : item
      )
    );
  }, []);

  const updateNotes = useCallback((id: string, notes: string) => {
    setWatchlist((prev) =>
      prev.map(item =>
        item.id === id ? { ...item, notes } : item
      )
    );
  }, []);

  const clearWatchlist = useCallback(() => {
    if (window.confirm('Are you sure you want to clear your entire watchlist?')) {
      setWatchlist([]);
    }
  }, []);

  const getWatchlistCount = useCallback((): number => {
    return watchlist.length;
  }, [watchlist]);

  const filterByStatus = useCallback((status: WatchStatus): IWatchlistItem[] => {
    return watchlist.filter(item => item.status === status);
  }, [watchlist]);

  const exportWatchlist = useCallback(() => {
    exportWatchlistToFile(watchlist);
  }, [watchlist]);

  const importWatchlist = useCallback(async (file: File) => {
    try {
      const importedData = await importWatchlistFromFile(file);

      // Ask user: merge or replace?
      const shouldMerge = window.confirm(
        'Do you want to merge with existing watchlist?\n\n' +
        'OK = Merge (keep existing + add new)\n' +
        'Cancel = Replace (delete existing)'
      );

      if (shouldMerge) {
        // Merge: add items that don't exist
        setWatchlist((prev) => {
          const existingIds = new Set(prev.map(item => item.id));
          const newItems = importedData.filter(item => !existingIds.has(item.id));
          return [...prev, ...newItems];
        });
      } else {
        // Replace: overwrite completely
        setWatchlist(importedData);
      }

      alert(`Successfully imported ${importedData.length} items!`);
    } catch (error) {
      alert(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, []);

  const value: IWatchlistContext = {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    updateStatus,
    updateNotes,
    clearWatchlist,
    getWatchlistCount,
    filterByStatus,
    exportWatchlist,
    importWatchlist,
  };

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
};

export default WatchlistProvider;

export const useWatchlist = () => {
  return useContext(WatchlistContext);
};
