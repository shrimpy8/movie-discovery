# Watchlist Feature Specification

**Project:** tMovies
**Feature:** Personal Watchlist
**Version:** 1.0
**Last Updated:** 2025-11-19
**Status:** Draft

---

## Table of Contents

1. [Overview](#overview)
2. [Requirements](#requirements)
3. [User Stories](#user-stories)
4. [Design Approach](#design-approach)
5. [Technical Stack](#technical-stack)
6. [Data Schema](#data-schema)
7. [UI/UX Design](#uiux-design)
8. [Implementation Phases](#implementation-phases)
9. [Testing Strategy](#testing-strategy)
10. [Future Enhancements](#future-enhancements)

---

## Overview

### Purpose
Enable users to save movies and TV shows to a personal watchlist for easy access and tracking. The watchlist will support adding notes, tracking watch status, and exporting data for backup.

### Goals
- **Simple & Fast**: Quick add/remove functionality without page reloads
- **Persistent**: Data saved locally across browser sessions
- **Testable**: Incremental development with testable milestones
- **User-Friendly**: Intuitive UI integrated seamlessly with existing design

### Non-Goals
- User authentication (no backend/accounts)
- Cross-device synchronization
- Sharing watchlists with other users
- Advanced filtering/sorting (MVP - can be added later)

---

## Requirements

### Functional Requirements

#### FR-1: Add to Watchlist
- Users can add any movie or TV show to their watchlist
- Add button visible on:
  - Movie/TV cards (inline)
  - Detail pages
- Visual confirmation when item is added
- Prevent duplicate entries

#### FR-2: Remove from Watchlist
- Users can remove items from watchlist
- Remove action available:
  - On watchlist page
  - On movie/TV cards (toggle)
  - On detail pages (toggle)
- Confirmation prompt before removal
- Visual feedback on removal

#### FR-3: View Watchlist
- Dedicated `/watchlist` page displaying all saved items
- Grid layout similar to Catalog page
- Show movie poster, title, and metadata
- Empty state when no items saved
- Quick access from sidebar navigation

#### FR-4: Watch Status Tracking
- Users can mark items with status:
  - **Want to Watch** (default)
  - **Watching**
  - **Watched**
- Status badge visible on watchlist cards
- Filter watchlist by status

#### FR-5: Personal Notes
- Users can add/edit notes for each watchlist item
- Note input field on watchlist card or modal
- Character limit: 500 characters
- Notes saved with watchlist item

#### FR-6: Export/Import
- Export watchlist as JSON file
- Import previously exported watchlist
- Data validation on import
- Merge or replace options

#### FR-7: Watchlist Indicators
- Badge showing total watchlist count in navigation
- Visual indicator on cards/pages showing item is in watchlist
- Different states: added vs. not added

### Non-Functional Requirements

#### NFR-1: Performance
- Add/remove operations complete in <100ms
- Page load time <1 second with 100 items
- No UI blocking during operations

#### NFR-2: Data Persistence
- localStorage used for data storage
- Maximum storage: ~5MB (approx. 500-1000 items)
- Data survives browser restarts
- Graceful degradation if localStorage unavailable

#### NFR-3: Accessibility
- Keyboard navigation support
- Screen reader compatible
- ARIA labels on interactive elements
- Focus indicators visible

#### NFR-4: Responsive Design
- Mobile-first approach
- Works on screens 320px and up
- Touch-friendly buttons (min 44x44px)
- Follows existing responsive patterns

#### NFR-5: Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features supported
- localStorage API required

---

## User Stories

### Epic: Watchlist Management

**US-1: Add Movie to Watchlist**
```
As a user
I want to add a movie to my watchlist
So that I can remember to watch it later

Acceptance Criteria:
- [ ] Bookmark button visible on movie cards
- [ ] Clicking adds movie to watchlist
- [ ] Button changes to "bookmarked" state
- [ ] Toast notification confirms addition
- [ ] Item appears on /watchlist page
```

**US-2: Remove from Watchlist**
```
As a user
I want to remove items from my watchlist
So that I can manage what I want to watch

Acceptance Criteria:
- [ ] Bookmark button toggles between added/not added states
- [ ] Confirmation prompt before removal
- [ ] Item removed from watchlist page
- [ ] Toast notification confirms removal
```

**US-3: View My Watchlist**
```
As a user
I want to see all my saved movies and shows
So that I can decide what to watch next

Acceptance Criteria:
- [ ] /watchlist route accessible from sidebar
- [ ] All saved items displayed in grid
- [ ] Shows movie poster, title, type (movie/TV)
- [ ] Empty state with helpful message
- [ ] Badge shows total count in navigation
```

**US-4: Track Watch Status**
```
As a user
I want to mark items as "Want to Watch", "Watching", or "Watched"
So that I can track my viewing progress

Acceptance Criteria:
- [ ] Status dropdown on each watchlist card
- [ ] Default status: "Want to Watch"
- [ ] Status badge visible on card
- [ ] Can filter by status
- [ ] Status persists across sessions
```

**US-5: Add Personal Notes**
```
As a user
I want to add notes to watchlist items
So that I can remember why I saved them

Acceptance Criteria:
- [ ] Notes field on watchlist card/modal
- [ ] 500 character limit
- [ ] Notes auto-saved
- [ ] Can edit/delete notes
- [ ] Notes persist across sessions
```

**US-6: Export Watchlist**
```
As a user
I want to export my watchlist as a file
So that I can back it up or share it

Acceptance Criteria:
- [ ] Export button on watchlist page
- [ ] Downloads JSON file with all data
- [ ] Filename includes timestamp
- [ ] Valid JSON structure
```

**US-7: Import Watchlist**
```
As a user
I want to import a previously exported watchlist
So that I can restore my data

Acceptance Criteria:
- [ ] Import button on watchlist page
- [ ] File picker for JSON files
- [ ] Validates file structure
- [ ] Option to merge or replace
- [ ] Shows success/error message
```

---

## Design Approach

### Architecture Pattern

**Context-Based State Management**
- Follow existing `ThemeContext` pattern
- Create `WatchlistContext` for global state
- No Redux needed (local-only data)
- Custom hook: `useWatchlist()`

**Component Structure**
```
src/
├── context/
│   └── watchlistContext.tsx       # State + localStorage
├── pages/
│   └── Watchlist/
│       ├── index.tsx               # Main page
│       └── components/
│           ├── WatchlistCard.tsx   # Individual item card
│           ├── WatchlistHeader.tsx # Page header with actions
│           ├── StatusFilter.tsx    # Filter by status
│           ├── EmptyState.tsx      # No items message
│           └── ExportImport.tsx    # Export/Import UI
├── common/
│   ├── BookmarkButton/
│   │   └── index.tsx               # Add/remove button
│   └── WatchlistBadge/
│       └── index.tsx               # Count indicator
├── utils/
│   └── helper.ts                   # Add storage utilities
└── types.d.ts                      # Add interfaces
```

### State Management Flow

```
User Action (Add/Remove)
    ↓
useWatchlist() hook
    ↓
WatchlistContext (React State)
    ↓
localStorage (Persist)
    ↓
UI Update (Re-render)
```

### Data Flow Diagram

```
┌─────────────────┐
│   User Click    │
│  Bookmark Btn   │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ addToWatchlist()│ ← useWatchlist()
│   Context API   │
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌────────┐ ┌──────────────┐
│ State  │ │ localStorage │
│ Update │ │   .setItem   │
└───┬────┘ └──────────────┘
    │
    ↓
┌─────────────────┐
│   Re-render UI  │
│ Update Button   │
└─────────────────┘
```

---

## Technical Stack

### Core Technologies

| Technology | Purpose | Justification |
|------------|---------|---------------|
| **React 18** | UI Framework | Already in use |
| **TypeScript** | Type Safety | Project standard |
| **React Context API** | State Management | Follows existing pattern (ThemeContext) |
| **localStorage Web API** | Data Persistence | Browser-native, no dependencies |
| **Tailwind CSS** | Styling | Project standard |
| **Framer Motion** | Animations | Already in use for transitions |
| **React Router v6** | Routing | Already in use |
| **React Icons** | Icons | Already in use (bookmark icons) |

### Dependencies (All Existing)

No new dependencies required! All features use existing packages:

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.6.2",
  "framer-motion": "^11.0.5",
  "react-icons": "^4.7.1",
  "tailwindcss": "^3.2.4",
  "clsx": "^2.1.0",
  "tailwind-merge": "^2.2.0"
}
```

### Utilities & Patterns

**localStorage Utilities** (`utils/helper.ts`)
```typescript
export const saveWatchlist = (items: IWatchlistItem[]) => {
  localStorage.setItem('watchlist', JSON.stringify(items));
};

export const getWatchlist = (): IWatchlistItem[] => {
  const data = localStorage.getItem('watchlist');
  return data ? JSON.parse(data) : [];
};

export const exportWatchlist = (items: IWatchlistItem[]) => {
  const dataStr = JSON.stringify(items, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `watchlist-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

export const importWatchlist = (file: File): Promise<IWatchlistItem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        // Validate structure
        if (Array.isArray(data)) {
          resolve(data);
        } else {
          reject(new Error('Invalid file format'));
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.readAsText(file);
  });
};
```

---

## Data Schema

### TypeScript Interfaces

**Add to `src/types.d.ts`:**

```typescript
export type WatchStatus = 'want_to_watch' | 'watching' | 'watched';

export interface IWatchlistItem {
  // From TMDB API (existing IMovie fields)
  id: string;
  poster_path: string;
  original_title?: string;  // Movies
  name?: string;             // TV Shows
  overview: string;
  backdrop_path: string;

  // Watchlist-specific fields
  category: 'movie' | 'tv';
  addedAt: string;           // ISO 8601 timestamp
  status: WatchStatus;
  notes: string;

  // Optional TMDB metadata
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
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

### localStorage Structure

**Key:** `watchlist`

**Value:** JSON array of `IWatchlistItem[]`

**Example:**
```json
[
  {
    "id": "550",
    "poster_path": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    "original_title": "Fight Club",
    "overview": "A ticking-time-bomb insomniac...",
    "backdrop_path": "/hZkgoQYus5vegHoetLkCJzb17zJ.jpg",
    "category": "movie",
    "addedAt": "2025-11-19T12:34:56.789Z",
    "status": "want_to_watch",
    "notes": "Recommended by John",
    "vote_average": 8.4,
    "release_date": "1999-10-15"
  },
  {
    "id": "1396",
    "name": "Breaking Bad",
    "poster_path": "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    "overview": "When Walter White, a chemistry teacher...",
    "backdrop_path": "/eSzpy96DwBujGFj0xMbXBcGcfxX.jpg",
    "category": "tv",
    "addedAt": "2025-11-19T13:45:12.345Z",
    "status": "watching",
    "notes": "",
    "vote_average": 9.5,
    "first_air_date": "2008-01-20"
  }
]
```

---

## UI/UX Design

### Watchlist Page Layout

```
┌─────────────────────────────────────────────────────────┐
│  Header                                         [User]   │
├─────────────────────────────────────────────────────────┤
│  [≡] Sidebar                                             │
│   • Home                                                 │
│   • Movies                                               │
│   • TV Series                                            │
│   ► Watchlist (12) ← Badge                              │
├─────────────────────────────────────────────────────────┤
│  My Watchlist                          [Export] [Import] │
│  ────────────────────────────────────────────────────── │
│  Filters: [All] [Want to Watch] [Watching] [Watched]    │
│                                                          │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐       │
│  │ Movie  │  │ Movie  │  │ TV Show│  │ Movie  │       │
│  │ Poster │  │ Poster │  │ Poster │  │ Poster │       │
│  │  📖    │  │   ✓    │  │  ▶     │  │  📖    │       │
│  │[Remove]│  │[Remove]│  │[Remove]│  │[Remove]│       │
│  │[Notes] │  │[Notes] │  │[Notes] │  │[Notes] │       │
│  └────────┘  └────────┘  └────────┘  └────────┘       │
│                                                          │
│  [Load More...]                                          │
├─────────────────────────────────────────────────────────┤
│  Footer                                                  │
└─────────────────────────────────────────────────────────┘
```

### Component Interactions

#### 1. BookmarkButton Component
```
┌──────────────────┐
│  Not in Watchlist│
│  🔖 Add          │ ← Hover: "Add to Watchlist"
└──────────────────┘
        ↓ Click
┌──────────────────┐
│  In Watchlist    │
│  ✓ Added         │ ← Hover: "Remove from Watchlist"
└──────────────────┘
```

**States:**
- **Default**: Outline bookmark icon, "Add to Watchlist" tooltip
- **Hover**: Background color change, cursor pointer
- **Active**: Filled bookmark icon, "In Watchlist" tooltip
- **Loading**: Spinner/disabled state during save

#### 2. WatchlistCard Component
```
┌────────────────────────────────────┐
│  [Poster Image]                    │
│                                    │
│  Movie/Show Title                  │
│  📺 TV Series | ⭐ 8.5            │
│                                    │
│  Status: [Want to Watch ▼]        │
│                                    │
│  Notes: _________________________ │
│         _________________________ │
│         [Save Notes]              │
│                                    │
│  [🔖 Remove] [ℹ️ Details]         │
└────────────────────────────────────┘
```

#### 3. Status Dropdown
```
Want to Watch ▼
├─ ○ Want to Watch
├─ ○ Watching
└─ ○ Watched
```

#### 4. Empty State
```
┌────────────────────────────────────┐
│                                    │
│           🎬                       │
│                                    │
│    Your Watchlist is Empty        │
│                                    │
│  Start adding movies and shows     │
│  you want to watch!                │
│                                    │
│  [Browse Movies] [Browse TV]       │
│                                    │
└────────────────────────────────────┘
```

### Responsive Breakpoints

Following existing Tailwind config:

| Breakpoint | Size | Layout |
|------------|------|--------|
| Mobile (xs) | 380px+ | 1 column |
| Small (sm) | 640px+ | 2 columns |
| Medium (md) | 768px+ | 3 columns |
| Large (lg) | 1024px+ | 4 columns |
| XL (xl) | 1280px+ | 5 columns |

### Accessibility Features

- **Keyboard Navigation**: Tab through all interactive elements
- **ARIA Labels**: `aria-label="Add to watchlist"` on buttons
- **Focus Indicators**: Visible focus rings (Tailwind default)
- **Screen Reader**: Announce additions/removals
- **Color Contrast**: WCAG AA compliant
- **Touch Targets**: Minimum 44x44px on mobile

---

## Implementation Phases

### Phase 1: Foundation (Testable Independently)
**Goal:** Set up core infrastructure

**Tasks:**
1. Create TypeScript interfaces (`types.d.ts`)
2. Create localStorage utilities (`utils/helper.ts`)
3. Create WatchlistContext (`context/watchlistContext.tsx`)
4. Add watchlist to app providers (`main.tsx`)

**Testing:**
- Open browser console
- Import `useWatchlist` hook
- Test: `addToWatchlist()`, `removeFromWatchlist()`, `isInWatchlist()`
- Verify localStorage updates
- Refresh browser, check data persists

**Success Criteria:**
- [ ] Context available globally
- [ ] localStorage saves/loads correctly
- [ ] Data persists across refresh
- [ ] No TypeScript errors

---

### Phase 2: Add/Remove Functionality (Test with UI)
**Goal:** Enable adding/removing from existing pages

**Tasks:**
1. Create BookmarkButton component (`common/BookmarkButton/index.tsx`)
2. Add BookmarkButton to MovieCard component
3. Add BookmarkButton to Detail page
4. Add toast notifications (or console logs for testing)

**Testing:**
- Click bookmark button on movie cards
- Verify icon changes (outline → filled)
- Check localStorage in DevTools
- Click again to remove
- Verify item removed from storage

**Success Criteria:**
- [ ] Button appears on movie cards
- [ ] Button appears on detail pages
- [ ] Click adds item to watchlist
- [ ] Click again removes item
- [ ] Visual feedback on state change

---

### Phase 3: Watchlist Page & Navigation (Test UI)
**Goal:** Create dedicated watchlist page

**Tasks:**
1. Create Watchlist page (`pages/Watchlist/index.tsx`)
2. Create WatchlistCard component
3. Create EmptyState component
4. Add route to App.tsx
5. Add "Watchlist" link to navigation
6. Create WatchlistBadge component (count indicator)

**Testing:**
- Navigate to `/watchlist`
- Verify saved items display
- Test empty state (clear localStorage)
- Remove items from watchlist page
- Check navigation badge updates

**Success Criteria:**
- [ ] /watchlist route accessible
- [ ] All saved items display in grid
- [ ] Empty state shows when no items
- [ ] Can remove items from page
- [ ] Badge shows correct count
- [ ] Responsive on mobile/desktop

---

### Phase 4: Advanced Features (Test Incrementally)
**Goal:** Add status tracking, notes, export/import

**Tasks:**
1. Add status dropdown to WatchlistCard
2. Add notes field to WatchlistCard
3. Create StatusFilter component
4. Create ExportImport component
5. Add filter functionality to Watchlist page
6. Implement export/import logic

**Testing:**
- Change status on items, verify persistence
- Add notes to items, save, refresh browser
- Filter by status (Want to Watch, Watching, Watched)
- Export watchlist, verify JSON file
- Import exported file, verify data loads
- Test merge vs. replace options

**Success Criteria:**
- [ ] Can set status on each item
- [ ] Status persists across sessions
- [ ] Can add/edit notes
- [ ] Notes persist across sessions
- [ ] Filter by status works
- [ ] Export creates valid JSON file
- [ ] Import validates and loads data
- [ ] Merge/replace options work correctly

---

## Testing Strategy

### Manual Testing Phases

**Phase 1 Testing (Context & Storage):**
```javascript
// Browser Console
const { watchlist, addToWatchlist } = useWatchlist();

// Test add
addToWatchlist({
  id: '550',
  poster_path: '/test.jpg',
  original_title: 'Test Movie',
  overview: 'Test',
  backdrop_path: '/test.jpg'
}, 'movie');

// Check localStorage
console.log(localStorage.getItem('watchlist'));

// Refresh browser, check persistence
```

**Phase 2 Testing (UI Integration):**
- [ ] Click bookmark on movie card
- [ ] Verify icon changes to filled
- [ ] Click again, verify icon changes back
- [ ] Check localStorage in DevTools Application tab
- [ ] Test on different movies/TV shows

**Phase 3 Testing (Watchlist Page):**
- [ ] Add 5+ items to watchlist
- [ ] Navigate to /watchlist
- [ ] Verify all items display
- [ ] Clear localStorage, verify empty state
- [ ] Add items, verify badge count updates
- [ ] Test responsive layout on mobile

**Phase 4 Testing (Advanced Features):**
- [ ] Change status on 3 items
- [ ] Refresh browser, verify statuses persist
- [ ] Add notes to 2 items
- [ ] Filter by "Watching" status
- [ ] Export watchlist
- [ ] Clear localStorage
- [ ] Import exported file
- [ ] Verify all data restored

### Edge Cases

1. **localStorage Full**
   - Test: Fill localStorage to limit
   - Expected: Graceful error message

2. **Invalid Import File**
   - Test: Import non-JSON file
   - Expected: Error message, no data corruption

3. **Duplicate IDs**
   - Test: Add same movie twice
   - Expected: Only one entry, no duplicates

4. **Missing TMDB Data**
   - Test: Add item with missing poster_path
   - Expected: Fallback placeholder image

5. **Long Notes**
   - Test: Enter >500 characters
   - Expected: Character limit enforced

### Performance Testing

- **Load 100 items** in watchlist
- Verify page loads in <1 second
- Verify smooth scrolling
- Verify no memory leaks

---

## Future Enhancements

### Version 2.0 (Post-MVP)

1. **Advanced Filtering & Sorting**
   - Sort by: Added date, title, rating
   - Filter by: Genre, year, rating
   - Search within watchlist

2. **Collections/Lists**
   - Multiple watchlists (e.g., "Christmas Movies", "Must Watch")
   - Drag-and-drop reordering
   - List sharing via URL

3. **Integration Enhancements**
   - Mark as watched from video modal
   - Quick add from search results
   - Bulk operations (delete multiple)

4. **Data Visualization**
   - Stats dashboard (total watched, genres breakdown)
   - Viewing history timeline
   - Recommendations based on watchlist

5. **Backend Integration** (if needed)
   - User accounts
   - Cloud sync across devices
   - Social features (share lists, see friends' watchlists)

### Known Limitations

1. **Storage Limit**: localStorage ~5MB (500-1000 items max)
2. **No Sync**: Data local to one browser/device
3. **No Backup**: Data lost if localStorage cleared
4. **No Collaboration**: Can't share with other users
5. **No Offline Images**: Requires internet for TMDB images

---

## Appendix

### Related Files

- `/src/context/themeContext.tsx` - Pattern reference for context
- `/src/pages/Catalog/index.tsx` - Grid layout reference
- `/src/common/MovieCard/index.tsx` - Card component reference
- `/src/utils/helper.ts` - Utility functions reference
- `/src/types.d.ts` - TypeScript interfaces

### References

- [React Context API](https://react.dev/reference/react/createContext)
- [localStorage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [TMDB API Documentation](https://developers.themoviedb.org/3)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Framer Motion](https://www.framer.com/motion/)

---

**End of Specification**
