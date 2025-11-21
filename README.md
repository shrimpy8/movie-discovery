<div align="center" >
  <br/>
  <br/>
  <img src="/public/logo-dark.png#gh-dark-mode-only" alt="logo" width="200" height="auto" />
  <img src="/public/logo-light.png#gh-light-mode-only" alt="logo" width="200" height="auto" />
  <br/>
  <br/>

  <p >
tMovies is a movie discovery application built with React JS, TypeScript, and Tailwind CSS, <br/> which allows users to search, view trailers, and manage a personal watchlist for movies and TV series.
  </p>

<h4>
    <a href="https://tmovies-blush.vercel.app/">View Demo</a>
  <span> · </span>
    <a href="#features">Features</a>
  <span> · </span>
    <a href="#whats-new">What's New</a>
  <span> · </span>
    <a href="#getting-started">Getting Started</a>
  </h4>
</div>

<br/>

## Original Project

This project is a fork of [Sudeep Mahato's movie-app](https://github.com/sudeepmahato16/movie-app), an excellent React movie application with TMDB API integration.

**Original Repository:** https://github.com/sudeepmahato16/movie-app

The original project provided a solid foundation with:
- Movie and TV series search functionality
- Trailer viewing via YouTube integration
- Detailed movie information (cast, crew, ratings)
- Responsive design with dark/light theme support

<br/>

## What's New

This fork extends the original project with new features and improvements, inspired by [Peter Yang's video on building AI coding projects](https://www.youtube.com/watch?v=GepHGs_CZdk).

### Watchlist Feature

A complete personal watchlist system that allows users to:

- **Add/Remove Items** - Bookmark movies and TV shows from any page (home, catalog, detail)
- **Track Watch Status** - Categorize items as "Want to Watch", "Watching", or "Watched"
- **Personal Notes** - Add notes to each item for personal reminders
- **Filter & Organize** - Filter watchlist by status category
- **Export Data** - Export your entire watchlist as JSON for backup
- **Persistent Storage** - All data saved to localStorage (no account required)

### Automated Testing

Comprehensive end-to-end test suite using Playwright:

- **9 Test Cases** covering all watchlist functionality
- **100% Pass Rate** with stable, non-flaky tests
- **CI/CD Ready** with GitHub Actions workflow template
- **Fast Execution** (~10-15 seconds for full suite)

### Code Quality Improvements

- Fixed localStorage race conditions in context providers
- Improved component architecture for better testability
- Added proper `data-testid` attributes for testing
- Organized documentation into structured folders

<br/>

## Features

### Core Features (Original)

1. **Search Movies and TV Series**
   - Search for your favorite movies and TV series
   - View trailers directly in the app

2. **Detailed Movie Information**
   - Comprehensive details including cast, crew, and ratings
   - Similar movie recommendations

3. **Responsive Design**
   - Works on desktop, tablet, and mobile
   - Dark and light theme support

### New Features (This Fork)

4. **Personal Watchlist**
   - Bookmark button on every movie/TV card
   - Dedicated watchlist page at `/watchlist`
   - Status tracking (Want to Watch → Watching → Watched)
   - Personal notes for each item
   - Filter by watch status
   - Export watchlist as JSON

5. **Automated Testing**
   - Playwright E2E test suite
   - Tests for all watchlist operations
   - CI/CD integration ready

<br/>

## :camera: Screenshots

<kbd><img width="952" alt="hero" src="https://github.com/sudeepmahato16/movie-app/assets/122378993/195e2334-4790-4d0c-85e6-7a03ca1981ee"></kbd>

<kbd><img width="950" alt="youtube video" src="https://user-images.githubusercontent.com/122378993/218236507-d55ca04d-2d6c-414b-9316-3817ae1a6cd7.png"></kbd>

<kbd><img width="953" alt="movie" src="https://user-images.githubusercontent.com/122378993/218257506-40efd922-0525-4620-81f4-eb03cdc661c8.png"></kbd>

<kbd><img width="953" alt="catalog" src="https://github.com/sudeepmahato16/movie-app/assets/122378993/d185a488-bb66-4890-a8af-a73b4e0941b5"></kbd>

<br/>
<br/>

## Getting Started

### Prerequisites

- **Git** - [https://git-scm.com/](https://git-scm.com/)
- **Node.js** (v16+) - [https://nodejs.org/](https://nodejs.org/)
- **npm** - Comes with Node.js

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/shrimpy8/movie-discovery.git
   cd movie-discovery
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:
   ```env
   VITE_API_KEY=your_tmdb_api_key_here
   VITE_TMDB_API_BASE_URL=https://api.themoviedb.org/3
   ```

   Get your TMDB API key at: https://www.themoviedb.org/settings/api

4. **Start the development server**
   ```bash
   npm run dev
   ```

   Open http://localhost:5173 in your browser.

<br/>

## Running Tests

This project includes automated E2E tests using Playwright.

### Quick Start

```bash
# Run all tests (headless)
npm test

# Run tests with UI (recommended for development)
npm run test:ui

# Run tests in headed mode (see browser)
npm run test:headed

# View test report
npm run test:report
```

### Test Coverage

| Feature | Tests | Status |
|---------|-------|--------|
| Watchlist Navigation | 1 | ✅ |
| Add/Remove Items | 2 | ✅ |
| Status Management | 1 | ✅ |
| Notes Feature | 1 | ✅ |
| Filtering | 1 | ✅ |
| Export | 1 | ✅ |
| Data Persistence | 2 | ✅ |

**Total: 9 tests, 100% pass rate**

For detailed testing documentation, see [docs/testing/TESTING_SETUP.md](./docs/testing/TESTING_SETUP.md).

<br/>

## Project Structure

```
movie-discovery/
├── src/
│   ├── common/          # Reusable components
│   ├── context/         # React contexts (Theme, Watchlist)
│   ├── hooks/           # Custom hooks
│   ├── pages/           # Page components
│   │   ├── Home/
│   │   ├── Catalog/
│   │   ├── Detail/
│   │   └── Watchlist/   # NEW: Watchlist page
│   ├── services/        # API services (RTK Query)
│   └── utils/           # Utility functions
├── e2e/                 # Playwright tests
│   └── watchlist/       # Watchlist test suite
├── docs/                # Documentation
│   ├── testing/         # Testing docs
│   └── specs/           # Feature specifications
└── public/              # Static assets
```

<br/>

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS
- **State Management:** RTK Query, React Context
- **Routing:** React Router v6
- **Animation:** Framer Motion
- **Testing:** Playwright
- **Build Tool:** Vite
- **API:** TMDB (The Movie Database)

<br/>

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Run tests to ensure nothing is broken (`npm test`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

<br/>

## Credits

### Original Project
- **Author:** [Sudeep Mahato](https://github.com/sudeepmahato16)
- **Repository:** https://github.com/sudeepmahato16/movie-app
- **UI/UX Design:** Adapted from [Tuat Tran Anh's tutorial](https://youtu.be/ntYXj9W1Ez8?si=ddwD3FZ6sot_NX9K)

### This Fork
- **Inspiration:** [Peter Yang - Building AI Coding Projects](https://www.youtube.com/watch?v=GepHGs_CZdk)
- **New Features:** Watchlist system, Automated testing with Playwright
- **Improvements:** Code quality, documentation organization, bug fixes

<br/>

## License

This project is licensed under the MIT License - see the original repository for details.
