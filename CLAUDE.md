# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

tMovies is a React 18 + TypeScript movie discovery application with TMDB API integration, featuring real-time search, watchlist functionality, and responsive design using Tailwind CSS.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Build for production (TypeScript check + Vite build)
npm run build

# Preview production build
npm run preview
```

**Build Process**: Runs `tsc && vite build` - TypeScript compilation first, then Vite bundles for production.

## High-Level Architecture

### State Management (Hybrid Approach)

**1. RTK Query** (`src/services/TMDB.ts`) - Remote API State
- Caches TMDB API calls with automatic deduplication
- Endpoints: `getShows` (search/browse/similar), `getShow` (details with videos/credits)
- Exported hooks: `useGetShowsQuery`, `useGetShowQuery`
- Provider: `ApiProvider` wraps app in `main.tsx`

**2. React Context** - Local UI State
- **GlobalContext** (`context/globalContext.tsx`): Video modal state, sidebar visibility, trailer fetching
- **ThemeContext** (`context/themeContext.tsx`): Theme (Dark/Light/System) with localStorage persistence
- **WatchlistContext** (`context/watchlistContext.tsx`): Watchlist management with localStorage

**Provider Nesting Order** (important for context access):
```
BrowserRouter → ApiProvider → ThemeProvider → WatchlistProvider → GlobalContextProvider → LazyMotion → App
```

### Routing Pattern

**Route Structure** (`src/App.tsx`):
```
/ → Home (hero carousel + featured sections)
/:category → Catalog (search/filter grid with pagination)
/:category/:id → Detail (movie/TV details with cast/videos)
/watchlist → Watchlist (saved items with status tracking)
* → NotFound (404)
```

- `category` = `movie` or `tv`
- All pages lazy-loaded: `lazy(() => import("./pages/..."))`
- Wrapped in `<Suspense fallback={<Loader />}>`

### Component Organization

**Common Components** (`src/common/`):
- Centralized exports in `common/index.ts`
- Reusable across pages: `import { MovieCard, Section } from "@/common"`
- Each component in own folder with `index.tsx`

**Page Components** (`src/pages/*/`):
- Sub-components in `components/` subfolder
- Keeps page files focused on layout/logic

**Key Component Patterns**:
1. **Section** (`common/Section/`): Lazy loads API data with `useInView` hook (defers until visible)
2. **MovieCard**: Reused in Home, Catalog, Watchlist with different data sources
3. **VideoModal**: Global modal controlled by `useGlobalContext()`

### API Integration Pattern

**TMDB Service** (`services/TMDB.ts`) - Flexible endpoint design:

```typescript
// Search
useGetShowsQuery({ category: "movie", searchQuery: "inception", page: 1 })

// Browse by type
useGetShowsQuery({ category: "tv", type: "popular", page: 1 })

// Similar items
useGetShowsQuery({ category: "movie", id: 550, showSimilarShows: true })

// Details with extras
useGetShowQuery({ category: "movie", id: 550 })
// Automatically appends: videos,credits
```

**Pagination Pattern** (see `pages/Catalog/index.tsx`):
```typescript
useEffect(() => {
  if (!isLoading && data?.results) {
    setMovies((prev) => page > 1 ? [...prev, ...data.results] : data.results);
  }
}, [data, isLoading, page]);
```

### Styling System

**Tailwind CSS + Custom Utilities**:

1. **Reusable Class Compositions** (`src/styles/index.ts`):
   ```typescript
   export const maxWidth = "max-w-[1140px] mx-auto md:px-8 sm:px-6 xs:px-4 px-3";
   export const mainHeading = "sm:text-4xl xs:text-3xl text-2xl font-bold";
   ```

2. **`cn()` Utility** (`src/utils/helper.ts`):
   ```typescript
   import { cn } from "@/utils/helper";
   className={cn(maxWidth, "mt-4", isActive && "bg-primary")}
   ```
   Merges Tailwind classes intelligently using `clsx` + `tailwind-merge`

3. **Dark Mode**: Class strategy (`dark` class on `<html>` root)
   - Managed by ThemeContext
   - Custom colors: `primary`, `secColor`, `navColor`
   - Custom breakpoint: `xs: 380px`

### localStorage Patterns

**Theme Persistence** (`context/themeContext.tsx`):
```typescript
// Save on change
useEffect(() => { saveTheme(theme); }, [theme]);

// Load on mount
const savedTheme = getTheme(); // from utils/helper.ts
```

**Watchlist Persistence** (`context/watchlistContext.tsx`):
```typescript
// Load on mount
useEffect(() => { setWatchlist(getWatchlist()); }, []);

// Save on change
useEffect(() => { saveWatchlist(watchlist); }, [watchlist]);
```

Key: `tmovies_watchlist`, stores JSON array of `IWatchlistItem[]`

### Animation Strategy

**Framer Motion** with `useMotion` hook:
- Respects `prefers-reduced-motion`
- Disables on mobile (`< md` breakpoint)
- Reusable variants: `fadeDown`, `fadeUp`, `staggerContainer`, `slideIn`, `zoomIn`

Pattern:
```typescript
const { fadeDown, staggerContainer } = useMotion();
<m.div variants={staggerContainer(0.2, 0.4)} initial="hidden" animate="show">
  <m.h2 variants={fadeDown}>Title</m.h2>
</m.div>
```

## Environment Configuration

**Required Variables** (`.env`):
```env
VITE_API_KEY=your_tmdb_api_key
VITE_TMDB_API_BASE_URL=https://api.themoviedb.org/3
```

**Optional Variables**:
```env
VITE_GA_MEASUREMENT_ID=google_analytics_id
VITE_GOOGLE_AD_CLIENT=adsense_client
VITE_GOOGLE_AD_SLOT=adsense_slot
```

**Access in code** (`src/utils/config.ts`):
```typescript
export const API_KEY = import.meta.env.VITE_API_KEY;
export const TMDB_API_BASE_URL = import.meta.env.VITE_TMDB_API_BASE_URL;
```

**Get TMDB API Key**:
1. Create account: https://www.themoviedb.org/
2. Settings → API → Request API Key → Developer
3. Use v3 API key

## Key Patterns & Conventions

### Adding a New Page

```typescript
// 1. Create src/pages/NewPage/index.tsx
const NewPage = () => {
  const { data, isLoading, isError } = useGetShowsQuery({ category: "movie" });
  if (isLoading) return <Loader />;
  if (isError) return <Error error="..." />;
  return <div>...</div>;
};
export default NewPage;

// 2. Lazy load in App.tsx
const NewPage = lazy(() => import("./pages/NewPage"));

// 3. Add route
<Route path="/new-page" element={<NewPage />} />

// 4. Add to navigation in constants/index.ts
export const navLinks: INavLink[] = [
  // ...existing
  { title: "new page", path: "/new-page", icon: IconComponent }
];
```

### Adding a Context Provider

**Pattern** (see `themeContext.tsx` or `watchlistContext.tsx`):

```typescript
// 1. Create context with default values
const MyContext = createContext<IMyContext>({ ... });

// 2. Create provider with state + localStorage
const MyProvider = ({ children }: Props) => {
  const [state, setState] = useState(() => getFromLocalStorage());

  useEffect(() => {
    saveToLocalStorage(state);
  }, [state]);

  return <MyContext.Provider value={{ state, ...methods }}>
    {children}
  </MyContext.Provider>;
};

// 3. Export custom hook
export const useMyContext = () => useContext(MyContext);

// 4. Add to provider chain in main.tsx
<MyProvider>
  <ExistingProviders>
    ...
  </ExistingProviders>
</MyProvider>
```

### Data Fetching with Error Handling

```typescript
const { data, isLoading, isFetching, isError, error } = useGetShowsQuery(params);

// Loading state
if (isLoading || isFetching) return <Loader />;

// Error state
if (isError) {
  const errorMessage = getErrorMessage(error); // from utils/helper.ts
  return <Error error={errorMessage} />;
}

// Success state
const items = data?.results || [];
return <Grid items={items} />;
```

### TypeScript Conventions

**Global Interfaces** (`src/types.d.ts`):
```typescript
export interface IMovie {
  id: string;
  poster_path: string;
  original_title: string;  // Movies
  name: string;             // TV Shows
  overview: string;
  backdrop_path: string;
}
```

**Component Props** (inline):
```typescript
interface ComponentNameProps {
  item: IMovie;
  category: 'movie' | 'tv';
  className?: string;
}

const ComponentName = ({ item, category, className }: ComponentNameProps) => { ... }
```

## Important Files Reference

### Architectural Patterns
- `src/main.tsx` - Provider nesting order
- `src/App.tsx` - Route configuration + lazy loading
- `src/services/TMDB.ts` - RTK Query endpoint design
- `src/context/themeContext.tsx` - Context + localStorage pattern
- `src/context/watchlistContext.tsx` - Complex context with methods
- `src/utils/helper.ts` - Utilities (`cn()`, error handling, localStorage)
- `src/styles/index.ts` - Reusable Tailwind compositions

### Component Examples
- `src/common/Section/index.tsx` - Lazy loading with useInView
- `src/common/Header/index.tsx` - Scroll throttling pattern
- `src/pages/Catalog/index.tsx` - Pagination + state accumulation
- `src/pages/Detail/index.tsx` - Framer Motion animations
- `src/pages/Watchlist/index.tsx` - Filtering + export/import

### Configuration
- `vite.config.ts` - Path alias (`@` → `./src/`)
- `tailwind.config.cjs` - Custom theme + dark mode
- `tsconfig.json` - Strict mode + path mapping

## Common Development Tasks

### Debug RTK Query
```typescript
const queryResult = useGetShowsQuery(params);
console.log({
  data: queryResult.data,
  isLoading: queryResult.isLoading,
  isFetching: queryResult.isFetching,
  error: queryResult.error
});
```

### Test localStorage
```javascript
// Browser console
localStorage.getItem('tmovies_watchlist');
localStorage.getItem('theme');
```

### Responsive Breakpoints
```typescript
// Tailwind classes (mobile-first)
className="text-xs xs:text-sm sm:text-base md:text-lg lg:text-xl"
className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"

// JavaScript (usehooks-ts)
import { useMediaQuery } from 'usehooks-ts';
const isMobile = useMediaQuery('(max-width: 768px)');
```

## Performance Optimizations

1. **Lazy Loading**: Pages, images, API calls (Section component)
2. **RTK Query Caching**: Automatic deduplication and caching
3. **Scroll Throttling**: 150ms delay on scroll events (Header)
4. **Component Memoization**: Section component wrapped in `memo()`
5. **Motion Reduction**: Animations disabled on mobile + prefers-reduced-motion

## Key Dependencies

**Core**: React 18.2, TypeScript 4.9, React Router 6.6, Vite 4.0

**State**: @reduxjs/toolkit 1.9 (RTK Query)

**UI**: Tailwind 3.2, Framer Motion 11.0, React Icons 4.7

**Utilities**: clsx, tailwind-merge, lodash.throttle, usehooks-ts

## Pitfalls to Avoid

1. **RTK Query auto-deduplicates** - Identical requests use cached data
2. **Theme sync is automatic** - Don't manually set localStorage or `dark` class (ThemeContext handles both)
3. **Use path alias `@`** - Import from `@/common`, not `../../common`
4. **Category param is dynamic** - Always check if `'movie'` or `'tv'`
5. **Lazy images need wrapper** - Use `<LazyLoadImage>` from package, not plain `<img>`
6. **Motion respects user preference** - Don't force animations if disabled

## Development Best Practices

### Testing Strategy

**Manual Testing Approach** (no automated tests currently in project):

1. **Test Each Step Incrementally**
   ```bash
   # After adding a new component/feature:
   - Verify in browser (visual check)
   - Test interactions (clicks, hovers, form inputs)
   - Check browser console for errors
   - Test responsive breakpoints (mobile, tablet, desktop)
   - Verify localStorage persistence (refresh page)
   ```

2. **Feature Testing Checklist**
   - [ ] Component renders without errors
   - [ ] TypeScript compiles (`npm run build`)
   - [ ] Loading states display correctly
   - [ ] Error states handled gracefully
   - [ ] Data fetching works (check Network tab)
   - [ ] Responsive on all breakpoints
   - [ ] Dark/Light theme both work
   - [ ] Accessibility (keyboard navigation)

3. **Browser Testing**
   ```javascript
   // Use console for quick verification
   console.log('Component rendered:', { data, isLoading, error });

   // Test localStorage
   localStorage.getItem('tmovies_watchlist');
   localStorage.getItem('theme');

   // Test context
   // (via React DevTools Components tab)
   ```

4. **Integration Testing**
   - Navigate through all routes
   - Test user flows end-to-end
   - Verify state persists across navigation
   - Check for memory leaks (long sessions)
   - Test with slow network (Chrome DevTools → Network → Slow 3G)

### Commit Message Guidelines

**Follow Conventional Commits** for clarity and traceability:

**Format**:
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code restructuring (no behavior change)
- `style`: Formatting, styling (no code change)
- `docs`: Documentation updates
- `perf`: Performance improvements
- `chore`: Build process, dependencies

**Examples**:
```bash
# Feature addition
feat(watchlist): add personal notes field to watchlist cards

- Added textarea for notes with 500 char limit
- Implemented auto-save on blur
- Persists to localStorage

# Bug fix
fix(catalog): prevent duplicate items on pagination

Previously, rapidly clicking "Load More" could duplicate items.
Now debounced to prevent race conditions.

Fixes #42

# Refactor
refactor(theme): extract localStorage logic to helper utils

Moved theme persistence from context to utils/helper.ts
for consistency with watchlist pattern.

# Style
style(moviecard): adjust hover overlay opacity

Changed from 0.9 to 0.95 for better readability.
```

**Good Commit Practices**:
- ✅ One logical change per commit
- ✅ Present tense ("add feature" not "added feature")
- ✅ Imperative mood ("fix bug" not "fixes bug")
- ✅ Reference issues when applicable
- ✅ Explain *why* in the body, not *what* (code shows what)

**Bad Commits to Avoid**:
- ❌ `updated files`
- ❌ `fix`
- ❌ `WIP`
- ❌ `asdfasdf`
- ❌ Committing commented-out code
- ❌ Mixing unrelated changes

### Following Existing Patterns

**Before Adding New Code, Check Existing Implementations**:

1. **New Component?**
   - Reference: `src/common/MovieCard/index.tsx`
   - Check: Export pattern, prop types, styling approach
   - Match: File structure, naming conventions

2. **New Page?**
   - Reference: `src/pages/Catalog/index.tsx`
   - Check: Loading states, error handling, data fetching
   - Match: Lazy loading, route setup, layout patterns

3. **New Context?**
   - Reference: `src/context/watchlistContext.tsx`
   - Check: localStorage integration, useCallback usage
   - Match: Custom hook export, provider pattern

4. **New Utility?**
   - Reference: `src/utils/helper.ts`
   - Check: Error handling, naming conventions
   - Add: JSDoc comments for complex functions

5. **New Style Composition?**
   - Reference: `src/styles/index.ts`
   - Check: Naming pattern (camelCase)
   - Use: Mobile-first responsive classes

**Pattern Consistency Checklist**:
- [ ] Uses path alias `@/` for imports
- [ ] TypeScript interfaces follow `IName` convention
- [ ] Components use functional syntax (no class components)
- [ ] Props destructured in function signature
- [ ] Error states use `getErrorMessage()` utility
- [ ] Styling uses `cn()` for class merging
- [ ] Responsive classes follow mobile-first approach
- [ ] Context hooks exported as `useContextName()`

### Code Quality Standards

**1. TypeScript Usage**
```typescript
// ✅ Good: Explicit types
interface BookmarkButtonProps {
  item: IMovie;
  category: 'movie' | 'tv';
  showLabel?: boolean;
}

const BookmarkButton = ({ item, category, showLabel = false }: BookmarkButtonProps) => {
  // ...
};

// ❌ Bad: Implicit any
const BookmarkButton = ({ item, category, showLabel }) => {
  // TypeScript error!
};
```

**2. Component Structure**
```typescript
// ✅ Good: Organized sections
const MyComponent = ({ prop }: Props) => {
  // 1. Hooks
  const { data } = useGetShowsQuery(params);
  const [state, setState] = useState(initial);

  // 2. Derived values
  const filteredData = useMemo(() => filter(data), [data]);

  // 3. Event handlers
  const handleClick = useCallback(() => {
    setState(newValue);
  }, []);

  // 4. Effects
  useEffect(() => {
    // side effects
  }, [dependency]);

  // 5. Early returns
  if (isLoading) return <Loader />;
  if (isError) return <Error />;

  // 6. Render
  return <div>...</div>;
};

// ❌ Bad: Mixed order, unclear organization
```

**3. Imports Organization**
```typescript
// ✅ Good: Grouped and ordered
// External libraries
import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { MdBookmark } from "react-icons/md";

// Internal: Contexts & Hooks
import { useWatchlist } from "@/context/watchlistContext";
import { useMotion } from "@/hooks/useMotion";

// Internal: Components
import { MovieCard, Loader, Error } from "@/common";

// Internal: Utils & Types
import { cn } from "@/utils/helper";
import { IMovie } from "@/types";
import { maxWidth } from "@/styles";

// ❌ Bad: Random order, no grouping
```

**4. Performance Considerations**
```typescript
// ✅ Good: Memoize expensive computations
const filteredItems = useMemo(() =>
  items.filter(item => item.status === status),
  [items, status]
);

// ✅ Good: Memoize callbacks
const handleAdd = useCallback(() => {
  addToWatchlist(item, category);
}, [item, category]);

// ❌ Bad: Recreated on every render
const filteredItems = items.filter(item => item.status === status);
const handleAdd = () => addToWatchlist(item, category);
```

**5. Error Handling**
```typescript
// ✅ Good: Graceful degradation
const { data, isLoading, isError, error } = useGetShowsQuery(params);

if (isLoading) return <Loader />;
if (isError) {
  const errorMessage = getErrorMessage(error);
  return <Error error={errorMessage} />;
}

const items = data?.results || [];
return <Grid items={items} />;

// ❌ Bad: Assumes data exists
return <Grid items={data.results} />; // Crash if undefined!
```

**6. Accessibility**
```typescript
// ✅ Good: Semantic HTML + ARIA
<button
  onClick={handleClick}
  aria-label="Add to watchlist"
  title="Save this movie"
>
  <MdBookmark />
</button>

// ❌ Bad: div button without accessibility
<div onClick={handleClick}>
  <MdBookmark />
</div>
```

### Code Review Checklist

**Before Committing**:
- [ ] `npm run build` passes (TypeScript compiles)
- [ ] No console errors in browser
- [ ] Tested in Chrome DevTools mobile view
- [ ] Tested dark mode and light mode
- [ ] No hardcoded values (use constants/config)
- [ ] No commented-out code
- [ ] No `console.log` statements (unless intentional)
- [ ] No `any` types (use proper TypeScript)
- [ ] Imports use `@/` path alias
- [ ] Components follow existing patterns
- [ ] localStorage keys use project prefix (`tmovies_`)
- [ ] Event handlers stop propagation where needed

### Incremental Development Workflow

**Recommended Approach**:

```bash
# 1. Create feature branch (if using git)
git checkout -b feat/new-feature

# 2. Implement smallest testable unit
# - Start with types
# - Add utilities
# - Create component
# - Test manually

# 3. Commit incremental progress
git add src/types.d.ts src/utils/helper.ts
git commit -m "feat(feature): add types and utility functions"

# 4. Continue building
# - Add component
# - Test in isolation
# - Commit

git add src/components/NewComponent
git commit -m "feat(feature): add NewComponent with basic functionality"

# 5. Integration
# - Connect to existing code
# - Test end-to-end
# - Commit

git commit -m "feat(feature): integrate NewComponent with existing pages"

# 6. Polish & documentation
# - Add comments
# - Update CLAUDE.md if architectural
# - Final testing

git commit -m "docs(feature): add comments and update documentation"
```

**Benefits**:
- Easy to identify where bugs were introduced
- Can roll back specific changes
- Clear development history
- Easier code review

### Documentation Standards

**When to Update Documentation**:

1. **New architectural patterns** → Update CLAUDE.md
2. **New environment variables** → Update CLAUDE.md + README
3. **Complex algorithms** → Add JSDoc comments
4. **New context/hooks** → Add usage examples in code comments
5. **Breaking changes** → Document migration path

**JSDoc Example**:
```typescript
/**
 * Filters watchlist items by watch status
 *
 * @param status - Status to filter by ('want_to_watch' | 'watching' | 'watched')
 * @returns Array of watchlist items matching the status
 *
 * @example
 * const watching = filterByStatus('watching');
 * console.log(`Currently watching ${watching.length} items`);
 */
