# Finance Tracker

## Overview
Finance Tracker is a simple web application designed to help users manage their financial accounts, track bills, monitor investments, and visualize debt and savings over time. The application allows users to input and maintain account balances, paycheck details, scheduled investments, and extra payments on debts.

## Features
- **Account Management**: Add, edit, and view various accounts and their balances.
- **Paycheck Tracking**: Input and maintain paycheck cadence and amounts.
- **Bill Management**: Track monthly, weekly, quarterly, and annual bills and subscriptions.
- **Credit Card Tracking**: Manage credit card balances, APRs, and split balances.
- **Investment Tracking**: Monitor investment account balances and scheduled investments.
- **Extra Payments**: Track extra payments on debts and savings.
- **Scenarios & Allocation**: Create reusable allocation scenarios (debt / savings / investments), set cash buffers and savings goals, and include/exclude optional bills to see different strategies.
- **Projection Charts**: Multi-year projections with line and stacked-bar charts to show debt burndown, savings & investments, investment growth, monthly debt payments, and cumulative allocations.

## Project Structure
```
finance-tracker
├── src
│   ├── main.js
│   ├── App.vue
│   ├── components
│   │   ├── AccountList.vue
│   │   ├── AccountForm.vue
│   │   ├── PaycheckForm.vue
│   │   ├── BillList.vue
│   │   ├── BillForm.vue
│   │   ├── CreditCardList.vue
│   │   ├── CreditCardForm.vue
│   │   ├── CreditCardBalanceForm.vue
│   │   ├── InvestmentList.vue
│   │   ├── InvestmentForm.vue
│   │   ├── ScheduledInvestmentForm.vue
│   │   ├── ExtraPaymentForm.vue
│   │   ├── ScenarioPanel.vue
│   │   └── ProjectionChart.vue
│   ├── stores
│   │   ├── accounts.js
│   │   ├── paychecks.js
│   │   ├── bills.js
│   │   ├── creditCards.js
│   │   ├── investments.js
│   │   ├── extraPayments.js
│   │   └── scenarios.js
│   ├── services
│   │   ├── storage.js
│   │   └── projectionCalculator.js
│   ├── utils
│   │   ├── dateHelpers.js
│   │   └── interestCalculator.js
│   └── types
│       └── index.js
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## Setup Instructions
1. Clone the repository:
   ```
   git clone <repository-url>
   cd finance-tracker
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the application:
   ```
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000` (or the port specified in your terminal).

## Usage
- Use the forms to input your financial data.
- Navigate through the components to manage accounts, bills, and investments.
- Utilize the scenario panel to create projections and visualize your financial goals.

### Scenarios
- Set cash buffer and a target savings goal (savings is prioritized until the goal is hit).
- Define an allocation split across debt, savings, and investments, and choose whether to include optional bills.
- Define how investment allocations split across taxable, Roth, and 401(k)/traditional buckets.
- Toggle scenarios on/off without losing data.

### Charts
- **Debt Burndown**: Line chart of total debt over time.
- **Savings & Investments**: Line chart showing savings plus investments by bucket (taxable, Roth, 401k/traditional).
- **Investment Value Forecast**: Projects investment growth using per-account growth rates and contributions.
- **Monthly Debt Payments**: Stacked bars of monthly payments per debt.
- **Month-End Balances (Credit Cards & Loans/Mortgages)**: Separate stacked bars for month-end balances by debt.
- **Cumulative Allocations**: Lines showing total dollars allocated to debt, savings, and investments.
- Horizon selector supports 1/2/3/5/10/15/20 year projections; x-axis labels use `MM/YY`.

## License
See `LICENSE` for the noncommercial license terms.
