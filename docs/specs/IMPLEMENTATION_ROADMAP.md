# Watchlist Feature - Implementation Roadmap

**Project:** tMovies Watchlist
**Approach:** Incremental, testable phases
**Testing:** Manual testing after each phase

---

## Overview

This roadmap breaks down the watchlist feature into **4 testable phases**. Each phase builds on the previous one and includes specific files to create/modify, code examples, and testing checkpoints.

**Philosophy:** Build → Test → Verify → Move to Next Phase

---

## Phase 1: Foundation & Context Setup

**Duration:** ~30-45 minutes
**Goal:** Create core infrastructure (state management, storage, types)
**Testability:** Console-based testing, no UI changes yet

### Tasks

#### 1.1 Add TypeScript Interfaces

**File:** `src/types.d.ts`

**Action:** Add to end of file

```typescript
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
```

---

#### 1.2 Add localStorage Utilities

**File:** `src/utils/helper.ts`

**Action:** Add to end of file

```typescript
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
```

---

#### 1.3 Create WatchlistContext

**File:** `src/context/watchlistContext.tsx` (NEW FILE)

```typescript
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

  // Load watchlist from localStorage on mount
  useEffect(() => {
    const savedWatchlist = getWatchlist();
    setWatchlist(savedWatchlist);
  }, []);

  // Save to localStorage whenever watchlist changes
  useEffect(() => {
    if (watchlist.length > 0 || watchlist.length === 0) {
      saveWatchlist(watchlist);
    }
  }, [watchlist]);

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
```

---

#### 1.4 Add WatchlistProvider to App

**File:** `src/main.tsx`

**Action:** Import and wrap app with WatchlistProvider

```typescript
// Add to imports
import WatchlistProvider from "@/context/watchlistContext";

// Update render (add WatchlistProvider)
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <ApiProvider api={tmdbApi}>
        <ThemeProvider>
          <WatchlistProvider>  {/* ADD THIS */}
            <GlobalContextProvider>
              <LazyMotion features={domAnimation}>
                <App />
              </LazyMotion>
            </GlobalContextProvider>
          </WatchlistProvider>  {/* ADD THIS */}
        </ThemeProvider>
      </ApiProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

---

### Phase 1 Testing

**Open browser DevTools Console:**

```javascript
// Test 1: Check context is available
const { watchlist, addToWatchlist, isInWatchlist } = window.useWatchlist?.() || {};
console.log('Watchlist loaded:', watchlist);

// Test 2: Add a test item
addToWatchlist({
  id: '550',
  poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
  original_title: 'Fight Club',
  overview: 'A test movie',
  backdrop_path: '/test.jpg',
  name: 'Fight Club'
}, 'movie');

// Test 3: Check localStorage
console.log('localStorage:', localStorage.getItem('tmovies_watchlist'));

// Test 4: Check if item is in watchlist
console.log('Is in watchlist:', isInWatchlist('550'));

// Test 5: Refresh browser and check persistence
// (Manual: Press F5, then check watchlist again)
```

**Success Criteria:**
- [ ] No TypeScript compilation errors
- [ ] App loads without errors
- [ ] Can access `useWatchlist` hook
- [ ] `addToWatchlist()` adds item
- [ ] localStorage contains data
- [ ] Data persists after refresh

---

## Phase 2: Add/Remove UI Integration

**Duration:** ~1 hour
**Goal:** Add bookmark buttons to existing UI
**Testability:** Visual feedback, click interactions

### Tasks

#### 2.1 Create BookmarkButton Component

**File:** `src/common/BookmarkButton/index.tsx` (NEW FILE)

```typescript
import { MdBookmark, MdBookmarkBorder } from "react-icons/md";
import { useWatchlist } from "@/context/watchlistContext";
import { IMovie } from "@/types";
import { cn } from "@/utils/helper";

interface Props {
  item: IMovie;
  category: 'movie' | 'tv';
  className?: string;
  showLabel?: boolean;
}

