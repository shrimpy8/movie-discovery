# Watchlist Feature - Testing Checklist

**Project:** tMovies Watchlist
**Purpose:** Comprehensive manual testing guide for all phases

---

## How to Use This Checklist

1. Complete each phase in order
2. Check off items as you test them
3. If a test fails, fix the issue before proceeding
4. Document any bugs or unexpected behavior
5. Retest after fixes

**Legend:**
- ✅ Pass
- ❌ Fail
- ⚠️ Partial / Needs Review
- ⏭️ Skipped (document reason)

---

## Phase 1: Foundation Testing

**Goal:** Verify context, localStorage, and data persistence

### 1.1 Context Setup

- [ ] **App loads without errors**
  - Open http://localhost:5173
  - Check browser console for errors
  - Verify no React errors

- [ ] **WatchlistContext is accessible**
  - Open DevTools Console
  - Type: `useWatchlist`
  - Should see function definition

### 1.2 localStorage Utilities

Open browser console and run:

```javascript
// Import helper (if needed)
import { saveWatchlist, getWatchlist } from './src/utils/helper';

// Test 1: Save data
localStorage.setItem('tmovies_watchlist', JSON.stringify([{
  id: '550',
  category: 'movie',
  addedAt: new Date().toISOString(),
  status: 'want_to_watch',
  notes: ''
}]));

// Test 2: Read data
const data = localStorage.getItem('tmovies_watchlist');
console.log(JSON.parse(data));
```

- [ ] **Data saves to localStorage**
  - DevTools → Application → localStorage
  - Key `tmovies_watchlist` exists
  - Value is valid JSON array

- [ ] **Data loads from localStorage**
  - Refresh browser
  - Check localStorage still contains data
  - No console errors

### 1.3 Context Methods (Console Testing)

Access context in console (via React DevTools or custom hook):

```javascript
// Add test item
const testMovie = {
  id: '550',
  poster_path: '/test.jpg',
  original_title: 'Fight Club',
  overview: 'Test movie',
  backdrop_path: '/test-bg.jpg'
};

// Test addToWatchlist
// (Call via React component or DevTools)
```

- [ ] **addToWatchlist() works**
  - Adds item to watchlist
  - localStorage updates
  - No duplicates allowed

- [ ] **isInWatchlist() works**
  - Returns true for added items
  - Returns false for non-added items

- [ ] **removeFromWatchlist() works**
  - Removes item from watchlist
  - localStorage updates

- [ ] **Data persists across refresh**
  - Add 3 items
  - Refresh browser (F5)
  - Items still in watchlist

### Phase 1 Pass Criteria

- [ ] All tests above pass
- [ ] No console errors
- [ ] localStorage working
- [ ] Data persists across refresh

**Notes:**
```
_____________________________________
_____________________________________
_____________________________________
```

---

## Phase 2: Add/Remove UI Testing

**Goal:** Verify bookmark buttons work on all pages

### 2.1 BookmarkButton Component

#### Test on Home Page

- [ ] **Button appears on movie cards**
  - Navigate to home page
  - See bookmark icon on each card
  - Icon is outline (not filled)

- [ ] **Button has proper styling**
  - Gray background when not saved
  - Tooltip shows on hover
  - Icon clearly visible

#### Test Add Functionality

- [ ] **Click to add works**
  - Click bookmark on 3 different movies
  - Icon changes to filled bookmark
  - Background changes to primary color
  - No page reload

- [ ] **localStorage updates**
  - DevTools → Application → localStorage
  - Check `tmovies_watchlist` key
  - Verify 3 items in JSON array

- [ ] **State persists**
  - Refresh browser
  - Navigate back to home
  - Bookmarks still filled

#### Test Remove Functionality

- [ ] **Click to remove shows confirmation**
  - Click filled bookmark
  - Confirmation dialog appears
  - Message: "Remove from watchlist?"

- [ ] **Cancel keeps item**
  - Click Cancel in confirmation
  - Bookmark stays filled
  - Item stays in localStorage

- [ ] **OK removes item**
  - Click bookmark again
  - Click OK in confirmation
  - Icon changes to outline
  - localStorage updates

### 2.2 Test on Different Pages

#### Movie Catalog Page

- [ ] Navigate to `/movie`
- [ ] Bookmark buttons appear on all cards
- [ ] Add 2 movies
- [ ] Remove 1 movie
- [ ] All functionality works

