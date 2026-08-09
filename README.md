# The Grand Archive

A premium historical biographical catalog tracking history's greatest figures, empires, and epochs. This is a highly polished, interactive web application built with **React**, **TypeScript**, and **Tailwind CSS**, and backed by **Firebase Firestore and Google Authentication**.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes bundled with Node.js)

### Installation
1. Clone or download the repository to your local machine.
2. Install the necessary dependencies:
   ```bash
   npm install
   ```

### Running Locally
To launch the application in development mode:
```bash
npm run dev
```
Open your browser to [http://localhost:3000](http://localhost:3000) (or the port displayed in your terminal) to view the live app.

---

## 📦 How to Deploy on GitHub (GitHub Pages)

Since this application is built with Vite, deploying it to GitHub Pages is extremely straightforward!

The codebase is pre-configured with **relative asset path resolution** (`base: './'` in `vite.config.ts`), which ensures all built CSS and JS assets load correctly from any repository subfolder (e.g., `https://<username>.github.io/<repo-name>/`).

### Option A: Automatic Deployment using gh-pages (Recommended)
The fastest way to compile and publish the app to GitHub Pages is using the generic `gh-pages` engine:

1. **Install the tool as a dev dependency:**
   ```bash
   npm install -D gh-pages
   ```

2. **Add deploy scripts to your `package.json`:**
   Open `package.json` and add these two scripts inside the `"scripts"` block:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```

3. **Deploy with one command:**
   Ensure your local project is linked to your GitHub repository, then run:
   ```bash
   npm run deploy
   ```
   This will automatically build production-ready files and push them directly to a `gh-pages` branch on GitHub.

4. **Verify GitHub settings:**
   Go to your GitHub repository -> Settings -> Pages. In the "Build and deployment" section, ensure the Source is set to **Deploy from a branch** and select the `gh-pages` branch. Your app will be live within a minute!

---

## 🔒 Customizing the Database (Firebase)

By default, the application is pre-configured to connect to the preview database for the Grand Archive. 

If you are deploying this publicly or wish to use your own Firebase Firestore and Authentication setup, you can customize it dynamically using environment variables. 

### Setting Up Environment Variables
Create a file named `.env.local` in the root folder of your project (or set these as Environment Secrets in your hosting provider like GitHub, Vercel, or Netlify):

```env
VITE_FIREBASE_API_KEY="your-api-key-here"
VITE_FIREBASE_AUTH_DOMAIN="your-app-id.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-app-id.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
VITE_FIREBASE_DATABASE_ID="(default)" # Use "(default)" or your custom database instance ID
```

Vite will automatically load these variables at build time and route the app's bookmark logging and account features to your personal Firestore instance.

---

## 🛠️ Tech Stack & Architecture

- **Frontend Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Motion & Transitions**: motion (`motion/react`)
- **Database & Auth**: Google Firebase (Firestore & Auth)