const BookmarkButton = ({ item, category, className, showLabel = false }: Props) => {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const inWatchlist = isInWatchlist(item.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (inWatchlist) {
      // Confirm before removing
      if (window.confirm('Remove from watchlist?')) {
        removeFromWatchlist(item.id);
      }
    } else {
      addToWatchlist(item, category);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200",
        inWatchlist
          ? "bg-primary text-white hover:bg-primary/90"
          : "bg-gray-800/80 text-gray-300 hover:bg-gray-700",
        className
      )}
      aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
      title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
    >
      {inWatchlist ? (
        <MdBookmark className="text-xl" />
      ) : (
        <MdBookmarkBorder className="text-xl" />
      )}
      {showLabel && (
        <span className="text-sm font-medium">
          {inWatchlist ? "Saved" : "Save"}
        </span>
      )}
    </button>
  );
};

export default BookmarkButton;
```

---

#### 2.2 Update Common Index Exports

**File:** `src/common/index.ts`

**Action:** Add to exports

```typescript
// Add to existing exports
export { default as BookmarkButton } from "./BookmarkButton";
```

---

#### 2.3 Add BookmarkButton to MovieCard

**File:** `src/common/MovieCard/index.tsx`

**Action:** Import and add button to card

Find the component and add:

```typescript
// Add to imports
import BookmarkButton from "../BookmarkButton";
import { useParams } from "react-router-dom";

// Inside the component, determine category
const { category } = useParams();
const itemCategory = category as 'movie' | 'tv' || 'movie'; // Default to movie

// Add BookmarkButton before or after existing buttons
// Example placement:
<div className="absolute top-2 right-2 z-10">
  <BookmarkButton item={item} category={itemCategory} />
</div>
```

**Note:** Exact placement depends on current MovieCard structure. Add the button in a visually appropriate location (top-right corner recommended).

---

#### 2.4 Add BookmarkButton to Detail Page

**File:** `src/pages/Detail/index.tsx`

**Action:** Add button to detail page layout

```typescript
// Add to imports
import { BookmarkButton } from "@/common";

// Inside the component, after title or in action area
<div className="flex gap-3 items-center">
  <BookmarkButton
    item={movie}
    category={category as 'movie' | 'tv'}
    showLabel={true}
  />
  {/* Other buttons (play trailer, etc.) */}
</div>
```

---

### Phase 2 Testing

**Manual Testing:**

1. **Browse Movies/TV Shows**
   - [ ] Verify bookmark button appears on each card
   - [ ] Button shows outline icon (not saved)

2. **Click to Add**
   - [ ] Click bookmark button
   - [ ] Icon changes to filled bookmark
   - [ ] No page reload/navigation

3. **Verify Persistence**
   - [ ] Refresh page
   - [ ] Bookmark should still show as filled

4. **Click to Remove**
   - [ ] Click filled bookmark
   - [ ] Confirmation dialog appears
   - [ ] Click OK → icon changes back to outline
   - [ ] Click Cancel → icon stays filled

5. **Test on Detail Page**
   - [ ] Navigate to movie/show detail
   - [ ] Bookmark button shows with label
   - [ ] Add/remove works same as cards

6. **Check localStorage**
   - DevTools → Application → localStorage
   - [ ] `tmovies_watchlist` key exists
   - [ ] Contains JSON array of items

**Success Criteria:**
- [ ] Bookmark button visible on all movie/TV cards
- [ ] Button visible on detail pages
- [ ] Click toggles saved/not saved state
- [ ] Visual feedback immediate (no delay)
- [ ] Confirmation prompt before removal
- [ ] Data persists across page refresh

---

## Phase 3: Watchlist Page & Navigation

**Duration:** ~1.5 hours
**Goal:** Create dedicated watchlist page with navigation
**Testability:** Full page functionality, routing

### Tasks

#### 3.1 Create EmptyState Component

**File:** `src/pages/Watchlist/components/EmptyState.tsx` (NEW FILE)

```typescript
import { Link } from "react-router-dom";
import { MdBookmarkBorder } from "react-icons/md";
import { cn } from "@/utils/helper";
import { mainHeading, paragraph } from "@/styles";

const EmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <MdBookmarkBorder className="text-8xl text-gray-600 mb-6" />

      <h2 className={cn(mainHeading, "mb-4")}>
        Your Watchlist is Empty
      </h2>

      <p className={cn(paragraph, "mb-8 max-w-md")}>
        Start building your personal collection by adding movies and TV shows you want to watch.
      </p>

      <div className="flex gap-4">
        <Link
          to="/movie"
          className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Browse Movies
        </Link>
        <Link
          to="/tv"
          className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Browse TV Shows
        </Link>
      </div>
    </div>
  );
};

