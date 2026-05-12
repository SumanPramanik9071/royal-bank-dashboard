# 🏦 Royal Bank of India — Banking Dashboard

A premium, fully responsive **multi-view banking dashboard** built with vanilla HTML, CSS, and JavaScript. Features a dark glassmorphic UI, interactive charts, and separate views for every major banking function.

---

## 📁 Project Structure

```
banking-dashboard/
├── login.html      # Authentication — Login page
├── signup.html     # Authentication — 3-Step Registration page
├── auth.css        # Styles for the login & signup pages
├── index.html      # Dashboard App — all views & modals
├── style.css       # Complete design system & styles for the Dashboard
├── app.js          # All interactivity, charts & routing logic
└── README.md       # This documentation
```

---

## 🚀 Step-by-Step Manual

### 1. Installation & Setup
No build tools (like Webpack or Node.js) are required! The app uses vanilla HTML, CSS, and JS.
1. Download or clone this repository to your local machine.
2. Ensure you have an active internet connection (required to load Google Fonts and Chart.js).
3. If you have VS Code, install the **Live Server** extension.

### 2. Starting the Application
1. Open the project folder in VS Code.
2. Right-click on **`login.html`** and select **"Open with Live Server"**.
   - *(Alternative: Just double-click `login.html` to open it in any web browser).*

### 3. Authentication Flow
- **Sign Up:** Click "Create account →" on the login page. Fill out the 3-step wizard (Personal Details, Account Setup with PAN validation, and Password Creation). Submitting the form will redirect you back to the login page.
- **Login:** Enter any test credentials (e.g., `test@rbi.com` and `password123`) and click **Sign In**. You will be securely redirected to the main dashboard.

### 4. Navigating the Dashboard
Once logged in, use the left sidebar to navigate seamlessly between the 7 modules without the page reloading (Single Page Application architecture):

> **Note:** Chart.js is loaded via CDN. An internet connection is required for charts to render.

---

## 🗂️ Views & Features

### ⊞ Dashboard
- Total Balance, Income, Expenses, Savings stat cards with sparkline charts
- Animated counter on page load
- Interactive **Cash Flow** line chart (6M / 1Y / All tabs)
- **Quick Transfer** panel with contact avatars
- Recent Transactions list (last 5)

### ◈ Accounts
- Savings Account, Current Account, Fixed Deposit cards
- Account balance with growth indicators
- Deposit / Withdraw / Statement quick actions per account
- Account Activity bar chart (monthly comparison)

### ↕ Transactions
| Action | Description |
|--------|-------------|
| 💰 Deposit | Modal form — select account, enter amount |
| 💸 Withdraw | Modal form — select account, enter amount |
| ⇄ Transfer | Fund transfer to account / UPI ID |
| ⊕ Pay Bill | Electricity, Water, Internet, Mobile Recharge |

- Full transaction history with **All / Credits / Debits** filter tabs
- Live search in the top bar filters transactions by name

### ◎ Analytics
- Income vs Expenses **bar chart** (monthly)
- Spending by Category **donut chart**
- Budget breakdown list with progress bars (Housing, Food, Transport, Shopping, Others)
- Monthly Net Savings **trend line chart**

### ▣ Cards
- **Credit Cards tab** — limit, amount used, due date, Pay Bill action
- **Debit Cards tab** — linked account, balance, Freeze / Block actions
- Animated card flip-style display for each card
- Freeze / Limit / Details quick actions

### ◬ Investments
- Portfolio Value, Today's Gain, Total Invested, Total Returns stats
- Portfolio Performance **line chart** (12-month)
- Holdings list — Reliance, TCS, HDFC Bank, Infosys
- **Market Watch** — NIFTY 50, SENSEX, NIFTY IT, NIFTY Bank

### ⚙ Settings
- **Profile** — Name, Email, Phone with save
- **Security** — 2FA, Biometric, Transaction Alerts, Login Notifications, PIN change
- **Notifications** — Email, SMS, Push, Marketing toggles
- **Preferences** — Language, Currency, Date Format, Dark Mode

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#07080f` |
| Surface | `rgba(255,255,255,0.04)` |
| Accent (Purple) | `#a78bfa` |
| Accent (Blue) | `#60a5fa` |
| Green | `#34d399` |
| Red | `#f87171` |
| Border | `rgba(255,255,255,0.08)` |
| Font Main | Inter |
| Font Display | Space Grotesk |

---

## 📦 Dependencies

| Library | Version | Purpose |
|---------|---------|---------|
| [Chart.js](https://www.chartjs.org/) | Latest CDN | All charts & sparklines |
| [Google Fonts](https://fonts.google.com/) | — | Inter + Space Grotesk |

---

## ♿ Accessibility

- All `<select>` elements have `aria-label` and `title` attributes
- All `<input>` elements are paired with `<label for="...">` + `aria-label`
- Toggle checkboxes use `aria-label` on the wrapping label
- Tab buttons use `role="tab"` and `aria-selected`
- `-webkit-backdrop-filter` included for Safari support

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|------------|--------|
| `> 1200px` | Full 4-column grid, sidebar always visible |
| `≤ 1200px` | 2-column grid, charts stack |
| `≤ 768px` | Single column, sidebar hidden (hamburger menu) |

---

## 🔧 Customisation

**Change bank name** — update these locations in `index.html`:
- `<title>` tag
- `.logo-text` span in the sidebar
- `.cc-bank` div inside the credit card

**Change accent color** — edit in `style.css`:
```css
:root {
  --accent: #a78bfa;   /* Purple */
  --accent-2: #60a5fa; /* Blue   */
}
```

**Add transactions** — edit the `TX` array in `app.js`:
```js
const TX = [
  { id: 9, name: 'New Entry', date: 'May 12 2026',
    amount: +5000, type: 'income', icon: '💰',
    ibg: 'rgba(52,211,153,.15)', cat: 'Other', cc: '#34d399' },
  ...
];
```

---

## 📄 License

This project is for educational and personal use.  
Built with ❤️ using vanilla HTML · CSS · JavaScript.
