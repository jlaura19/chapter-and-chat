# Chapter & Chat

A book club platform for personal reading shelves, book discovery, reviews, and shared reading groups.

## Preview demo

The preview opens directly into a seeded demo—no account or backend is required. Books, reviews, clubs, and other changes are saved in the current browser using local storage, so they persist on that browser and are not shared with other visitors. Clearing the browser's site data resets the demo to its sample content.

To connect the optional API backend during local development, set `VITE_USE_BACKEND=true` in `frontend/.env.local`, then start the backend as described in [backend/README.md](./backend/README.md). Vite proxies API and WebSocket traffic to the backend. The proxy only forwards requests; it does not run or replace the backend. For a deployed frontend, set `VITE_API_ORIGIN` to the backend origin.

On Vercel, the API and WebSocket routes are already rewritten to the backend service; set the frontend build environment variable `VITE_USE_BACKEND=true` to use them instead of browser storage.

To run the frontend locally:

```powershell
cd frontend
npm install
npm run dev
```

## Application preview

<video controls preload="metadata" width="100%" poster="docs/assets/app-preview-poster.png">
  <source src="docs/assets/app-preview.mp4" type="video/mp4">
  Your browser does not support MP4 video. You can
  <a href="docs/assets/app-preview.mp4">download the preview video</a>.
</video>

### Screenshots

<p align="center">
  <img src="docs/assets/dashboard.png" width="49%" alt="Reading dashboard with a personal shelf and book club activity">
  <img src="docs/assets/catalog-covers.png" width="49%" alt="Sample books in the catalog">
</p>
<p align="center">
  <img src="docs/assets/discussion-thread.png" width="49%" alt="Book club discussion thread with sample replies">
  <img src="docs/assets/live-chat.png" width="49%" alt="Live chat board with a browser-saved message">
</p>
<p align="center">
  <img src="docs/assets/profile-settings.png" width="49%" alt="Profile, appearance, notification, and privacy settings">
</p>
