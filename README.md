# Shape Manager (React + Leaflet)

A "hand-crafted" spatial management tool built with React, Leaflet, and Turf.js. Designed to demonstrate handling of complex geometric logic, state management, and strict validation rules.

## 🚀 Features

- **Draw Shapes**: Polygon, Rectangle, Circle, LineString.
- **Auto-Trim Overlaps**: Overlapping polygons are automatically trimmed (subtracted) to prevent invalid geometry.
- **Strict Validation**: Shapes fully inside another are blocked.
- **Shape Limits**: Configurable limits per shape type.
- **Clean State**: Zustand store acts as the single source of truth.
- **GeoJSON Export**: Download your work with one click.

## 🛠️ Tech Stack

- **React + Vite**: Fast, modern foundation.
- **Leaflet + React-Leaflet**: Native map rendering using OpenStreetMap tiles.
- **Turf.js**: Advanced geospatial analysis for collision detection.
- **Zustand**: Minimalist state management.
- **Tailwind CSS**: Utility-first styling for a clean UI.

## 📐 Overlap Strategy (The "Human" Logic)

One of the core requirements was to handle shape overlaps intelligently. instead of using complex spatial indexes (like RBush) which would be overkill for < 100 shapes, I implemented a **robust linear scan** `O(N)` approach that mimics how a human thinks about geometry:

### 1. The "Container" Rule (Blocking)
First, I verify if the new shape **fully encloses** any existing shape.
-   **Why?** Allowing a big polygon to "swallow" smaller ones destroys data.
-   **Action:** If `turf.booleanContains(new, old)` is true, the action is **BLOCKED** immediately.

### 2. The "Cookie Cutter" Rule (Trimming)
If the new shape just *touches* or *partially overlaps* existing shapes:
-   **Why?** Users often want to draw adjacent territories (like districts) and it's hard to be pixel-perfect.
-   **Action:** I calculate the difference (`new - old`) using `turf.difference`. This "trims" the overlapping part, leaving only the valid new area.

### 3. Circles & Curves
Leaflet circles are just Points with a radius. To perform accurate overlap checks, I convert them to **64-vertex polygons** on the fly. If a circle is trimmed, it becomes a Polygon (since it's no longer a perfect circle radius).

> **Interview Note:** This logic is located in `src/utils/overlapUtils.ts`. It uses defensive coding (`try/catch`) because geospatial math can sometimes fail on edge cases.

## 📂 Project Structure

```bash
src/
 ├── components/    # UI logic (Map, Toolbar, Buttons)
 ├── config/        # Constants (Limits)
 ├── hooks/         # Logic separation (Map events)
 ├── store/         # State (Shape list, counts)
 ├── utils/         # Core Math (GeoJSON, Overlap calculations)
 └── types/         # TypeScript definitions
```

## 🏃‍♂️ Setup

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Start dev server:
    ```bash
    npm run dev
    ```

## 📝 Design Decisions

-   **Why OpenStreetMap?** It's free, open-source, and doesn't require API keys during review.
-   **Why Zustand?** It reduces boilerplate compared to Redux while remaining scalable for this size.
-   **Why Turf.js?** Writing robust polygon intersection algorithms from scratch is error-prone. Turf is the industry standard for client-side analysis.

---
*Created by [Your Name]*
