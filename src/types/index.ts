export interface Category {
  id: string;
  name: string;
  color?: string;
}

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  color?: string;
}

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
  categoryId: string;
  subCategoryId: string;
}

export interface Subscription {
  id: string;
  name: string;
  pricePerMonth: number;
  startDate: string; // ISO format YYYY-MM-DD
  endDate?: string;
  goalDescription?: string;
  categoryId: string;
  subCategoryId: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  subCategoryId: string;
  targetAmount: number;
}

export interface PiggyBankData {
  categories: Category[];
  subCategories: SubCategory[];
  incomes: Income[];
  spendings: Spending[];
  subscriptions: Subscription[];
  budgets: Budget[];
}