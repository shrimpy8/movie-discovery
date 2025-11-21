import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { IWatchlistItem } from "@/types";

export const getErrorMessage = (error: any) => {
  let errorMessage;

  if (error) {
    if ("status" in error) {
      const errMsg =
        "error" in error ? error.error : JSON.stringify(error.data);

      errorMessage = errMsg;
    } else {
      errorMessage = error.message;
    }
  } else {
    errorMessage = "Unable to fetch the data. Please try again later.";
  }

  return errorMessage;
};

export const saveTheme = (theme: string) => {
  localStorage.setItem("theme", theme);
};

export const getTheme = () => {
  const theme = localStorage.getItem("theme");
  return theme ? theme : "";
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Watchlist localStorage utilities
const WATCHLIST_KEY = 'tmovies_watchlist';

export const saveWatchlist = (items: IWatchlistItem[]): void => {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Failed to save watchlist:', error);
  }
};

export const getWatchlist = (): IWatchlistItem[] => {
  try {
    const data = localStorage.getItem(WATCHLIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load watchlist:', error);
    return [];
  }
};

export const exportWatchlistToFile = (items: IWatchlistItem[]): void => {
  const dataStr = JSON.stringify(items, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tmovies-watchlist-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importWatchlistFromFile = (file: File): Promise<IWatchlistItem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result as string;
        const data = JSON.parse(result);

        // Validate structure
        if (!Array.isArray(data)) {
          reject(new Error('Invalid file format: Expected array'));
          return;
        }

        // Basic validation of items
        const isValid = data.every(item =>
          item.id &&
          item.category &&
          item.addedAt
        );

        if (!isValid) {
          reject(new Error('Invalid watchlist data structure'));
          return;
        }

        resolve(data as IWatchlistItem[]);
      } catch (error) {
        reject(new Error('Failed to parse JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};