#### TV Catalog Page

- [ ] Navigate to `/tv`
- [ ] Bookmark buttons appear on all cards
- [ ] Add 2 TV shows
- [ ] Remove 1 TV show
- [ ] All functionality works

#### Detail Page

- [ ] Navigate to any movie detail page
- [ ] Bookmark button visible (with label)
- [ ] Click to add → icon changes
- [ ] Refresh page → button stays filled
- [ ] Click to remove → confirmation shows
- [ ] Remove works correctly

### 2.3 Edge Cases

- [ ] **Prevent duplicates**
  - Add movie from card
  - Navigate to detail page
  - Button shows as already added
  - Clicking doesn't duplicate

- [ ] **Different categories**
  - Add movie (category: 'movie')
  - Add TV show (category: 'tv')
  - Both save correctly with right category

- [ ] **Rapid clicking**
  - Click bookmark button rapidly 5 times
  - Only toggles once (no race condition)
  - No duplicate entries

### 2.4 Visual Feedback

- [ ] **Icon states clear**
  - Outline = Not saved
  - Filled = Saved
  - Easy to distinguish

- [ ] **Hover states work**
  - Background changes on hover
  - Cursor changes to pointer
  - Tooltip visible

- [ ] **Transitions smooth**
  - Icon change animates smoothly
  - No jarring visual jumps

### Phase 2 Pass Criteria

- [ ] Bookmark button works on all pages
- [ ] Add/remove functionality reliable
- [ ] Confirmation before removal
- [ ] Visual feedback immediate
- [ ] No duplicate entries
- [ ] Data persists correctly

**Bugs Found:**
```
_____________________________________
_____________________________________
_____________________________________
```

---

## Phase 3: Watchlist Page Testing

**Goal:** Verify dedicated watchlist page functionality

### 3.1 Navigation

- [ ] **Watchlist link in sidebar**
  - Open sidebar
  - "Watchlist" option visible
  - Bookmark icon next to text

- [ ] **Click navigates correctly**
  - Click "Watchlist" link
  - URL changes to `/watchlist`
  - Page loads without errors

- [ ] **Direct URL works**
  - Type `/watchlist` in address bar
  - Page loads correctly

### 3.2 Empty State

- [ ] **Empty state shows when no items**
  - Clear localStorage
  - Navigate to `/watchlist`
  - EmptyState component displays

- [ ] **Empty state content correct**
  - Large bookmark icon visible
  - Heading: "Your Watchlist is Empty"
  - Descriptive text present
  - Two buttons: "Browse Movies" & "Browse TV Shows"

- [ ] **Empty state buttons work**
  - Click "Browse Movies" → Navigate to `/movie`
  - Go back, click "Browse TV Shows" → Navigate to `/tv`

### 3.3 Watchlist Display

- [ ] **Add 10 items to watchlist**
  - Use bookmark buttons across site
  - Add mix of movies and TV shows

- [ ] **Navigate to /watchlist**
  - All 10 items display
  - Grid layout renders correctly

- [ ] **Item cards show correct data**
  - Poster image loads
  - Title displays correctly
  - Category shows (Movie / TV Series)
  - Rating shows (if available)
  - "Added" date displays

### 3.4 Item Count

- [ ] **Count displays correctly**
  - Header shows: "12 items saved" (or actual count)
  - Grammar correct: "1 item" vs "2 items"

- [ ] **Count updates dynamically**
  - Remove 1 item
  - Count decreases immediately
  - No page refresh needed

### 3.5 Grid Layout & Responsiveness

#### Desktop (1024px+)

- [ ] **4-5 columns display**
  - Resize browser to 1200px width
  - Grid shows 4-5 items per row
  - Spacing looks good

#### Tablet (768px)

- [ ] **3-4 columns display**
  - Resize browser to 800px width
  - Grid shows 3-4 items per row
  - No horizontal scroll

#### Mobile (640px)

- [ ] **2-3 columns display**
  - Resize browser to 640px width
  - Grid shows 2-3 items per row
  - Cards readable

#### Small Mobile (380px)

- [ ] **2 columns display**
  - Resize browser to 400px width
  - Grid shows 2 items per row
  - Images not too small
  - Text readable

### 3.6 WatchlistCard Interactions

