# Project Context: Piggy Bank

## Project Overview
Piggy Bank is a fully local, offline-first personal finance dashboard application designed to help users build financial visibility, track incomes, spendings, subscriptions, and budgets (envelopes). It utilizes a Sankey diagram to visualize financial flow.

### Mission and Origin
The project stems from a personal journey of overcoming paycheck-to-paycheck living and poor financial habits by implementing strict visibility and budgeting (envelope system). The core philosophy is: "if you can't manage small money, how can you expect to be trusted with big amounts?"

## Core Problems Addressed
Lack of clear visibility into:
1. Income streams
2. Investment allocations
3. Budget envelopes for goals

## Solution
A dashboard providing full visibility over financial data with a primary visualization via a Sankey diagram, plus budget envelopes.

### Key Features
*   **Income Tracker:** Input fields for incomes (start date, end date, name, monthly amount).
*   **Spending Tracker:** Input fields for individual spendings (date, name, price, category).
*   **Subscription Tracker:** Input fields for recurring subscriptions (start date, end date, name, monthly price, goal description, category).
*   **Budget Envelopes:** Set a target budget for each category (e.g., "€300 for Groceries"). Visualizes actual spending against this target.
*   **Local Storage First:** Uses the browser's internal storage (`localStorage` or `IndexedDB`) so the app remembers data between sessions automatically.
*   **JSON Export/Import:** Used specifically for backups, migrating data to another computer, and the Compare feature.
*   **Sankey Diagram:** Uses `@nivo/sankey` (a robust, open-source D3.js based React charting library) to show the flow of money. Data is aggregated by category.
*   **Compare (Delta View):** Import two `.json` files to see a "Delta" view (e.g., a table or bar chart showing the difference like "Food: +€50 this month vs last month") to compare financial changes over time without overwhelming the user with two complex Sankey diagrams.

## Technical Architecture
**Proposed Stack:**
*   **Frontend Framework:** React 19 (Web) + Vite
*   **Styling:** Tailwind CSS
*   **UI Library:** Tailwind CSS with native HTML elements (potential future integration with MUI or Material 3 Web Components)
*   **Data Storage:** Browser `localStorage` / `IndexedDB` with `.json` export/import.
*   **Visualization:** `@nivo/sankey`

## Development Conventions
*   **Privacy First:** Zero network requests for data. All data must reside locally.
*   **Simplicity:** The dashboard inputs should remain frictionless.