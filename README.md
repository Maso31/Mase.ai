# Mase.ai — Next.js + Vercel Deploy Guide

## How this works
Your Anthropic API key lives **on the server** (Vercel), never in the browser.
The app calls `/api/chat` (your own backend), which calls Anthropic securely.

---

## Deploy in 5 steps

### 1. Install Node.js
Download from https://nodejs.org (LTS version)

### 2. Create a free Vercel account
Go to https://vercel.com and sign up (free)

### 3. Push this folder to GitHub
- Create a new repo at https://github.com/new
- Upload this folder, or use:
```bash
cd mase-ai-nextjs
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/mase-ai.git
git push -u origin main
```

### 4. Import to Vercel
- Go to https://vercel.com/new
- Click "Import" next to your GitHub repo
- Click **Deploy** (no build settings needed)

### 5. Add your API key
- In Vercel, go to your project → **Settings** → **Environment Variables**
- Add a new variable:
  - **Name:** `ANTHROPIC_API_KEY`
  - **Value:** your Anthropic API key (starts with `sk-ant-...`)
- Click **Save**, then go to **Deployments** and click **Redeploy**

✅ Done! Your Mase.ai will be live at `your-project.vercel.app`

---

## Local development (optional)
```bash
cd mase-ai-nextjs
npm install
# Create a .env.local file with:
# ANTHROPIC_API_KEY=sk-ant-your-key-here
npm run dev
# Open http://localhost:3000
```

## Get your Anthropic API key
Go to https://console.anthropic.com → API Keys → Create Key