- [ ] **Hover shows remove button**
  - Hover over card
  - Red remove button appears (top-right)
  - Button has X icon

- [ ] **Click card navigates to detail**
  - Click anywhere on card (not buttons)
  - Navigate to detail page
  - Correct movie/TV show loads

- [ ] **Remove button works**
  - Click remove button
  - Confirmation dialog appears
  - Click OK → card disappears
  - Click Cancel → card remains

### 3.7 WatchlistBadge

- [ ] **Badge appears when items exist**
  - Add 5 items to watchlist
  - Badge shows "5" on sidebar link
  - Badge visible in navigation

- [ ] **Badge updates in real-time**
  - Add item → badge increases
  - Remove item → badge decreases
  - No refresh needed

- [ ] **Badge hides when count is 0**
  - Remove all items
  - Badge disappears
  - Sidebar link still visible

- [ ] **Badge shows 99+ for large counts**
  - Add 100+ items (or manually set in localStorage)
  - Badge displays "99+"

### 3.8 Edge Cases

- [ ] **1 item in watchlist**
  - Text shows "1 item saved" (singular)

- [ ] **100 items in watchlist**
  - Page loads in < 2 seconds
  - Scrolling smooth
  - No performance issues

- [ ] **Items with missing data**
  - Item without poster → shows placeholder
  - Item without rating → rating section hidden
  - No crashes

### Phase 3 Pass Criteria

- [ ] /watchlist route accessible
- [ ] Navigation works from sidebar
- [ ] Empty state displays correctly
- [ ] All watchlist items display
- [ ] Grid responsive on all screen sizes
- [ ] Remove functionality works
- [ ] Badge shows and updates correctly
- [ ] Performance acceptable (100 items)

**Issues Found:**
```
_____________________________________
_____________________________________
_____________________________________
```

---

## Phase 4: Advanced Features Testing

**Goal:** Verify status tracking, notes, export/import

### 4.1 Status Tracking

#### Status Dropdown

- [ ] **Dropdown appears on cards**
  - Watchlist page shows status dropdown
  - Default value: "Want to Watch"
  - 3 options visible when opened

- [ ] **Change status works**
  - Select "Watching" on item
  - Dropdown updates immediately
  - No page reload

- [ ] **Status persists**
  - Refresh browser
  - Status still "Watching"
  - localStorage contains updated status

- [ ] **Test all statuses**
  - Set item 1: "Want to Watch"
  - Set item 2: "Watching"
  - Set item 3: "Watched"
  - All save correctly

#### Status Badge

- [ ] **Badge shows on cards**
  - Blue badge: "Want to Watch"
  - Green badge: "Watching"
  - Gray badge: "Watched"

- [ ] **Badge updates with status**
  - Change status
  - Badge color/text updates immediately

### 4.2 Status Filtering

- [ ] **Filter buttons appear**
  - 4 buttons: All, Want to Watch, Watching, Watched
  - Each shows count in parentheses

- [ ] **Filter counts accurate**
  - Counts match actual items
  - Total = sum of individual statuses

- [ ] **Click filter works**
  - Click "Watching"
  - Only "Watching" items display
  - Other items hidden (not removed)

- [ ] **"All" filter shows everything**
  - Click "All"
  - All items display again

- [ ] **Active filter highlighted**
  - Active filter: primary color
  - Inactive filters: gray

- [ ] **Empty filter shows message**
  - Filter by status with 0 items
  - Message: "No items with status: {status}"

### 4.3 Personal Notes

#### Add Notes

- [ ] **Notes field appears**
  - "+ Add notes" button on cards
  - Dashed border styling

- [ ] **Click opens editor**
  - Click "+ Add notes"
  - Textarea appears
  - Save and Cancel buttons show

- [ ] **Type notes**
  - Enter text: "Watch this weekend!"
  - Character count works
  - Max 500 characters enforced

- [ ] **Save notes works**
  - Click Save
  - Textarea closes
  - Notes display in collapsed view

- [ ] **Cancel discards changes**
  - Click "+ Add notes"
  - Type some text
  - Click Cancel
  - Notes not saved

#### Edit Notes

- [ ] **Click notes opens editor**
  - Click existing notes
  - Textarea opens with current text
  - Can edit text

- [ ] **Save updates notes**
  - Change text
  - Click Save
  - Updated text displays