export const filterByStatus = (status: WatchStatus): IWatchlistItem[] => {
  return watchlist.filter(item => item.status === status);
};
```

### Debugging Best Practices

**Use Browser DevTools Effectively**:

```javascript
// 1. React DevTools (Components tab)
// - Inspect component props/state
// - View context values
// - Profile re-renders

// 2. Network tab
// - Check API calls to TMDB
// - Verify request/response
// - Check caching (304 responses)

// 3. Application tab
// - Inspect localStorage
// - Check stored values
// - Clear storage for testing

// 4. Console
// - Use console.table() for arrays
console.table(watchlist);

// - Use console.group() for organization
console.group('Watchlist State');
console.log('Items:', watchlist);
console.log('Count:', watchlist.length);
console.groupEnd();

// - Use debugger statement
if (condition) {
  debugger; // Pauses execution
}
```

**RTK Query Debugging**:
```typescript
// Enable dev tools
import { setupListeners } from '@reduxjs/toolkit/query';

// Add to main.tsx (already configured)
// Check Redux DevTools extension for query cache
```

## Deployment

**Platform**: Vercel (configured in `vercel.json`)

**Build Output**: `dist/` directory

**Environment Variables**: Set in Vercel dashboard (not committed in `.env`)

**Build Command**: `npm run build`

**Pre-Deployment Checklist**:
- [ ] All features tested manually
- [ ] `npm run build` succeeds
- [ ] No TypeScript errors
- [ ] Environment variables configured in Vercel
- [ ] Test production build locally (`npm run preview`)
- [ ] Verify API calls work with production URL
- [ ] Check lighthouse scores (performance, accessibility)

---

**Author**: Sudeep Mahato
**Tutorial**: Tuat Tran Anh's React Movies App
