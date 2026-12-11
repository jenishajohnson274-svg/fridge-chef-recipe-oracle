// FridgeChef Frontend Configuration
// For GitHub Pages deployment, set PRODUCTION_API_URL to your separately hosted FastAPI URL
// (e.g., "https://fridgechef-backend.onrender.com" — without a trailing slash).
// Leave empty during local development to automatically connect to http://127.0.0.1:8000.
//
// AI Assistant (RAG): paste your Supabase Project URL and anon/publishable key below
// (Supabase Dashboard → Project Settings → API). The anon key is safe to use in the browser.
// NEVER put your Gemini API key here — it lives only in Supabase secrets.
window.FRIDGECHEF_CONFIG = {
  PRODUCTION_API_URL: "https://fridgechef-whee.onrender.com",
  SUPABASE_URL: "https://fridgechef-smart-pantry.lovable.app",
  SUPABASE_ANON_KEY: "sb_publishable_NbTe2PtMIRUCy3F_2x1Bqw_JamJ7bEz"
};
