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

<iframe
  src="https://drive.google.com/file/d/1pPokc6C1MyCPd3f7efah3eKDWAsX5sxP/preview"
  width="100%"
  height="480"
  allow="autoplay"
  allowfullscreen
  title="Chapter & Chat application preview">
</iframe>

[Open the video on Google Drive](https://drive.google.com/file/d/1pPokc6C1MyCPd3f7efah3eKDWAsX5sxP/view?usp=sharing) · [Play the repository MP4](docs/assets/app-preview.mp4).
