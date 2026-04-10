export interface Income {
  id: string;
  name: string;
  amountPerMonth: number;
  startDate: string; // ISO format YYYY-MM-DD
  endDate?: string;
}

export interface Spending {
  id: string;
  name: string;
  price: number;
  date: string; // ISO format YYYY-MM-DD
  category: string;
}

export interface Subscription {
  id: string;
  name: string;
  pricePerMonth: number;
  startDate: string; // ISO format YYYY-MM-DD
  endDate?: string;
  goalDescription?: string;
  category: string;
}

export interface Budget {
  id: string;
  category: string;
  targetAmount: number;
}

export interface PiggyBankData {
  incomes: Income[];
  spendings: Spending[];
  subscriptions: Subscription[];
  budgets: Budget[];
}