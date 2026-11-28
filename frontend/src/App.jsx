
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const initialTransactions = [
  { id: 1, title: "Vegetable Sales", type: "Sale", amount: 2500 },
  { id: 2, title: "Fresh Stock Purchase", type: "Expense", amount: 800 },
  { id: 3, title: "Tea Sales", type: "Sale", amount: 1200 },
  { id: 4, title: "Shop Electricity", type: "Expense", amount: 300 },
];

const languageCodes = {
  English: "en-IN",
  Hindi: "hi-IN",
  Bengali: "bn-IN",
  Odia: "or-IN",
};

function App() {
  const [language, setLanguage] = useState("English");
  const [transactions, setTransactions] = useState(initialTransactions);

  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
const [filterType, setFilterType] = useState("All");
  const [summary, setSummary] = useState(null);
const [loading, setLoading] = useState(true);

  const [listening, setListening] = useState(false);

  const [voiceError, setVoiceError] = useState("");
  const [message, setMessage] = useState("Tap the microphone and speak.");
  const [manualText, setManualText] = useState("");
  const [draft, setDraft] = useState(null);

  useEffect(() => {
  async function loadTransactions() {
    try {
      const response = await fetch(`${API_URL}/api/transactions`)

      if (!response.ok) {
        throw new Error("Could not load transactions");
      }

      const data = await response.json();
      setTransactions(data);

      const summaryResponse = await fetch(`${API_URL}/api/summary`);

if (!summaryResponse.ok) {
  throw new Error("Could not load summary");
}

const summaryData = await summaryResponse.json();
setSummary(summaryData);
    } catch (error) {
      setMessage("Could not connect to the database. Please check the backend.");
    } finally {
      setLoading(false);
    }
  }

  loadTransactions();
}, []);

  const sales = transactions
    .filter((t) => t.type === "Sale")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const pending = transactions
    .filter((t) => t.type === "Credit")
    .reduce((sum, t) => sum + t.amount, 0);

  const profit = sales - expenses;

  const [dateFilter, setDateFilter] = useState("All");

  const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");

const filteredTransactions = transactions.filter((transaction) => {
  const matchesSearch = transaction.title
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesType =
    filterType === "All" || transaction.type === filterType;

    const transactionDate = transaction.created_at
  ? new Date(transaction.created_at.replace(" ", "T") + "Z")
  : null;
  const now = new Date();

  let matchesDate = true;

  if (dateFilter === "Today") {
    
    matchesDate =
  transactionDate !== null &&
  !isNaN(transactionDate.getTime()) &&
  transactionDate.toDateString() === now.toDateString();
  } else if (dateFilter === "Last 7 Days") {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);
    
    matchesDate =
  transactionDate !== null &&
  !isNaN(transactionDate.getTime()) &&
  transactionDate >= sevenDaysAgo;
  
  } else if (dateFilter === "Last 30 Days") {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);

  matchesDate =
    transactionDate !== null &&
    !isNaN(transactionDate.getTime()) &&
    transactionDate >= thirtyDaysAgo;
} else if (dateFilter === "Custom") {
  if (!transactionDate || isNaN(transactionDate.getTime())) {
    matchesDate = false;
  } else {
    const transactionDay = new Date(
      transactionDate.getFullYear(),
      transactionDate.getMonth(),
      transactionDate.getDate()
    );

    const start = startDate ? new Date(startDate + "T00:00:00") : null;
    const end = endDate ? new Date(endDate + "T23:59:59") : null;

    matchesDate =
      (!start || transactionDay >= start) &&
      (!end || transactionDay <= end);
  }
}
  return matchesSearch && matchesType && matchesDate;
});

const chartData = [
  {
    name: "Sales",
    amount: transactions
      .filter((transaction) => transaction.type === "Sale")
      .reduce((total, transaction) => total + Number(transaction.amount || 0), 0),
  },
  {
    name: "Expenses",
    amount: transactions
      .filter((transaction) => transaction.type === "Expense")
      .reduce((total, transaction) => total + Number(transaction.amount || 0), 0),
  },
];

