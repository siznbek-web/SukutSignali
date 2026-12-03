# Public Deployment Guide for Doverie Messenger

To make this application accessible globally over the internet from any device without local network constraints, you can deploy it to **Vercel**, **Netlify**, or use the instant **Shared App URL**.

---

### Method 1: Instant Public Access via AI Studio Shared URL
Your app is already hosted and accessible worldwide via the Shared App URL provided in AI Studio:
- **Shared App URL**: `https://ais-pre-gdu3enfcbjfj7v5dqajmr7-838444598675.asia-southeast1.run.app`
Anyone with this link can open the application from any device with internet access.

---

### Method 2: Deploy to Vercel
1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com) and click **Add New -> Project**.
3. Import your GitHub repository.
4. Vercel will automatically detect Vite (`npm run build`, output directory `dist`).
5. Click **Deploy**. Vercel provides a permanent public URL (e.g., `https://your-app.vercel.app`).

---

### Method 3: Deploy to Netlify
1. Push your repository to GitHub.
2. Go to [Netlify](https://netlify.com) and click **Add new site -> Import an existing project**.
3. Connect your GitHub repository.
4. Set build command to `npm run build` and publish directory to `dist`.
5. Click **Deploy site**. Netlify provides a permanent public URL (e.g., `https://your-app.netlify.app`).

---

### Real-Time Cross-Device Synchronization
To ensure messages sync in real-time between devices across the internet:
1. Open the app on your devices.
2. Click the cloud icon in the top right corner.
3. Connect your **Supabase** project (or click **Activate Global Host**), so all connected devices synchronize instantly over the internet.
