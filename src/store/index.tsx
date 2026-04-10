import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PiggyBankData, Income, Spending, Subscription, Budget } from '../types';

interface AppContextType {
  data: PiggyBankData;
  addIncome: (income: Income) => void;
  removeIncome: (id: string) => void;
  addSpending: (spending: Spending) => void;
  removeSpending: (id: string) => void;
  addSubscription: (subscription: Subscription) => void;
  removeSubscription: (id: string) => void;
  addBudget: (budget: Budget) => void;
  removeBudget: (id: string) => void;
  importData: (importedData: PiggyBankData) => void;
}

const defaultData: PiggyBankData = {
  incomes: [],
  spendings: [],
  subscriptions: [],
  budgets: [],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'piggy_bank_data';

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<PiggyBankData>(defaultData);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          setData(JSON.parse(stored));
        } catch (e) {
          console.error("Failed to parse stored data", e);
        }
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded && typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isLoaded]);

  const addIncome = (income: Income) => setData(prev => ({ ...prev, incomes: [...prev.incomes, income] }));
  const removeIncome = (id: string) => setData(prev => ({ ...prev, incomes: prev.incomes.filter(i => i.id !== id) }));

  const addSpending = (spending: Spending) => setData(prev => ({ ...prev, spendings: [...prev.spendings, spending] }));
  const removeSpending = (id: string) => setData(prev => ({ ...prev, spendings: prev.spendings.filter(s => s.id !== id) }));

  const addSubscription = (subscription: Subscription) => setData(prev => ({ ...prev, subscriptions: [...prev.subscriptions, subscription] }));
  const removeSubscription = (id: string) => setData(prev => ({ ...prev, subscriptions: prev.subscriptions.filter(s => s.id !== id) }));

  const addBudget = (budget: Budget) => setData(prev => {
    const existing = prev.budgets.find(b => b.category === budget.category);
    if (existing) {
       return { ...prev, budgets: prev.budgets.map(b => b.category === budget.category ? budget : b) };
    }
    return { ...prev, budgets: [...prev.budgets, budget] };
  });
  const removeBudget = (id: string) => setData(prev => ({ ...prev, budgets: prev.budgets.filter(b => b.id !== id) }));

  const importData = (importedData: PiggyBankData) => setData(importedData);

  return (
    <AppContext.Provider value={{
      data, addIncome, removeIncome, addSpending, removeSpending,
      addSubscription, removeSubscription, addBudget, removeBudget, importData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};