const dailyTrendData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (6 - index));

  const dateKey = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  const dayTransactions = transactions.filter((transaction) => {
    if (!transaction.created_at) return false;

    const transactionDate = new Date(
      transaction.created_at.replace(" ", "T") + "Z"
    );

    if (isNaN(transactionDate.getTime())) return false;

    const transactionKey = [
      transactionDate.getFullYear(),
      String(transactionDate.getMonth() + 1).padStart(2, "0"),
      String(transactionDate.getDate()).padStart(2, "0"),
    ].join("-");

    return transactionKey === dateKey;
  });

  return {
    day: date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
    Sales: dayTransactions
      .filter((t) => t.type === "Sale")
      .reduce((total, t) => total + Number(t.amount || 0), 0),
    Expenses: dayTransactions
      .filter((t) => t.type === "Expense")
      .reduce((total, t) => total + Number(t.amount || 0), 0),
  };
});
  function speak(text) {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageCodes[language];
      window.speechSynthesis.speak(utterance);
    }
  }

  function understandTransaction(text) {
    const lower = text.toLowerCase();

const normalizedText = text
  .replace(/[০-৯]/g, (digit) => "০১২৩৪৫৬৭৮৯".indexOf(digit))
  .replace(/[०-९]/g, (digit) => "०१२३४५६७८९".indexOf(digit))
  .replace(/[୦-୯]/g, (digit) => "୦୧୨୩୪୫୬୭୮୯".indexOf(digit));

const amountMatch = normalizedText.match(/-?[\d,]+(?:\.\d+)?/);

    if (!amountMatch) {
      setMessage("I couldn't identify an amount. Please try again.");
      return;
    }

    const amount = Number(amountMatch[0].replace(/,/g, ""));

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Please provide a valid amount.");
      return;
    }

    let type = "";

    if (
      
      /udhaar|credit|borrow|owed|due|baki|dhare|বাকি|ধার|ଉଧାର|ବାକି|उधार|बाकी/
    ) {
      type = "Credit";
    } else if (
      
      /expense|spent|paid|purchase|bought|cost|khoroch|khorcha|kinchi|খরচ|কিনেছি|ଖର୍ଚ୍ଚ|କିଣିଲି|खर्च|खरीदा/.test(lower)
    ) {
      type = "Expense";
    } else if (
      
      /sale|sold|earning|earned|received|bikri|becha|বিক্রি|বিক্রि|ବିକ୍ରି|ବିକିଲି|बेचा|बिक्री/.test(lower)
    ) {
      type = "Sale";
    }

    if (!type) {
      setMessage("I couldn't identify whether this is a sale, expense or credit. Please try a clearer sentence.");
      return;
    }

    const description = text.replace(amountMatch[0], "").trim();

    setDraft({
      id: Date.now(),
      title: description || `${type} transaction`,
      type,
      amount,
    });

    setMessage("Please review the transaction before saving.");
    speak(`I understood ${type} of rupees ${amount}. Please confirm.`);
  }

  
