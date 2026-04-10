# Piggy Bank

Piggy Bank is a fully local, offline-first personal finance dashboard. It helps you track your incomes, spendings, subscriptions, and budgets to build better financial visibility and achieve your savings goals. The application visualizes your cash flow using an interactive Sankey diagram and securely stores everything locally in your browser.

## Philosophy

"If you can’t manage small money, how can you expect to be trusted with big amounts?"

This tool gives you clarity on your financial habits, showing you where your money goes to help you plan for a better future.

## Core Features

-   **Income Tracker:** Record starting and ending dates for all income sources.
-   **Spending Tracker:** Log individual expenses by date, name, price, and category.
-   **Subscription Tracker:** Manage recurring subscriptions, their costs, categories, and associated goals.
-   **Budget Envelopes:** Set monthly targets per category (e.g., "€300 for Groceries") to track actual spending against planned envelopes.
-   **Sankey Diagram:** A comprehensive visual flow of your money from incomes down to spending categories using the robust, open-source `@nivo/sankey` library.
-   **100% Local Storage:** Your data is never sent to any server. It is saved directly to your browser's local storage.
-   **JSON Export/Import:** Download your data as a `.json` file for backups or migrations.
-   **Compare Files (Delta View):** Import two `.json` files to see a simple "Delta" comparison showing the difference between your financial periods.

## Tech Stack

-   **React 19** (Web application).
-   **Vite** as the frontend build tool.
-   **Tailwind CSS** for rapid and utility-first styling.
-   **@nivo/sankey** for the flow diagram.

## Installation and Setup

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed.

### Getting Started

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/piggy-bank.git
    cd piggy-bank
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or yarn, or pnpm
    ```

3.  **Start the development server:**
    ```bash
    npm run dev
    # or yarn dev, or pnpm dev
    ```

4.  **Open the application:**
    Open your browser and navigate to the provided local URL (typically `http://localhost:5173` or `http://localhost:3000`).

## Usage Guide

1.  **Add Incomes:** Define your monthly income streams.
2.  **Set Budgets:** Establish your envelope targets for the month.
3.  **Log Spendings & Subscriptions:** Track expenses and assign categories. Your dashboard saves automatically as you go.
4.  **Backup Data:** Use "Export JSON" to save a secure backup.
5.  **Compare:** Upload two exported `.json` files to view a "Delta" comparison of your habits.