- [ ] **Notes persist**
  - Refresh browser
  - Notes still display
  - localStorage contains notes

#### Notes Display

- [ ] **Long notes truncated**
  - Add 300 character note
  - Only 2 lines show (line-clamp-2)
  - Click to edit shows full text

- [ ] **Empty notes show prompt**
  - Item without notes
  - Shows: "+ Add notes"

### 4.4 Export Functionality

- [ ] **Export button visible**
  - Watchlist page header
  - Button with download icon
  - Label: "Export"

- [ ] **Click exports file**
  - Click Export button
  - File downloads immediately
  - No errors

- [ ] **File format correct**
  - Filename: `tmovies-watchlist-{timestamp}.json`
  - File type: JSON
  - Contains timestamp in name

- [ ] **File content valid**
  - Open downloaded file
  - Valid JSON structure
  - Array of items

- [ ] **All data exported**
  - Check file contains:
    - id, title, poster_path
    - category
    - status
    - notes
    - addedAt timestamp

- [ ] **Export with 0 items**
  - Clear watchlist
  - Click Export
  - Downloads empty array `[]`

### 4.5 Import Functionality

- [ ] **Import button visible**
  - Button with upload icon
  - Label: "Import"

- [ ] **Click opens file picker**
  - Click Import
  - File picker dialog opens
  - Accepts only .json files

#### Import - Replace Mode

- [ ] **Import replaces data**
  - Add 3 items to watchlist
  - Export to backup file
  - Add 3 different items (total 6)
  - Import backup file
  - Choose "Replace" (click Cancel in confirm)
  - Only original 3 items remain

#### Import - Merge Mode

- [ ] **Import merges data**
  - Clear watchlist
  - Add 3 items (A, B, C)
  - Export as file-1
  - Clear watchlist
  - Add 3 different items (D, E, F)
  - Export as file-2
  - Import file-1
  - Choose "Merge" (click OK in confirm)
  - All 6 items present (A-F)

#### Import - Validation

- [ ] **Invalid JSON rejected**
  - Create text file with invalid JSON
  - Try to import
  - Error message shows
  - No data corruption

- [ ] **Invalid structure rejected**
  - Create JSON with wrong structure: `{"wrong": "format"}`
  - Try to import
  - Error message shows
  - Watchlist unchanged

- [ ] **Empty array imports**
  - Create file: `[]`
  - Import file
  - Success message
  - Watchlist cleared (if replace mode)

#### Import - Success Messages

- [ ] **Success alert shows**
  - Import valid file
  - Alert: "Successfully imported X items!"
  - Count accurate

- [ ] **Error alert shows**
  - Import invalid file
  - Alert: "Import failed: {error message}"
  - Helpful error description

### 4.6 Integration Testing

#### Full Workflow Test

- [ ] **Complete user journey**
  1. Add 5 movies, 5 TV shows
  2. Set different statuses (2 watching, 3 watched, 5 want to watch)
  3. Add notes to 5 items
  4. Export watchlist
  5. Clear watchlist
  6. Import exported file (merge mode)
  7. Verify:
     - All 10 items restored
     - Statuses correct
     - Notes preserved
     - No data loss

- [ ] **Cross-page consistency**
  1. Add movie from detail page
  2. Navigate to watchlist page
  3. Change status to "Watching"
  4. Navigate back to movie detail
  5. Bookmark button still filled
  6. Navigate to watchlist
  7. Status still "Watching"

### 4.7 Edge Cases

- [ ] **Concurrent edits**
  - Open watchlist in 2 tabs
  - Add item in tab 1
  - Tab 2 doesn't auto-update (expected)
  - Refresh tab 2 → sees new item

- [ ] **localStorage full**
  - Fill localStorage to limit (test manually if possible)
  - Try to add item
  - Graceful error handling

- [ ] **Notes with special characters**
  - Add notes: `"Testing <script> & special chars!"`
  - Save and refresh
  - Notes display correctly (no XSS)

- [ ] **Import duplicate IDs**
  - Add item with id "550"
  - Import file with same id "550"
  - Merge mode: only 1 instance exists
  - No duplicate entries

### Phase 4 Pass Criteria