export default EmptyState;
```

---

#### 3.2 Create WatchlistCard Component

**File:** `src/pages/Watchlist/components/WatchlistCard.tsx` (NEW FILE)

```typescript
import { Link } from "react-router-dom";
import { MdClose } from "react-icons/md";
import { IWatchlistItem } from "@/types";
import { useWatchlist } from "@/context/watchlistContext";
import { Image } from "@/common";
import { cn } from "@/utils/helper";

interface Props {
  item: IWatchlistItem;
}

const WatchlistCard = ({ item }: Props) => {
  const { removeFromWatchlist } = useWatchlist();

  const title = item.original_title || item.name;
  const imageUrl = `https://image.tmdb.org/t/p/w500${item.poster_path}`;
  const detailUrl = `/${item.category}/${item.id}`;

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (window.confirm(`Remove "${title}" from watchlist?`)) {
      removeFromWatchlist(item.id);
    }
  };

  return (
    <div className="group relative bg-gray-900 rounded-lg overflow-hidden hover:scale-105 transition-transform duration-200">
      <Link to={detailUrl}>
        <div className="aspect-[2/3] relative">
          <Image
            src={imageUrl}
            alt={title || 'Movie poster'}
            className="w-full h-full object-cover"
          />

          {/* Remove button */}
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
            aria-label="Remove from watchlist"
          >
            <MdClose className="text-xl" />
          </button>
        </div>

        <div className="p-3">
          <h3 className="font-semibold text-white truncate mb-1">
            {title}
          </h3>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="capitalize">{item.category}</span>
            {item.vote_average && (
              <>
                <span>•</span>
                <span>⭐ {item.vote_average.toFixed(1)}</span>
              </>
            )}
          </div>

          <div className="mt-2 text-xs text-gray-500">
            Added: {new Date(item.addedAt).toLocaleDateString()}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default WatchlistCard;
```

---

#### 3.3 Create Watchlist Page

**File:** `src/pages/Watchlist/index.tsx` (NEW FILE)

```typescript
import { useWatchlist } from "@/context/watchlistContext";
import { Loader } from "@/common";
import { maxWidth, mainHeading } from "@/styles";
import { cn } from "@/utils/helper";
import WatchlistCard from "./components/WatchlistCard";
import EmptyState from "./components/EmptyState";

const Watchlist = () => {
  const { watchlist, getWatchlistCount } = useWatchlist();
  const count = getWatchlistCount();

  if (!watchlist) {
    return <Loader />;
  }

  if (count === 0) {
    return <EmptyState />;
  }

  return (
    <div className={cn(maxWidth, "py-8")}>
      <div className="mb-8">
        <h1 className={cn(mainHeading, "mb-2")}>
          My Watchlist
        </h1>
        <p className="text-gray-400">
          {count} {count === 1 ? 'item' : 'items'} saved
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {watchlist.map((item) => (
          <WatchlistCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};

export default Watchlist;
```

---

#### 3.4 Add Route to App

**File:** `src/App.tsx`

**Action:** Add lazy import and route

```typescript
// Add to lazy imports
const Watchlist = lazy(() => import("./pages/Watchlist"));

// Add route in Routes component
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/watchlist" element={<Watchlist />} />  {/* ADD THIS */}
  <Route path="/:category/:id" element={<Detail />} />
  <Route path="/:category" element={<Catalog />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

---

#### 3.5 Add Watchlist to Navigation

**File:** `src/constants/index.ts`

**Action:** Add watchlist to navLinks

```typescript
import { MdBookmarkBorder } from "react-icons/md";

export const navLinks: INavLink[] = [
  {
    title: "home",
    path: "/",
    icon: AiOutlineHome,
  },
  {
    title: "movies",
    path: "/movie",
    icon: TbMovie,
  },
  {
    title: "tv series",
    path: "/tv",
    icon: MdOutlineLiveTv,
  },
  {
    title: "watchlist",  // ADD THIS
    path: "/watchlist",
    icon: MdBookmarkBorder,
  },
];
```

---

#### 3.6 Create WatchlistBadge Component

**File:** `src/common/WatchlistBadge/index.tsx` (NEW FILE)

```typescript
import { useWatchlist } from "@/context/watchlistContext";

const WatchlistBadge = () => {
  const { getWatchlistCount } = useWatchlist();
  const count = getWatchlistCount();

  if (count === 0) return null;

  return (
    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default WatchlistBadge;
```

---

#### 3.7 Add Badge to Sidebar Navigation

**File:** `src/common/SideBar/SidebarNavItem.tsx`

**Action:** Import and add badge to watchlist link

```typescript
// Add to imports
import WatchlistBadge from "../WatchlistBadge";

// In the component, add badge conditionally
{title === "watchlist" && <WatchlistBadge />}
```

---

### Phase 3 Testing

**Navigation Testing:**
1. [ ] Click "Watchlist" in sidebar
2. [ ] URL changes to `/watchlist`
3. [ ] Empty state shows if no items

**Watchlist Page Testing:**
1. [ ] Add 5-10 items to watchlist
2. [ ] Navigate to /watchlist
3. [ ] All items display in grid
4. [ ] Count shown correctly ("10 items saved")
5. [ ] Responsive: test on mobile width

**Card Interactions:**
1. [ ] Hover over card → Remove button appears
2. [ ] Click remove → Confirmation dialog
3. [ ] Confirm → Card disappears
4. [ ] Cancel → Card remains

**Badge Testing:**
1. [ ] Add items → Badge appears with count
2. [ ] Badge shows correct number
3. [ ] Badge updates when items added/removed
4. [ ] Badge disappears when count = 0

**Responsive Testing:**
- [ ] Mobile (320px): 2 columns
- [ ] Tablet (640px): 3 columns
- [ ] Desktop (1024px): 4-5 columns

**Success Criteria:**
- [ ] /watchlist route works
- [ ] Navigation link accessible
- [ ] Empty state shows when no items
- [ ] All watchlist items display
- [ ] Grid layout responsive
- [ ] Remove functionality works
- [ ] Badge shows correct count
- [ ] Badge updates in real-time

---

## Phase 4: Advanced Features

**Duration:** ~2 hours
**Goal:** Add status tracking, notes, export/import
**Testability:** Feature-by-feature testing

### Tasks

#### 4.1 Add Status Dropdown to WatchlistCard

**File:** `src/pages/Watchlist/components/WatchlistCard.tsx`

**Action:** Add status dropdown

```typescript
import { WatchStatus } from "@/types";

// Add to component
const { removeFromWatchlist, updateStatus } = useWatchlist();

const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  e.preventDefault();
  e.stopPropagation();
  updateStatus(item.id, e.target.value as WatchStatus);
};

const getStatusBadge = (status: WatchStatus) => {
  const badges = {
    want_to_watch: { label: 'Want to Watch', color: 'bg-blue-600' },
    watching: { label: 'Watching', color: 'bg-green-600' },
    watched: { label: 'Watched', color: 'bg-gray-600' },
  };
  return badges[status];
};

const statusBadge = getStatusBadge(item.status);

// Add in the card layout (after image, before title)
<div className={cn("px-2 py-1 text-xs font-semibold rounded", statusBadge.color)}>
  {statusBadge.label}
</div>

// Add dropdown in card footer
<select
  value={item.status}
  onChange={handleStatusChange}
  onClick={(e) => e.stopPropagation()}
  className="w-full mt-2 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white focus:outline-none focus:border-primary"
>
  <option value="want_to_watch">Want to Watch</option>
  <option value="watching">Watching</option>
  <option value="watched">Watched</option>
</select>
```

---

#### 4.2 Add Notes Field to WatchlistCard

**File:** `src/pages/Watchlist/components/WatchlistCard.tsx`

**Action:** Add notes textarea

```typescript
import { useState } from "react";

// Add to component
const { updateNotes } = useWatchlist();
const [localNotes, setLocalNotes] = useState(item.notes);
const [isEditingNotes, setIsEditingNotes] = useState(false);

const handleSaveNotes = (e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  updateNotes(item.id, localNotes);
  setIsEditingNotes(false);
};

// Add in card layout (after status dropdown)
<div className="mt-2">
  {isEditingNotes ? (
    <div onClick={(e) => e.stopPropagation()}>
      <textarea
        value={localNotes}
        onChange={(e) => setLocalNotes(e.target.value)}
        maxLength={500}
        placeholder="Add notes..."
        className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white resize-none focus:outline-none focus:border-primary"
        rows={3}
      />
      <div className="flex gap-2 mt-1">
        <button
          onClick={handleSaveNotes}
          className="flex-1 px-2 py-1 bg-primary text-white text-xs rounded hover:bg-primary/90"
        >
          Save
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLocalNotes(item.notes);
            setIsEditingNotes(false);
          }}
          className="flex-1 px-2 py-1 bg-gray-700 text-white text-xs rounded hover:bg-gray-600"
        >
          Cancel
        </button>
      </div>
    </div>
  ) : (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsEditingNotes(true);
      }}
      className="w-full text-left px-2 py-1 text-xs text-gray-400 hover:text-gray-300 border border-dashed border-gray-700 rounded"
    >
      {item.notes ? (
        <span className="line-clamp-2">{item.notes}</span>
      ) : (
        '+ Add notes'
      )}
    </button>
  )}
</div>
```

---

#### 4.3 Create StatusFilter Component

**File:** `src/pages/Watchlist/components/StatusFilter.tsx` (NEW FILE)

```typescript
import { WatchStatus } from "@/types";
import { cn } from "@/utils/helper";

interface Props {
  currentFilter: WatchStatus | 'all';
  onFilterChange: (filter: WatchStatus | 'all') => void;
  counts: {
    all: number;
    want_to_watch: number;
    watching: number;
    watched: number;
  };
}

const StatusFilter = ({ currentFilter, onFilterChange, counts }: Props) => {
  const filters = [
    { value: 'all' as const, label: 'All', count: counts.all },
    { value: 'want_to_watch' as const, label: 'Want to Watch', count: counts.want_to_watch },
    { value: 'watching' as const, label: 'Watching', count: counts.watching },
    { value: 'watched' as const, label: 'Watched', count: counts.watched },
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {filters.map(({ value, label, count }) => (
        <button
          key={value}
          onClick={() => onFilterChange(value)}
          className={cn(
            "px-4 py-2 rounded-lg font-medium transition-colors",
            currentFilter === value
              ? "bg-primary text-white"
              : "bg-gray-800 text-gray-300 hover:bg-gray-700"
          )}
        >
          {label} ({count})
        </button>
      ))}
    </div>
  );
};

export default StatusFilter;
```

---

#### 4.4 Create ExportImport Component

**File:** `src/pages/Watchlist/components/ExportImport.tsx` (NEW FILE)

```typescript
import { useRef } from "react";
import { MdFileDownload, MdFileUpload } from "react-icons/md";
import { useWatchlist } from "@/context/watchlistContext";

const ExportImport = () => {
  const { exportWatchlist, importWatchlist } = useWatchlist();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await importWatchlist(file);
    } catch (error) {
      console.error('Import failed:', error);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex gap-3">
      <button
        onClick={exportWatchlist}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
      >
        <MdFileDownload className="text-xl" />
        <span>Export</span>
      </button>

      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
      >
        <MdFileUpload className="text-xl" />
        <span>Import</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
};

export default ExportImport;
```

---

#### 4.5 Update Watchlist Page with Filters & Export/Import

**File:** `src/pages/Watchlist/index.tsx`

**Action:** Add filtering and export/import

```typescript
import { useState, useMemo } from "react";
import { WatchStatus } from "@/types";
import StatusFilter from "./components/StatusFilter";
import ExportImport from "./components/ExportImport";

const Watchlist = () => {
  const { watchlist, getWatchlistCount } = useWatchlist();
  const [statusFilter, setStatusFilter] = useState<WatchStatus | 'all'>('all');

  // Calculate counts
  const counts = useMemo(() => ({
    all: watchlist.length,
    want_to_watch: watchlist.filter(i => i.status === 'want_to_watch').length,
    watching: watchlist.filter(i => i.status === 'watching').length,
    watched: watchlist.filter(i => i.status === 'watched').length,
  }), [watchlist]);

  // Filter items
  const filteredItems = useMemo(() => {
    if (statusFilter === 'all') return watchlist;
    return watchlist.filter(item => item.status === statusFilter);
  }, [watchlist, statusFilter]);

  if (count === 0) {
    return <EmptyState />;
  }

  return (
    <div className={cn(maxWidth, "py-8")}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className={cn(mainHeading, "mb-2")}>My Watchlist</h1>
          <p className="text-gray-400">
            {count} {count === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        <ExportImport />
      </div>

      <StatusFilter
        currentFilter={statusFilter}
        onFilterChange={setStatusFilter}
        counts={counts}
      />

      {filteredItems.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          No items with status: {statusFilter.replace('_', ' ')}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredItems.map((item) => (
            <WatchlistCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};
```

---

### Phase 4 Testing

**Status Tracking:**
1. [ ] Change status on 3 items
2. [ ] Verify badge color changes
3. [ ] Refresh browser → status persists
4. [ ] Filter by "Watching" → only watching items show
5. [ ] Filter counts update correctly

**Notes Testing:**
1. [ ] Click "+ Add notes" on item
2. [ ] Enter text (try 500+ chars)
3. [ ] Click Save → notes saved
4. [ ] Click Cancel → notes discarded
5. [ ] Edit existing notes
6. [ ] Refresh browser → notes persist

**Export Testing:**
1. [ ] Click Export button
2. [ ] JSON file downloads
3. [ ] Open file → valid JSON structure
4. [ ] Verify all fields present (id, status, notes, etc.)

**Import Testing:**
1. [ ] Export watchlist (backup)
2. [ ] Clear watchlist
3. [ ] Click Import → select exported file
4. [ ] Choose "Replace"
5. [ ] Verify all items restored with correct data
6. [ ] Test "Merge" option with partial import

**Edge Cases:**
1. [ ] Import invalid JSON → error message
2. [ ] Import empty array → no error
3. [ ] Import with duplicate IDs → no duplicates created
4. [ ] Long notes (500 chars) → truncated display

**Success Criteria:**
- [ ] Can change status on any item
- [ ] Status persists and filters work
- [ ] Can add/edit/save notes
- [ ] Notes persist across sessions
- [ ] Export creates valid JSON
- [ ] Import restores data correctly
- [ ] Merge vs Replace works
- [ ] Error handling for invalid imports

---

## Completion Checklist

### All Phases Complete When:

- [x] Phase 1: Context & localStorage working
- [x] Phase 2: Add/remove buttons functional
- [x] Phase 3: Watchlist page accessible and working
- [x] Phase 4: All advanced features implemented

### Final Verification:

**Functionality:**
- [ ] Add items from cards and detail pages
- [ ] Remove items from multiple locations
- [ ] View all items on /watchlist page
- [ ] Change status and filter
- [ ] Add/edit notes
- [ ] Export and import data
- [ ] Badge shows correct count

**Data Persistence:**
- [ ] All data survives browser refresh
- [ ] localStorage contains valid JSON
- [ ] No data loss between sessions

**UI/UX:**
- [ ] Responsive on all screen sizes
- [ ] Smooth animations and transitions
- [ ] Confirmation prompts before destructive actions
- [ ] Empty states are helpful
- [ ] Loading states work

**Edge Cases:**
- [ ] Handles 0 items gracefully
- [ ] Handles 100+ items without lag
- [ ] Validates import data
- [ ] Prevents duplicate entries
- [ ] Handles missing poster images

---

## Next Steps After Completion

1. **User Testing**
   - Get feedback from 2-3 users
   - Observe their usage patterns
   - Collect improvement suggestions

2. **Performance Optimization**
   - Profile with React DevTools
   - Optimize re-renders if needed
   - Consider virtualization for 500+ items

3. **Enhanced Features** (Optional)
   - Advanced sorting (by date, rating, title)
   - Search within watchlist
   - Share watchlist via URL
   - Auto-sync to cloud (if backend added)

4. **Documentation**
   - Update README with watchlist feature
   - Add screenshots/GIFs
   - Create user guide

---

**End of Roadmap**
