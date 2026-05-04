# 📊 Stock Market Data Analyzer

A **full-stack, professional-grade Stock Market Analysis Platform** that allows users to:

* 📈 Analyze historical stock data
* 📊 Visualize technical indicators
* 🔁 Run trading strategy backtests
* 🚨 Monitor alerts based on market conditions
* 💼 Track portfolio performance

Built using **FastAPI + Next.js**, this project simulates a real-world financial analytics system.

---

## 🚀 Features

### 🔹 Backend (FastAPI)

* Stock data ingestion using **Yahoo Finance**
* SQLite database for persistent storage
* Technical indicators:

  * SMA (20, 50)
  * RSI (14)
  * MACD
  * Bollinger Bands
* Strategy backtesting:

  * SMA crossover strategy
  * Metrics: PnL, Sharpe Ratio, Drawdown, Win Rate
* Portfolio tracking system
* Alert system:

  * RSI-based alerts
  * Bollinger Band alerts
* Scheduler for automated updates

---

### 🔹 Frontend (Next.js + Tailwind)

* Modern **dark-themed financial dashboard**
* Interactive charts (Recharts)
* Live ticker search
* KPI cards:

  * Price
  * RSI
  * SMA indicators
* Backtest results panel
* Signal analysis panel
* Watchlist management
* Alert display panel

---

## 🏗️ Project Architecture

```
Data Source (Yahoo Finance)
        ↓
Ingestion Layer (yfinance)
        ↓
SQLite Database
        ↓
Indicator Engine (TA library)
        ↓
Backtesting Engine
        ↓
FastAPI Backend
        ↓
Next.js Frontend Dashboard
```

---

## 📁 Project Structure

```
stock-market-analyzer/
│
├── backend/
│   ├── api/
│   ├── src/
│   ├── db/
│   ├── jobs/
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/stock-market-analyzer.git
cd stock-market-analyzer
```

---

## 🔧 Backend Setup

```bash
cd backend

python -m venv venv
venv\Scripts\activate   # Windows

pip install -r requirements.txt

uvicorn api.app:app --reload
```

🔗 Backend runs at:
👉 http://127.0.0.1:8000
👉 Swagger Docs: http://127.0.0.1:8000/docs

---

## 🎨 Frontend Setup

```bash
cd frontend

npm install
npm run dev
```

🔗 Frontend runs at:
👉 http://localhost:3000

---

## 🔥 First-Time Usage

Before using dashboard:

1. Open Swagger UI
2. Run:

```
POST /refresh/AAPL
POST /refresh/MSFT
POST /refresh/NVDA
```

3. Then open frontend → data will load

---

## 📊 API Endpoints

| Endpoint            | Description              |
| ------------------- | ------------------------ |
| `/refresh/{ticker}` | Fetch & store stock data |
| `/chart/{ticker}`   | Get chart data           |
| `/signal/{ticker}`  | Get latest signal        |
| `/backtest/sma`     | Run SMA strategy         |
| `/alerts`           | Manage alerts            |
| `/positions`        | Portfolio positions      |

---

## 🧠 Strategy Used

### SMA Crossover Strategy

* BUY → SMA20 crosses above SMA50
* SELL → SMA20 crosses below SMA50

---

## 📈 Backtesting Metrics

* Total Profit/Loss
* Sharpe Ratio
* Max Drawdown
* Win Rate
* Trade Count

---

## 🚨 Alerts Supported

* RSI below threshold (oversold)
* Price below Bollinger lower band

---

## 🐳 Docker Support

```bash
cd backend
docker build -t stock-api .
docker run -p 8000:8000 stock-api
```

---

## 🎯 Use Cases

* Academic project (final year / minor / major)
* Portfolio project for GitHub
* Financial data analysis learning
* Algorithmic trading simulation

---

## 🧑‍💻 Tech Stack

**Backend**

* FastAPI
* Python
* Pandas / NumPy
* TA (Technical Analysis)
* SQLite

**Frontend**

* Next.js
* Tailwind CSS
* Recharts
* Lucide Icons

---

## 📌 Future Enhancements

* 🔔 Email / Telegram alerts
* 📊 Candlestick charts
* 🤖 ML-based predictions
* ☁️ Cloud deployment (AWS/Vercel)
* 📱 Mobile responsive enhancements

---

## 🙌 Acknowledgements

Special thanks to:

* Open-source libraries
* Yahoo Finance API
* Academic mentors & guidance


---

## ⭐ If you like this project

Give it a ⭐ on GitHub and share!

---