- [ ] Status tracking works and persists
- [ ] Status filtering accurate
- [ ] Notes can be added/edited
- [ ] Notes persist across sessions
- [ ] Export creates valid JSON
- [ ] Import validates data
- [ ] Merge and Replace modes work
- [ ] Error handling robust
- [ ] No data loss or corruption

**Issues Found:**
```
_____________________________________
_____________________________________
_____________________________________
```

---

## Final Integration Testing

**Goal:** Verify entire feature works end-to-end

### User Acceptance Testing

#### Scenario 1: New User

- [ ] User opens app for first time
- [ ] Browses movies, adds 3 to watchlist
- [ ] Navigates to watchlist page
- [ ] Sees 3 items
- [ ] Badge shows "3"

#### Scenario 2: Managing Watchlist

- [ ] User has 20 items in watchlist
- [ ] Marks 5 as "Watched"
- [ ] Filters by "Want to Watch"
- [ ] Sees 15 items
- [ ] Removes 2 items
- [ ] Filter updates to 13 items

#### Scenario 3: Notes & Export

- [ ] User adds notes to 5 favorite items
- [ ] Exports watchlist
- [ ] Clears browser data
- [ ] Imports watchlist
- [ ] All notes restored

#### Scenario 4: Cross-Device

- [ ] User exports on desktop
- [ ] Emails file to self
- [ ] Imports on mobile browser
- [ ] All data transferred successfully

### Performance Testing

- [ ] **Load with 10 items**
  - Page loads: < 1 second
  - Smooth scrolling
  - No lag

- [ ] **Load with 100 items**
  - Page loads: < 2 seconds
  - Scrolling acceptable
  - Filtering fast

- [ ] **Load with 500 items**
  - Page loads: < 5 seconds
  - Still usable
  - No crashes

### Browser Compatibility

Test in multiple browsers:

- [ ] **Chrome** (latest)
  - All features work
  - No console errors
  - Visual appearance correct

- [ ] **Firefox** (latest)
  - All features work
  - No console errors
  - Visual appearance correct

- [ ] **Safari** (latest)
  - All features work
  - No console errors
  - Visual appearance correct

- [ ] **Edge** (latest)
  - All features work
  - No console errors
  - Visual appearance correct

### Accessibility Testing

- [ ] **Keyboard navigation**
  - Tab through all interactive elements
  - Enter/Space activates buttons
  - Escape closes modals

- [ ] **Screen reader** (if available)
  - ARIA labels readable
  - Buttons have descriptions
  - Status changes announced

- [ ] **Focus indicators**
  - Visible focus rings
  - Focus order logical
  - No focus traps

### Mobile Testing

- [ ] **iOS Safari** (if available)
  - Touch interactions work
  - Viewport correct
  - localStorage works

- [ ] **Android Chrome** (if available)
  - Touch interactions work
  - Viewport correct
  - localStorage works

- [ ] **Responsive design**
  - Test all breakpoints:
    - 320px (small mobile)
    - 640px (mobile)
    - 768px (tablet)
    - 1024px (desktop)

### Final Pass Criteria

- [ ] All 4 phases pass
- [ ] All user scenarios work
- [ ] Performance acceptable
- [ ] Works in major browsers
- [ ] Accessible via keyboard
- [ ] Responsive on all devices
- [ ] No critical bugs

---

## Regression Testing

**After any fixes or changes, retest:**

- [ ] Basic add/remove still works
- [ ] Data persists across refresh
- [ ] Navigation still works
- [ ] No new bugs introduced

---

## Bug Tracking Template

**Bug #:** ___
**Severity:** Critical / High / Medium / Low
**Phase:** ___
**Description:**
```
_____________________________________
_____________________________________
```

**Steps to Reproduce:**
1.
2.
3.

**Expected Result:**
```
_____________________________________
```

**Actual Result:**
```
_____________________________________
```

**Fix Applied:**
```
_____________________________________
```

**Retest:** ✅ / ❌

---

## Sign-Off

**Phase 1 Complete:** _________ (Date)
**Phase 2 Complete:** _________ (Date)
**Phase 3 Complete:** _________ (Date)
**Phase 4 Complete:** _________ (Date)
**Final Testing Complete:** _________ (Date)

**Feature Ready for Production:** YES / NO

**Notes:**
```
_____________________________________
_____________________________________
_____________________________________
_____________________________________
```

---

**End of Testing Checklist**
