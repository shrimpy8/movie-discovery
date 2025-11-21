# Watchlist Feature - Component Specifications

**Project:** tMovies Watchlist
**Purpose:** Detailed component-level specifications and API references

---

## Table of Contents

1. [WatchlistContext](#watchlistcontext)
2. [BookmarkButton](#bookmarkbutton)
3. [WatchlistPage](#watchlistpage)
4. [WatchlistCard](#watchlistcard)
5. [WatchlistBadge](#watchlistbadge)
6. [StatusFilter](#statusfilter)
7. [ExportImport](#exportimport)
8. [EmptyState](#emptystate)

---

## WatchlistContext

**File:** `src/context/watchlistContext.tsx`
**Type:** React Context Provider
**Purpose:** Global state management for watchlist data

### Context API

#### State
```typescript
interface IWatchlistContext {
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

### Methods Reference

#### `addToWatchlist(item: IMovie, category: 'movie' | 'tv'): void`
Adds a movie or TV show to the watchlist.

**Parameters:**
- `item` - Movie or TV show object from TMDB API
- `category` - Either `'movie'` or `'tv'`

**Behavior:**
- Prevents duplicate entries (checks by ID)
- Sets default status to `'want_to_watch'`
- Adds timestamp (`addedAt`)
- Initializes empty notes
- Saves to localStorage automatically
- Adds to beginning of list (newest first)

**Example:**
```typescript
const { addToWatchlist } = useWatchlist();

addToWatchlist({
  id: '550',
  poster_path: '/poster.jpg',
  original_title: 'Fight Club',
  overview: 'An insomniac...',
  backdrop_path: '/backdrop.jpg',
  vote_average: 8.4
}, 'movie');
```

---

#### `removeFromWatchlist(id: string): void`
Removes an item from the watchlist by ID.

**Parameters:**
- `id` - Unique identifier of the movie/TV show

**Behavior:**
- Removes item from state
- Updates localStorage
- No confirmation (component should handle)

**Example:**
```typescript
const { removeFromWatchlist } = useWatchlist();

removeFromWatchlist('550');
```

---

#### `isInWatchlist(id: string): boolean`
Checks if an item is in the watchlist.

**Parameters:**
- `id` - Unique identifier to check

**Returns:** `true` if item exists, `false` otherwise

**Example:**
```typescript
const { isInWatchlist } = useWatchlist();

const isSaved = isInWatchlist('550'); // true or false
```

---

#### `updateStatus(id: string, status: WatchStatus): void`
Updates the watch status of an item.

**Parameters:**
- `id` - Item identifier
- `status` - One of: `'want_to_watch'`, `'watching'`, `'watched'`

**Behavior:**
- Finds item by ID
- Updates status field
- Saves to localStorage

**Example:**
```typescript
const { updateStatus } = useWatchlist();

updateStatus('550', 'watching');
```

---

#### `updateNotes(id: string, notes: string): void`
Updates personal notes for an item.

**Parameters:**
- `id` - Item identifier
- `notes` - Note text (max 500 characters)

**Behavior:**
- Finds item by ID
- Updates notes field
- Saves to localStorage

**Example:**
```typescript
const { updateNotes } = useWatchlist();

updateNotes('550', 'Recommended by John. Watch this weekend!');
```

---

#### `clearWatchlist(): void`
Clears entire watchlist.

**Behavior:**
- Shows confirmation dialog
- Clears all items if confirmed
- Updates localStorage

**Example:**
```typescript
const { clearWatchlist } = useWatchlist();

clearWatchlist(); // Shows confirmation
```

---

#### `getWatchlistCount(): number`
Returns the total number of items in watchlist.

**Returns:** Number of items

**Example:**
```typescript
const { getWatchlistCount } = useWatchlist();

const count = getWatchlistCount(); // e.g., 12
```

---

#### `filterByStatus(status: WatchStatus): IWatchlistItem[]`
Filters watchlist by watch status.

**Parameters:**
- `status` - Status to filter by

**Returns:** Array of items with matching status

**Example:**
```typescript
const { filterByStatus } = useWatchlist();

const watching = filterByStatus('watching');
console.log(`Currently watching ${watching.length} items`);
```

---

#### `exportWatchlist(): void`
Exports watchlist as JSON file.

**Behavior:**
- Creates JSON blob from watchlist data
- Triggers browser download
- Filename: `tmovies-watchlist-{timestamp}.json`

**Example:**
```typescript
const { exportWatchlist } = useWatchlist();

exportWatchlist(); // Downloads file
```

---

#### `importWatchlist(file: File): Promise<void>`
Imports watchlist from JSON file.

**Parameters:**
- `file` - JSON file to import

**Behavior:**
- Validates JSON structure
- Shows merge/replace dialog
- Updates watchlist accordingly
- Shows success/error alerts

**Throws:** Error if invalid JSON or structure

**Example:**
```typescript
const { importWatchlist } = useWatchlist();

const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    await importWatchlist(file);
  }
};
```

---

### Usage in Components

**Setup:**
```typescript
import { useWatchlist } from "@/context/watchlistContext";

const MyComponent = () => {
  const {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist
  } = useWatchlist();

  // Use the methods...
};
```

---

## BookmarkButton

**File:** `src/common/BookmarkButton/index.tsx`
**Type:** React Component
**Purpose:** Toggle button to add/remove items from watchlist

### Props Interface

```typescript
interface BookmarkButtonProps {
  item: IMovie;           // Movie/TV show data
  category: 'movie' | 'tv'; // Type of content
  className?: string;     // Additional CSS classes
  showLabel?: boolean;    // Show text label (default: false)
}
```

### Props Reference

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `item` | `IMovie` | ✅ | - | Movie or TV show object from TMDB |
| `category` | `'movie' \| 'tv'` | ✅ | - | Content type |
| `className` | `string` | ❌ | `''` | Additional Tailwind classes |
| `showLabel` | `boolean` | ❌ | `false` | Show "Save"/"Saved" text label |

### States

**Not in Watchlist:**
- Icon: Outline bookmark (`MdBookmarkBorder`)
- Background: Gray (`bg-gray-800/80`)
- Label: "Save" (if `showLabel=true`)
- Tooltip: "Add to watchlist"

**In Watchlist:**
- Icon: Filled bookmark (`MdBookmark`)
- Background: Primary color (`bg-primary`)
- Label: "Saved" (if `showLabel=true`)
- Tooltip: "Remove from watchlist"

### Behavior

**On Click (Not Saved):**
1. Calls `addToWatchlist(item, category)`
2. Icon changes to filled
3. Background changes to primary color
4. No page navigation

**On Click (Already Saved):**
1. Shows confirmation dialog: "Remove from watchlist?"
2. If confirmed: calls `removeFromWatchlist(item.id)`
3. Icon changes to outline
4. Background changes to gray

### Accessibility

- `aria-label`: Describes current state
- `title`: Tooltip for hover
- Keyboard accessible (Tab + Enter)
- Click events stop propagation (won't trigger parent clicks)

### Usage Examples

**Minimal (icon only):**
```typescript
<BookmarkButton
  item={movie}
  category="movie"
/>
```

**With label:**
```typescript
<BookmarkButton
  item={tvShow}
  category="tv"
  showLabel={true}
/>
```

**Custom styling:**
```typescript
<BookmarkButton
  item={movie}
  category="movie"
  className="absolute top-2 right-2 z-10"
/>
```

**On MovieCard:**
```typescript
<div className="relative">
  <Image src={posterUrl} alt={title} />
  <BookmarkButton
    item={movie}
    category="movie"
    className="absolute top-2 right-2"
  />
</div>
```

**On Detail Page:**
```typescript
<div className="flex gap-3">
  <button>Play Trailer</button>
  <BookmarkButton
    item={movie}
    category={category as 'movie' | 'tv'}
    showLabel={true}
  />
</div>
```

---

## WatchlistPage

**File:** `src/pages/Watchlist/index.tsx`
**Type:** React Page Component
**Purpose:** Main watchlist page with filtering and management

### Features

- Grid display of all watchlist items
- Status filtering (All, Want to Watch, Watching, Watched)
- Export/Import functionality
- Item count display
- Empty state when no items
- Responsive grid layout

### State

```typescript
const [statusFilter, setStatusFilter] = useState<WatchStatus | 'all'>('all');
```

### Computed Values

```typescript
const counts = {
  all: watchlist.length,
  want_to_watch: watchlist.filter(i => i.status === 'want_to_watch').length,
  watching: watchlist.filter(i => i.status === 'watching').length,
  watched: watchlist.filter(i => i.status === 'watched').length,
};

const filteredItems = statusFilter === 'all'
  ? watchlist
  : watchlist.filter(item => item.status === statusFilter);
```

### Layout Structure

```
┌─────────────────────────────────────────────────┐
│ Header: "My Watchlist" | Export/Import buttons  │
├─────────────────────────────────────────────────┤
│ StatusFilter component                          │
├─────────────────────────────────────────────────┤
│ Grid of WatchlistCard components                │
│ (or EmptyState if no items)                     │
└─────────────────────────────────────────────────┘
```

### Responsive Grid

| Breakpoint | Columns |
|------------|---------|
| Mobile (< 640px) | 2 |
| Small (640px+) | 3 |
| Medium (768px+) | 4 |
| Large (1024px+) | 5 |

---

## WatchlistCard

**File:** `src/pages/Watchlist/components/WatchlistCard.tsx`
**Type:** React Component
**Purpose:** Display individual watchlist item with actions

### Props

```typescript
interface WatchlistCardProps {
  item: IWatchlistItem;
}
```

### Features

- Poster image display
- Title and metadata (category, rating)
- Status badge and dropdown
- Notes field (add/edit)
- Remove button (on hover)
- Click to navigate to detail page

### Layout Structure

```
┌─────────────────────┐
│   [Poster Image]    │ ← Hover: Remove button appears
│   [Status Badge]    │
├─────────────────────┤
│ Title               │
│ Category • Rating   │
│ Added: Date         │
├─────────────────────┤
│ Status: [Dropdown]  │
│ [Notes Field]       │
└─────────────────────┘
```

### Status Badge Colors

```typescript
const statusBadges = {
  want_to_watch: { label: 'Want to Watch', color: 'bg-blue-600' },
  watching: { label: 'Watching', color: 'bg-green-600' },
  watched: { label: 'Watched', color: 'bg-gray-600' },
};
```

### Notes Field States

**Empty State:**
- Shows: "+ Add notes"
- Style: Dashed border, gray text
- Click: Opens edit mode

**Has Notes:**
- Shows: First 2 lines of notes (line-clamp-2)
- Click: Opens edit mode

**Edit Mode:**
- Textarea: Max 500 characters, 3 rows
- Buttons: Save (primary) | Cancel (gray)
- Click outside: Does not close (must click Save/Cancel)

### Actions

**Remove:**
- Appears on hover (top-right corner)
- Red background (`bg-red-600`)
- Shows confirmation before removal
- Event propagation stopped (doesn't navigate)

**Status Change:**
- Dropdown immediately updates on change
- Saves automatically to context + localStorage
- Event propagation stopped

**Notes Save:**
- Saves to context + localStorage
- Exits edit mode
- Updates display

### Accessibility

- Link wraps entire card for keyboard navigation
- Remove button has `aria-label`
- Status dropdown keyboard accessible
- Notes textarea supports Tab navigation

---

## WatchlistBadge

**File:** `src/common/WatchlistBadge/index.tsx`
**Type:** React Component
**Purpose:** Show watchlist count indicator

### Props

None (reads from context)

### Behavior

- Reads count from `useWatchlist().getWatchlistCount()`
- Hides if count === 0
- Shows "99+" for counts > 99

### Styling

```typescript
className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
```

### Usage

```typescript
// In Sidebar navigation item
<div className="relative">
  <MdBookmarkBorder />
  <span>Watchlist</span>
  <WatchlistBadge />
</div>
```

### Examples

| Count | Display |
|-------|---------|
| 0 | (hidden) |
| 5 | `5` |
| 99 | `99` |
| 150 | `99+` |

---

## StatusFilter

**File:** `src/pages/Watchlist/components/StatusFilter.tsx`
**Type:** React Component
**Purpose:** Filter watchlist by watch status

### Props

```typescript
interface StatusFilterProps {
  currentFilter: WatchStatus | 'all';
  onFilterChange: (filter: WatchStatus | 'all') => void;
  counts: {
    all: number;
    want_to_watch: number;
    watching: number;
    watched: number;
  };
}
```

### Filter Options

| Filter | Label | Shows |
|--------|-------|-------|
| `'all'` | All | All items |
| `'want_to_watch'` | Want to Watch | Items with status 'want_to_watch' |
| `'watching'` | Watching | Items with status 'watching' |
| `'watched'` | Watched | Items with status 'watched' |

### Visual States

**Active Filter:**
- Background: Primary color (`bg-primary`)
- Text: White (`text-white`)

**Inactive Filter:**
- Background: Gray (`bg-gray-800`)
- Text: Gray (`text-gray-300`)
- Hover: Darker gray (`hover:bg-gray-700`)

### Layout

Horizontal row of buttons with counts:
```
[All (12)] [Want to Watch (8)] [Watching (3)] [Watched (1)]
```

Responsive: Wraps on small screens

### Usage

```typescript
const [filter, setFilter] = useState<WatchStatus | 'all'>('all');

<StatusFilter
  currentFilter={filter}
  onFilterChange={setFilter}
  counts={{
    all: 12,
    want_to_watch: 8,
    watching: 3,
    watched: 1
  }}
/>
```

---

## ExportImport

**File:** `src/pages/Watchlist/components/ExportImport.tsx`
**Type:** React Component
**Purpose:** Export/Import watchlist data

### Props

None (uses context directly)

### Features

**Export:**
- Button with download icon
- Calls `exportWatchlist()` from context
- Downloads JSON file immediately
- Filename: `tmovies-watchlist-{timestamp}.json`

**Import:**
- Button with upload icon
- Hidden file input (JSON only)
- Validates file before import
- Shows merge/replace dialog
- Shows success/error alerts

### File Input

```typescript
<input
  ref={fileInputRef}
  type="file"
  accept=".json"
  onChange={handleImport}
  className="hidden"
/>
```

### Layout

```
[📥 Export] [📤 Import]
```

Horizontal buttons with icons and labels

### Error Handling

**Invalid JSON:**
```
Alert: "Import failed: Failed to parse JSON file"
```

**Invalid Structure:**
```
Alert: "Import failed: Invalid watchlist data structure"
```

**Success:**
```
Alert: "Successfully imported {count} items!"
```

### Usage

```typescript
<ExportImport />
```

Simple component with no props, handles all logic internally.

---

## EmptyState

**File:** `src/pages/Watchlist/components/EmptyState.tsx`
**Type:** React Component
**Purpose:** Display when watchlist is empty

### Props

None

### Layout

```
┌─────────────────────────────────┐
│                                 │
│         🎬 (Large Icon)         │
│                                 │
│    Your Watchlist is Empty      │
│                                 │
│  Start building your personal   │
│  collection by adding movies    │
│  and TV shows you want to watch │
│                                 │
│  [Browse Movies] [Browse TV]    │
│                                 │
└─────────────────────────────────┘
```

### Styling

- Centered vertically and horizontally
- Large bookmark icon (8xl)
- Heading uses `mainHeading` style
- Paragraph uses `paragraph` style
- Two call-to-action buttons

### Buttons

**Browse Movies:**
- Link: `/movie`
- Style: Primary button (`bg-primary`)

**Browse TV Shows:**
- Link: `/tv`
- Style: Secondary button (`bg-gray-800`)

### Usage

```typescript
const Watchlist = () => {
  const { watchlist } = useWatchlist();

  if (watchlist.length === 0) {
    return <EmptyState />;
  }

  // ... show watchlist
};
```

---

## Component Dependency Graph

```
App.tsx
  └─ WatchlistProvider (context/watchlistContext.tsx)
      ├─ BookmarkButton (common/BookmarkButton/index.tsx)
      │   └─ Used in: MovieCard, Detail page
      │
      ├─ WatchlistBadge (common/WatchlistBadge/index.tsx)
      │   └─ Used in: SideBar navigation
      │
      └─ WatchlistPage (pages/Watchlist/index.tsx)
          ├─ ExportImport
          ├─ StatusFilter
          ├─ WatchlistCard
          │   ├─ Status dropdown
          │   └─ Notes field
          └─ EmptyState
```

---

## Common Patterns

### Reading Watchlist Data

```typescript
const { watchlist, getWatchlistCount } = useWatchlist();
const count = getWatchlistCount();
```

### Adding to Watchlist

```typescript
const { addToWatchlist } = useWatchlist();

const handleAdd = () => {
  addToWatchlist(movie, 'movie');
};
```

### Checking if Item is Saved

```typescript
const { isInWatchlist } = useWatchlist();
const isSaved = isInWatchlist(movie.id);

return (
  <button>
    {isSaved ? 'Saved' : 'Save'}
  </button>
);
```

### Removing with Confirmation

```typescript
const { removeFromWatchlist } = useWatchlist();

const handleRemove = () => {
  if (window.confirm('Remove from watchlist?')) {
    removeFromWatchlist(id);
  }
};
```

### Filtering by Status

```typescript
const { filterByStatus } = useWatchlist();
const watchingItems = filterByStatus('watching');
```

---

## Styling Reference

### Color Scheme

```typescript
// Status badges
const statusColors = {
  want_to_watch: 'bg-blue-600',
  watching: 'bg-green-600',
  watched: 'bg-gray-600',
};

// Buttons
const buttonColors = {
  primary: 'bg-primary hover:bg-primary/90',
  secondary: 'bg-gray-800 hover:bg-gray-700',
  danger: 'bg-red-600 hover:bg-red-700',
};
```

### Common Classes

```typescript
// From src/styles/index.ts
import { mainHeading, paragraph, maxWidth } from "@/styles";

// Usage
className={cn(mainHeading, "mb-4")}
className={cn(paragraph, "text-gray-400")}
className={maxWidth}
```

---

## Performance Considerations

### Memoization

**WatchlistPage:**
```typescript
const counts = useMemo(() => ({
  all: watchlist.length,
  want_to_watch: watchlist.filter(i => i.status === 'want_to_watch').length,
  // ...
}), [watchlist]);

const filteredItems = useMemo(() => {
  if (statusFilter === 'all') return watchlist;
  return watchlist.filter(item => item.status === statusFilter);
}, [watchlist, statusFilter]);
```

### Callbacks

**WatchlistContext:**
```typescript
const addToWatchlist = useCallback((item, category) => {
  // ...
}, []);

const isInWatchlist = useCallback((id) => {
  // ...
}, [watchlist]);
```

### Why?

- Prevents unnecessary re-renders
- Maintains referential equality
- Improves performance with large lists

---

## Testing Utilities

### Mock Data

```typescript
const mockWatchlistItem: IWatchlistItem = {
  id: '550',
  poster_path: '/test.jpg',
  original_title: 'Test Movie',
  overview: 'A test movie',
  backdrop_path: '/test-backdrop.jpg',
  category: 'movie',
  addedAt: '2025-11-19T12:00:00.000Z',
  status: 'want_to_watch',
  notes: '',
  vote_average: 8.5,
  release_date: '2025-01-01'
};
```

### Testing Context

```typescript
import { useWatchlist } from "@/context/watchlistContext";

// In component
const { watchlist, addToWatchlist } = useWatchlist();

// In console
console.log(useWatchlist());
```

---

## Troubleshooting

### Common Issues

**Issue:** BookmarkButton not showing
- Check: Is WatchlistProvider in component tree?
- Check: Is item prop valid?
- Check: Console for errors

**Issue:** Data not persisting
- Check: localStorage enabled in browser
- Check: Not in private/incognito mode
- Check: localStorage quota not exceeded

**Issue:** Duplicate items in watchlist
- Check: `addToWatchlist` prevents duplicates
- Verify: `isInWatchlist` check before adding

**Issue:** Status/Notes not updating
- Check: Calling `updateStatus` / `updateNotes`
- Check: Passing correct ID
- Verify: localStorage updates in DevTools

---

**End of Component Specifications**
