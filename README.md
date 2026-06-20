# MediAI – Intelligent Healthcare Assistant

<<<<<<< HEAD
MediAI is a premium, production-ready, full-stack AI-powered healthcare assistant designed for international AI hackathons. It leverages React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB Atlas, and the Google Gemini API to analyze symptoms, summarize medical laboratory reports, lookup drugs, and formulate personalized wellness plans.

---

## 📂 Project Architecture

```
ai-healthcare/
├── backend/                  # Node.js / Express Server
│   ├── src/
│   │   ├── config/           # db.js (MongoDB Connection)
│   │   ├── controllers/      # Business logic & Gemini API integrations
│   │   ├── middleware/       # Auth tokens verification & File uploads
│   │   ├── models/           # MongoDB Mongoose schemas
│   │   ├── routes/           # REST Route endpoints
│   │   └── index.js          # App entry bootstrap
│   ├── package.json
│   └── .env                  # Port, MongoDB URI, Gemini Key
└── frontend/                 # Vite / React / TypeScript / Tailwind CSS
    ├── src/
    │   ├── assets/           # Global icons & illustrations
    │   ├── components/       # Layouts, Protected & Admin route guards
    │   ├── context/          # AuthContext (JWT Session management)
    │   ├── pages/            # LandingPage, Login, Dashboard, Chatbot, etc.
    │   ├── utils/            # api.ts (Axios client with header injectors)
    │   ├── App.tsx           # Router maps
    │   └── main.tsx          # React bootstrap
    ├── package.json
    ├── tailwind.config.js    # Custom brand color palettes
    └── index.html            # Entry layout
```

---

## ⚙️ Initial Configuration

### 1. Backend Configuration
1. Open the file [backend/.env](file:///c:/Users/Vanshika/OneDrive/Desktop/ai healthcare/backend/.env).
2. Configure your credentials:
   - **`MONGODB_URI`**: Set to your MongoDB Atlas connection string (or use default local `mongodb://localhost:27017/mediai`).
   - **`GEMINI_API_KEY`**: Paste your Google Gemini API Key. If not set, the assistant will boot up in offline diagnostic status.
   - **`JWT_SECRET`**: Custom encryption key (defaults to a safe placeholder).

---

## 🚀 Execution Instructions

You can start both systems concurrently:

### 1. Start the Backend API Server
Open a terminal in the `/backend` directory and run:
```bash
cd backend
npm run dev
```
*The server will boot up in development mode on http://localhost:5000.*

### 2. Start the Vite React Frontend
Open a separate terminal in the `/frontend` directory and run:
```bash
cd frontend
npm run dev
```
*The frontend development server will launch on http://localhost:5173.*

---

## 🔍 How to Verify the Application is Successfully Working

Follow this walkthrough checklist to confirm the application operates correctly:

### Test 1: API and Database Handshake
1. Open your browser and navigate to `http://localhost:5173`. You should be greeted by the **MediAI Landing Page** featuring our smooth Hero animations.
2. Click **Get Started** or navigate to `http://localhost:5173/register`.
3. Fill in a Name, Email, and Password. Check the box **"Register as administrator"** to allow viewing the global stats panel.
4. Click **Create Account**.
   - *How to know it works:* The page will transition to `/dashboard`, showing your customized dashboard charts. The backend server console will print `MongoDB Connected` and log `login` events.

### Test 2: AI Healthcare Chatbot
1. Click **AI Chatbot** in the sidebar.
2. Click one of the quick suggestions (e.g. *"Explain Amoxicillin"*) or type a health wellness question in the input box.
3. Click **Send** (or type and use the voice mic icon to dictate your question).
   - *How to know it works:* You will see a blinking typing animation loader, followed by a formatted markdown response explaining your question. The speaker icon will read the response aloud (Text-to-Speech), and the **Export Transcript** button will download the log as a `.txt` file.

### Test 3: Symptom Checker Wizard
1. Click **Symptom Checker** in the sidebar.
2. Input: Age (`25`), Gender (`male`), Describe Symptoms (*"sharp chest pain spreading to my left shoulder and arm"*), Duration (*"30 minutes"*), and click **Analyze Symptoms**.
   - *How to know it works:* Because chest pain is a severe clinical flag, the system will render a high-severity red **CRITICAL SAFETY WARNING** banner directing the user to dial 911 immediately. It will classify the risk level as **High Risk** and render probable conditions (e.g. Angina, Myocardial Infarction) inside structured cards.

### Test 4: Medical Report Analyzer (OCR & PDF)
1. Click **Report Analyzer** in the sidebar.
2. Drag and drop any lab report sheet (PNG, JPG, or PDF file) or upload one through the file browser.
3. Click **Start Analysis**.
   - *How to know it works:* The AI will scan the biomarkers. You will see a high-level summary paragraph, an audit table detailing each parameter, reference ranges, status flags (High, Low, Normal), definitions of biomarkers, and lifestyle suggestions. Clicking **Print / Export PDF** will bring up the system printing window formatted as a clinical worksheet.

### Test 5: Administration Telemetry
1. Click **Admin Panel** in the sidebar (visible only if you checked the admin box on registration).
2. *How to know it works:* You will see pie charts illustrating user action distributions, registration trends charts, totals counters, and a live database log ledger listing recent user operations.
=======
## 🚀 Features
- AI Chatbot for medical queries
- Symptom Checker
- Medicine explanation
- Health advice system

## 🛠 Tech Stack
- React.js
- Node.js
- Express.js
- MongoDB
- Gemini AI

## 🎯 Problem
People struggle to understand symptoms and basic medical terms.

## 💡 Solution
MediAI provides instant AI-based healthcare guidance.

## ⚠️ Disclaimer
Not a replacement for real doctors.
>>>>>>> 8ebef1f87f56db08b9395b2df6c27b18e3b45c4c