function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  setVoiceError("");

  if (!SpeechRecognition) {
    const message =
      "Voice recognition is not supported. Please use Chrome or manual entry.";
    setVoiceError(message);
    setMessage(message);
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = languageCodes[language];
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    setListening(true);
    setVoiceError("");
    setMessage("Listening... Speak now.");
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();

    if (!transcript) {
      const message = "I couldn't understand. Please try speaking again.";
      setVoiceError(message);
      setMessage(message);
      return;
    }

    setVoiceError("");
    setManualText(transcript);
    understandTransaction(transcript);
  };

  recognition.onerror = (event) => {
    let message = "Something went wrong. Please try again.";

    if (event.error === "no-speech") {
      message = "No speech detected. Please speak again.";
    } else if (
      event.error === "not-allowed" ||
      event.error === "service-not-allowed"
    ) {
      message = "Microphone permission denied. Please allow microphone access.";
    } else if (event.error === "audio-capture") {
      message = "Microphone not found. Check your microphone.";
    } else if (event.error === "network") {
      message = "Voice recognition needs an internet connection.";
    }

    setVoiceError(message);
    setMessage(message);
  };

  recognition.onend = () => {
    setListening(false);
  };

  try {
    recognition.start();
  } catch (error) {
    setListening(false);
    setVoiceError("Could not start the microphone. Please try again.");
    setMessage("Could not start the microphone. Please try again.");
  }
}

  async function confirmTransaction() {
  if (!draft || saving) return;

  setSaving(true);

  try {
    const response = await fetch(`${API_URL}/api/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: draft.title,
        type: draft.type,
        amount: draft.amount,
      }),
    });

    if (!response.ok) {
      throw new Error("Could not save transaction");
    }

    const savedTransaction = await response.json();

    setTransactions((previous) => [savedTransaction, ...previous]);
    setMessage("Transaction saved successfully!");
    speak("Your transaction has been saved.");
    setDraft(null);
    setManualText("");
  } catch (error) {
    
    setMessage(
  error.message === "Failed to fetch"
    ? "Backend is not running. Please start the backend server."
    : error.message
);
  } finally {
    setSaving(false);
  }
}
async function editTransaction(transaction) {
  const title = window.prompt("Enter transaction description:", transaction.title);
  if (title === null) return;

  const amountText = window.prompt("Enter transaction amount:", transaction.amount);
  if (amountText === null) return;

  const amount = Number(amountText);

  if (!title.trim() || !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid description and positive amount.");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/api/transactions/${transaction.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          type: transaction.type,
          amount,
        }),
      }
    );

    if (!response.ok) throw new Error("Update failed");

    const updated = await response.json();

    setTransactions((previous) =>
      previous.map((item) =>
        item.id === updated.id ? updated : item
      )
    );

    setMessage("Transaction updated successfully!");
  } catch {
    setMessage("Could not update transaction. Check the backend.");
  }
}

async function deleteTransaction(id) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this transaction?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_URL}/api/transactions/${id}`,
      { method: "DELETE" }
    );

    if (!response.ok) throw new Error("Delete failed");

    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setMessage("Transaction deleted successfully!");
  } catch {
    setMessage("Could not delete transaction. Check the backend.");
  }
}


  function cancelDraft() {
    setDraft(null);
    setMessage("Transaction cancelled. You can try again.");
  }

  function exportTransactions() {
  if (transactions.length === 0) {
    setMessage("No transactions available to export.");
    return;
  }

  const headers = ["Title", "Type", "Amount", "Date"];

  const rows = transactions.map((transaction) => [
    transaction.title,
    transaction.type,
    transaction.amount,
    transaction.created_at,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "voxkhata-transactions.csv";
  link.click();

  URL.revokeObjectURL(url);
  setMessage("Transactions exported successfully!");
}
  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">V</div>
          <div>
            <h1>VoxKhata</h1>
            <p>Your Business, Just a Conversation Away</p>
          </div>
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="language"
        >
          <option>English</option>
          <option>Hindi</option>
          <option>Bengali</option>
          <option>Odia</option>
        </select>
      </header>

      <main className="container">
        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR BUSINESS ASSISTANT</p>
            <h2>Namaste! 👋</h2>
            <p>
              Tell me what happened in your business today.
              I'll take care of your records.
            </p>
          </div>
        </section>

        <section className="voice-section">
          <div className="voice-circle">🎙️</div>
          <h2>Talk to VoxKhata</h2>
          <p>Speak naturally. I'll understand your transactions.</p>

          <button
  className="mic-button"
  type="button"
  onClick={startListening}
  disabled={listening}
>
  <span>🎤</span> {listening ? "Listening..." : "Start Speaking"}
</button>

{voiceError && (
  <div className="voice-error">
    <p>{voiceError}</p>

    <button
      type="button"
      onClick={startListening}
      disabled={listening}
    >
      Try Again
    </button>
  </div>
)}

<p className="voice-hint">
  Supports Hindi, Bengali, Odia and English
</p>

          <p role="status">{message}</p>

          <div className="manual-entry">
            <p><strong>Or enter a transaction manually</strong></p>
            <input
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Example: Sold vegetables for 500"
            />
            <button
              type="button"
              className="view-button"
              onClick={() => understandTransaction(manualText)}
            >
              Understand Transaction
            </button>
          </div>

          {draft && (
            <div className="transaction-preview">
              <h3>Confirm Transaction</h3>
              <p><strong>Description:</strong> {draft.title}</p>
              <p><strong>Type:</strong> {draft.type}</p>
              <p><strong>Amount:</strong> ₹{draft.amount.toLocaleString("en-IN")}</p>
              
              <button
  type="button"
  className="mic-button"
  onClick={confirmTransaction}
  disabled={saving}
>
  {saving ? "Saving..." : "Confirm & Save"}
</button>
              <button type="button" className="view-button" onClick={cancelDraft}>
                Cancel
              </button>
            </div>
          )}
        </section>

        <section className="dashboard">
          <div className="section-heading">
            <div>
              <p className="eyebrow">BUSINESS OVERVIEW</p>
              <h2>Today's Summary</h2>
            </div>
            <span className="today">Today</span>
          </div>

<div className="transaction-filters">
  <input
    type="text"
    placeholder="Search transactions..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={filterType}
    onChange={(e) => setFilterType(e.target.value)}
  >
    <option value="All">All Transactions</option>
    <option value="Sale">Sales</option>
    <option value="Expense">Expenses</option>
    <option value="Credit">Credits</option>
  </select>

  <select
  value={dateFilter}
  onChange={(e) => setDateFilter(e.target.value)}
>
  <option value="All">All Dates</option>
  <option value="Today">Today</option>
  <option value="Last 7 Days">Last 7 Days</option>
  <option value="Last 30 Days">Last 30 Days</option>

  <option value="Custom">Custom Date Range</option>
</select>

{dateFilter === "Custom" && (
  <div>
    <label>
      Start Date:
      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />
    </label>

    <label>
      End Date:
      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
      />
    </label>
  </div>
)}
</div>
          <div className="stats-grid">
            <div className="stat-card sales">
              <span>↗</span>
              <p>Total Sales</p>
              <h3>₹{sales.toLocaleString("en-IN")}</h3>
            </div>

            <div className="stat-card expenses">
              <span>↙</span>
              <p>Total Expenses</p>
              <h3>₹{expenses.toLocaleString("en-IN")}</h3>
            </div>

            <div className="stat-card profit">
              <span>₹</span>
              <p>Estimated Profit</p>
              <h3>₹{profit.toLocaleString("en-IN")}</h3>
            </div>

            <div className="stat-card pending">
              <span>◷</span>
              <p>Pending Payments</p>
              <h3>₹{pending.toLocaleString("en-IN")}</h3>
            </div>
          </div>
        </section>

<section className="period-summaries">
  <div className="section-heading">
    <div>
      <p className="eyebrow">TODAY'S PERFORMANCE</p>
      <h2>Daily Summary</h2>
    </div>
  </div>

  <div style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px"
  }}>
    <div className="stat-card sales">
      <p>Today's Sales</p>
      <h3>₹{(summary?.today?.sales ?? 0).toLocaleString("en-IN")}</h3>
    </div>

    <div className="stat-card expenses">
      <p>Today's Expenses</p>
      <h3>₹{(summary?.today?.expenses ?? 0).toLocaleString("en-IN")}</h3>
    </div>

    <div className="stat-card profit">
      <p>Today's Profit</p>
      <h3>₹{(summary?.today?.profit ?? 0).toLocaleString("en-IN")}</h3>
    </div>
  </div>

  <div className="section-heading" style={{ marginTop: "28px" }}>
    <div>
      <p className="eyebrow">LAST 7 DAYS</p>
      <h2>Weekly Summary</h2>
    </div>
  </div>

  <div style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px"
  }}>
    <div className="stat-card sales">
      <p>Weekly Sales</p>
      <h3>₹{(summary?.week?.sales ?? 0).toLocaleString("en-IN")}</h3>
    </div>

    <div className="stat-card expenses">
      <p>Weekly Expenses</p>
      <h3>₹{(summary?.week?.expenses ?? 0).toLocaleString("en-IN")}</h3>
    </div>

    <div className="stat-card profit">
      <p>Weekly Profit</p>
      <h3>₹{(summary?.week?.profit ?? 0).toLocaleString("en-IN")}</h3>
    </div>
  </div>
