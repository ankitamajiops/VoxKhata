# VoxKhata – Voice-First Smart Accounting Assistant

VoxKhata is a voice-first accounting application designed to help small shopkeepers, vendors, and local business owners manage their daily financial transactions easily.

It allows users to record sales, expenses, and credit transactions using voice or manual text input in multiple Indian languages.

## Problem Statement

Many small vendors still maintain their daily financial records manually in notebooks. This can make transaction tracking time-consuming and lead to calculation errors, missing records, and difficulty understanding daily business performance.

Language barriers and complicated accounting software can make digital adoption difficult.

## Proposed Solution

VoxKhata provides a simple, multilingual accounting interface where users can record transactions through voice or text, review them before saving, and monitor their business performance through an interactive dashboard.

## Key Features

- **Voice-Based Transactions:** Record financial transactions using speech recognition.
- **Multilingual Support:** English, Hindi, Bengali, and Odia.
- **Romanized Language Support:** Recognizes supported transaction keywords written using English characters.
- **Manual Entry:** Enter transactions through text input.
- **Transaction Confirmation:** Review transaction details before saving.
- **Dashboard Analytics:** Track sales, expenses, profit, and pending credit.
- **Transaction Management:** Add, view, edit, and delete transactions.
- **Search and Filters:** Find transactions by keyword, type, and date.
- **Date Filtering:** View transactions for today, the last 7 days, the last 30 days, or a custom date range.
- **Visual Analytics:** Compare sales and expenses using charts.
- **Daily and Weekly Summaries:** Understand business activity over time.
- **CSV Export:** Export transaction records for external use.
- **Persistent Storage:** Store transaction records using SQLite.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite |
| Styling | CSS |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | SQLite, better-sqlite3 |
| Voice Input | Web Speech API |

## Project Structure

VoxKhata/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   ├── package-lock.json
│   └── index.html
│
├── .gitignore
└── README.md

Note: The SQLite database file (voxkhata.db) is generated locally when the backend runs. It is excluded from version control.

## Installation and Setup

### Prerequisites

- Node.js and npm
- Visual Studio Code
- A modern web browser

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd VoxKhata
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual repository URL.

### 2. Start the Backend

Open a terminal:

```bash
cd backend
npm install
node server.js
```

The backend runs at:

`http://localhost:5000`

### 3. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

Keep both terminals running while using the application.

## How to Use

1. Open VoxKhata in your browser.
2. Select your preferred language.
3. Record a transaction using the microphone or manual input.
4. Review the generated transaction preview.
5. Confirm and save the transaction.
6. View financial summaries and charts on the dashboard.
7. Search, filter, edit, delete, or export transaction records.

## Future Improvements

Potential future enhancements include:

- AI-powered transaction understanding.
- Improved speech recognition across regional accents.
- Cloud synchronization and secure backups.
- More detailed financial reports.
- Advanced business insights and recommendations.

## Project Status

VoxKhata is currently a working local prototype. Its features and architecture may evolve during further development.

---

**VoxKhata – Making everyday accounting simpler, smarter, and more accessible.**