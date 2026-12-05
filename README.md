# Muse: personal music player (React + Supabase, no ads)

## 1. Supabase
1. Create a project. Copy Project URL and anon public key (Settings > API).
2. SQL Editor: paste and run `supabase.sql`.
3. Authentication > Users > Add user (your email + password). Then Authentication > Providers > Email: turn OFF "Allow new users to sign up" so only you can log in.

## 2. Run on your computer
    cp .env.example .env   # fill in both values
    npm install
    npm run dev

## 3. Deploy on GitHub Pages
1. Push this folder to a new GitHub repo (branch `main`). Never commit `.env`.
2. Repo > Settings > Secrets and variables > Actions > add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Repo > Settings > Pages > Source: **GitHub Actions**.
4. Push again (or Actions > Run workflow). Your site appears at `https://<user>.github.io/<repo>/`.

## 4. Install on Android tablet
Open the link in Chrome > menu > Add to Home screen. Sign in once; it stays signed in.

Notes: the anon key is safe to expose because Row Level Security and the private bucket protect your data. Free tier storage is about 1 GB.