</section>

<section className="chart-section">
  <div className="section-heading">
    <div>
      <p className="eyebrow">BUSINESS ANALYTICS</p>
      <h2>Sales vs Expenses</h2>
    </div>
  </div>

  <div style={{ width: "100%", height: "300px" }}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip
          formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
        />
        <Legend />
        <Bar dataKey="amount" name="Amount" fill="#4f46e5" />
      </BarChart>
    </ResponsiveContainer>
  </div>

  <div className="section-heading" style={{ marginTop: "30px" }}>
  <div>
    <p className="eyebrow">LAST 7 DAYS</p>
    <h2>Daily Sales & Expenses Trend</h2>
  </div>
</div>

<div style={{ width: "100%", height: "300px" }}>
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={dailyTrendData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="day" />
      <YAxis />
      <Tooltip
        formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
      />
      <Legend />
      <Bar dataKey="Sales" fill="#16a34a" />
      <Bar dataKey="Expenses" fill="#dc2626" />
    </BarChart>
  </ResponsiveContainer>
</div>
</section>
        <section className="transactions">
          
          <div className="section-heading">
  <div>
    <p className="eyebrow">YOUR BUSINESS ACTIVITY</p>
    <h2>Recent Transactions</h2>
  </div>

  <button
    type="button"
    className="mic-button"
    onClick={exportTransactions}
  >
    Export CSV
  </button>
</div>

          {loading ? (
  <p>Loading transactions...</p>
) : filteredTransactions.map((transaction) => (
            <div className="transaction-row" key={transaction.id}>
              <div className="transaction-icon">
                {transaction.type === "Sale" ? "↗" : "↙"}
              </div>

              <div className="transaction-info">
  <strong>{transaction.title}</strong>
  <span>{transaction.type}</span>
  <small>
    {transaction.created_at
      ? new Date(transaction.created_at.replace(" ", "T") + "Z").toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short"
        })
      : "Date unavailable"}
  </small>
</div>

              <strong className={transaction.type === "Sale" ? "positive" : "negative"}>
                {transaction.type === "Sale" ? "+" : "-"}₹
                {transaction.amount.toLocaleString("en-IN")}
              </strong>


<div className="transaction-actions">
  <button
    type="button"
    onClick={() => editTransaction(transaction)}
  >
    Edit
  </button>

  <button
    type="button"
    onClick={() => deleteTransaction(transaction.id)}
  >
    Delete
  </button>
</div>

            </div>
          ))}

          {!loading && filteredTransactions.length === 0 && (
  <p>No matching transactions found.</p>
)}
        </section>

        <footer>
          <p>Made for India's small business owners.</p>
          <strong>VoxKhata © 2026</strong>
        </footer>
      </main>
    </div>
  );
}

export default App;
