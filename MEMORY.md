# KotaU Frontend - Project State & Memory

## Project Overview
**KotaU** is a community-driven itinerary and travel discovery platform centered on an interactive map displaying user-contributed points of interest (POIs).

## Technology Stack
- **Framework**: React 18 with Vite
- **Language**: TypeScript (`esnext`, `es2023`)
- **Styling**: Tailwind CSS v4 (CSS-first `@theme` configuration)
- **Map Engine**: Leaflet (via `react-leaflet`)
- **State Management & Data Fetching**: TanStack Query (`@tanstack/react-query`)
- **Authentication & Backend Integration**: Supabase (via `@supabase/ssr`), currently **bypassed/mocked**.
- **Forms & Validation**: Zod
- **Sanitization**: DOMPurify (Strict HTML sanitization for XSS prevention)

## Architecture & Directory Structure
Adheres to Clean Architecture principles:
- `/src/components`: UI primitives (`Button`, `Input`, `Card`, `Badge`, `Modal`, `Skeleton`), layout wrappers (`AppShell`, `Navbar`, `BottomNav`), and map components (`KotaUMap`).
- `/src/features`: Domain-specific logic, specifically the `auth` feature (`useAuth`, `LoginForm`, `RegisterForm`, `AuthGuard`).
- `/src/pages`: Top-level route components (`HomePage`, `ExplorePage`, `ItineraryPage`, `ListingPage`, `AuthPage`).
- `/src/hooks`: Custom React hooks (`useDebounce`, `useIntersectionObserver`, etc.).
- `/src/lib`: Core library configurations (`supabase.ts`, `queryClient.ts`, `sanitize.ts`).
- `/src/types`: TypeScript interfaces for database models (`user.ts`, `poi.ts`, `itinerary.ts`, `listing.ts`, `article.ts`, `geo.ts` for PostGIS-compatible geographic points).
- `/src/data`: Contains `mockData.ts` holding static placeholder arrays (`MOCK_POIS`, `MOCK_ITINERARY`).

## Current Implementation State

### 1. Design System
- Custom Tailwind v4 tokens applied in `src/index.css`.
- High-End Visual Design principles implemented (OKLCH color palettes, spring physics easing, fluid typography, Double-Bezel card architecture).
- Accessible form elements and responsive grid layouts.

### 2. Mock Mode (Current Context)
**CRITICAL CONTEXT**: All live Supabase database queries and authentication calls are currently disconnected and hardcoded to a mock state.
- `useAuth.tsx` is bypassed, providing a static, authenticated mock user (`mock-user-1`).
- `mockData.ts` provides a diverse set of 15 POIs and 1 fully populated itinerary.
- The UI (Home, Explore, and Itinerary pages) binds exclusively to `mockData.ts`.
- The application renders completely without triggering any network requests to Supabase.
- Production build passes completely without TypeScript errors.

### 3. Leaflet Map
- The map (`LeafletMap.tsx`) and its heavy dependencies (~170kb) are lazy-loaded via `React.lazy` and `Suspense` to optimize bundle size for non-map routes.
- Custom SVG div-markers render conditionally based on POI category colors.
- Interactive popups render rich HTML content safely.

### 4. Routing
- React Router v6 using `createBrowserRouter` in `src/router.tsx`.
- Protected routes (e.g., `/itinerary`) are guarded by `AuthGuard.tsx` (which is currently granting access due to the bypassed auth session).

## Next Steps / Pending Work
- **Backend Re-Integration**: Re-enable Supabase queries when transitioning from mock mode to live data mode.
- **Itinerary Builder UI**: Expand `ItineraryPage.tsx` from displaying a mock itinerary to allowing drag-and-drop creation/editing of routes and POIs.
- **Listing Module**: Implement full CRUD forms for Local Community (LC) users in `ListingPage.tsx`.
- **Global Error Handling**: Implement per-route error boundaries for React Router.
