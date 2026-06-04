# College Placement Portal

A comprehensive platform bridging the gap between students, college administration (TPO), and company HRs.

## Features

- **Students:** Manage profiles, upload resumes, apply for jobs, and receive notifications.
- **Company HR:** Post jobs, review applications, and shortlist candidates using AI-powered matching.
- **TPO/Admin:** Full access to manage users, jobs, applications, and oversee the placement process.
- **AI Match Score:** Powered by Gemini AI, automatically scores and ranks student profiles against job requirements.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Firebase (Authentication, Firestore, Storage, Cloud Functions)
- **AI Integration:** Google Gemini Pro

## Setup Instructions

### 1. Prerequisites

- Node.js (v18 or higher)
- Firebase CLI (`npm install -g firebase-tools`)
- Google Cloud / Firebase account

### 2. Firebase Setup

1. Create a new project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password).
3. Enable **Firestore Database**.
4. Enable **Firebase Storage**.
5. Go to Project Settings -> Service Accounts -> Generate New Private Key (for Cloud Functions, if needed).
6. Register a Web App in Firebase and copy the config.

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Create a `.env` file in the `functions` directory for the Gemini API:

```env
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Running Locally

**Frontend:**
```bash
npm install
npm run dev
```

**Functions:**
```bash
cd functions
npm install
npm run build
npm run serve
```

### 5. Deployment

Build the frontend:
```bash
npm run build
```

Deploy everything to Firebase:
```bash
firebase deploy
```
