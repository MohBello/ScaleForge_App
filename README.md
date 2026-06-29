# ScaleForge — Dropshipping Operating System

**ScaleForge** is a high-performance, profit-maximizing dropshipping operating system designed to enable rapid product validation, automated copywriting/script generation, and algorithmic, non-emotional ad scaling. It is built for speed, execution, and early profitability over manual overthinking.

---

## ⚡ Core Objectives
* **Rapid Validation**: Test and validate emerging products within **48–72 hours** using strict rules.
* **Profit Intelligence**: Identify exact Break-even CPAs and margin safety zones before launching ad spend.
* **Sourcing Security**: Compare fulfillment partners (CJ, Zendrop) and automatically unlock private sourcing agent rates when scaling.
* **Creative Domination**: Automatically write high-converting landing page copies and 3 TikTok ad script angles (Pain Point, Desire, Curiosity).
* **Non-Emotional Scaling**: Remove feeling from media buying by implementing hard code rules to KILL, OPTIMIZE, or SCALE campaigns.

---

## 🏗️ System Architecture

ScaleForge uses a modern, separated client-server stack:
* **Frontend**: Next.js App Router (React) styled with a premium Zinc/shadcn dark aesthetic. It renders all interactive calculators, ad scripting editors, live HTML lander previews, and scaling logs.
* **Backend**: FastAPI (Python) modular web service split into independent business logic services (`product`, `profit`, `creative`, `scaling`, `supplier`).
* **Database**: Persistent storage using SQLAlchemy, defaulting to a zero-configuration SQLite database (`scaleforge.db`) inside the workspace for quick local running, while fully supporting PostgreSQL.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18 or higher)
* **Python** (v3.10 or higher)

---

### 1. Backend Setup (FastAPI)

1. Open your terminal in the project root:
   ```bash
   # Create a virtual environment
   python -m venv .venv
   
   # Activate the virtual environment
   # On Windows:
   .venv\Scripts\activate
   # On macOS/Linux:
   source .venv/bin/activate
   ```

2. Install python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. Run the FastAPI development server:
   ```bash
   python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
   ```
   * Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)
   * Database: A local database file `scaleforge.db` will be initialized automatically in the root folder.

---

### 2. Frontend Setup (Next.js)

1. Open a new terminal in the project root and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install node dependencies:
   ```bash
   npm install
   ```

3. Run the Next.js development server:
   ```bash
   npm run dev -- -p 3000
   ```
   * App URL: [http://localhost:3000](http://localhost:3000)

---

## 🛠️ Features & Enforced Logic

### 1. The WPS Scoring Calculator
* Weighted Average: `Winning Probability Score (WPS) = (Virality * 0.3) + (Problem-Solving * 0.3) + (Margin * 0.2) + (Competition * 0.2)`.
* Products with WPS $\ge 75\%$ are recommended for immediate 72-hour testing.

### 2. Strict Ad Scaling Logic
Input your live metrics daily. The Scaling Engine will command:
* **KILL**: No sales after spending $30; OR click-through rate (CTR) is $< 1.0\%$; OR CPA exceeds break-even by $25\%$.
* **SCALE**: Campaign is profitable with CPA $\le 75\%$ of break-even. Scale daily budget by 20% to 35% and duplicate winning ad sets.
* **OPTIMIZE**: High CTR ($\ge 1.5\%$) but low sales. Check page load speeds, checkout friction, or run A/B copy tests.

---

## 🔮 Next Steps & Future Improvements

To transform this operating system into a fully automated dropshipping engine, the following modules are planned:

1. **Production Database**: Swap SQLite for a hosted PostgreSQL database (e.g., Supabase or AWS RDS) by configuring the `DATABASE_URL` environment variable.
2. **Real API Scraping**: Integrate actual scrapers using Selenium, Puppeteer, or third-party scraper APIs to feed real-time trending TikTok and Facebook Ads Library statistics.
3. **Shopify & WooCommerce Sync**: Integrate the Shopify Admin API to automatically launch high-converting landing pages, import products, and sync inventory levels with one click.
4. **Celery & Redis Workers**: Add a Redis cache and Celery background workers to handle heavier tasks (like scraping queues and bulk ad script writes) asynchronously.
5. **Direct Ad Manager API Integration**: Integrate Meta and TikTok Ads APIs to allow the ScaleForge Scaling Engine to automatically pause fatiguing ad sets or increment budgets directly on the ad platforms.
