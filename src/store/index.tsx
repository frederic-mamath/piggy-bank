import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PiggyBankData, Income, Spending, Subscription, Budget, Category, SubCategory } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AppContextType {
  data: PiggyBankData;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  removeCategory: (id: string) => void;
  addSubCategory: (subCategory: SubCategory) => void;
  updateSubCategory: (id: string, subCategory: Partial<SubCategory>) => void;
  removeSubCategory: (id: string) => void;
  addIncome: (income: Income) => void;
  removeIncome: (id: string) => void;
  addSpending: (spending: Spending) => void;
  updateSpending: (id: string, spending: Partial<Spending>) => void;
  removeSpending: (id: string) => void;
  addSubscription: (subscription: Subscription) => void;
  updateSubscription: (id: string, subscription: Partial<Subscription>) => void;
  removeSubscription: (id: string) => void;
  addBudget: (budget: Budget) => void;
  removeBudget: (id: string) => void;
  importData: (importedData: PiggyBankData) => void;
}

const defaultData: PiggyBankData = {
  categories: [],
  subCategories: [],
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
          const parsed = JSON.parse(stored);
          
          // Migration from old string categories to new Category entities
          const migratedCategories: Category[] = parsed.categories || [];
          const getOrCreateCategory = (catName: string) => {
             let cat = migratedCategories.find(c => c.name === catName);
             if (!cat) {
               cat = { id: uuidv4(), name: catName };
               migratedCategories.push(cat);
             }
             return cat.id;
          };

          const migratedSubCategories: SubCategory[] = parsed.subCategories || [];
          const getOrCreateSubCategory = (catId: string, name: string) => {
             let subCat = migratedSubCategories.find(sc => sc.categoryId === catId && sc.name === name);
             if (!subCat) {
               subCat = { id: uuidv4(), categoryId: catId, name };
               migratedSubCategories.push(subCat);
             }
             return subCat.id;
          };

          if (parsed.spendings) {
             parsed.spendings = parsed.spendings.map((s: any) => {
               if (s.category && !s.categoryId) {
                 s.categoryId = getOrCreateCategory(s.category);
                 delete s.category;
               }
               if (s.categoryId && !s.subCategoryId) {
                 const parentCat = migratedCategories.find((c: any) => c.id === s.categoryId);
                 const name = parentCat ? parentCat.name : "General";
                 s.subCategoryId = getOrCreateSubCategory(s.categoryId, name);
               }
               return s;
             });
          }
          if (parsed.subscriptions) {
             parsed.subscriptions = parsed.subscriptions.map((s: any) => {
               if (s.category && !s.categoryId) {
                 s.categoryId = getOrCreateCategory(s.category);
                 delete s.category;
               }
               if (s.categoryId && !s.subCategoryId) {
                 const parentCat = migratedCategories.find((c: any) => c.id === s.categoryId);
                 const name = parentCat ? parentCat.name : "General";
                 s.subCategoryId = getOrCreateSubCategory(s.categoryId, name);
               }
               return s;
             });
          }
          if (parsed.budgets) {
             parsed.budgets = parsed.budgets.map((b: any) => {
               if (b.category && !b.categoryId) {
                 b.categoryId = getOrCreateCategory(b.category);
                 delete b.category;
               }
               if (b.categoryId && !b.subCategoryId) {
                 const parentCat = migratedCategories.find((c: any) => c.id === b.categoryId);
                 const name = parentCat ? parentCat.name : "General";
                 b.subCategoryId = getOrCreateSubCategory(b.categoryId, name);
               }
               return b;
             });
          }
          parsed.categories = migratedCategories;
          parsed.subCategories = migratedSubCategories;

          setData({ ...defaultData, ...parsed });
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

  const addCategory = (category: Category) => setData(prev => ({ ...prev, categories: [...prev.categories, category] }));
  const updateCategory = (id: string, updates: Partial<Category>) => setData(prev => ({
     ...prev, 
     categories: prev.categories.map(c => c.id === id ? { ...c, ...updates } : c) 
  }));
  const removeCategory = (id: string) => setData(prev => ({ 
      ...prev, 
      categories: prev.categories.filter(c => c.id !== id),
      // We don't cascade delete here because the UI will block deletion if children exist.
  }));

  const addSubCategory = (subCategory: SubCategory) => setData(prev => ({ ...prev, subCategories: [...prev.subCategories, subCategory] }));
  const updateSubCategory = (id: string, updates: Partial<SubCategory>) => setData(prev => ({
     ...prev, 
     subCategories: prev.subCategories.map(sc => sc.id === id ? { ...sc, ...updates } : sc) 
  }));
  const removeSubCategory = (id: string) => setData(prev => ({ 
      ...prev, 
      subCategories: prev.subCategories.filter(sc => sc.id !== id),
      spendings: prev.spendings.filter(s => s.subCategoryId !== id),
      subscriptions: prev.subscriptions.filter(s => s.subCategoryId !== id),
      budgets: prev.budgets.filter(b => b.subCategoryId !== id)
  }));

  const addIncome = (income: Income) => setData(prev => ({ ...prev, incomes: [...prev.incomes, income] }));
  const removeIncome = (id: string) => setData(prev => ({ ...prev, incomes: prev.incomes.filter(i => i.id !== id) }));

  const addSpending = (spending: Spending) => setData(prev => ({ ...prev, spendings: [...prev.spendings, spending] }));
  const updateSpending = (id: string, updates: Partial<Spending>) => setData(prev => ({
     ...prev,
     spendings: prev.spendings.map(s => s.id === id ? { ...s, ...updates } : s)
  }));
  const removeSpending = (id: string) => setData(prev => ({ ...prev, spendings: prev.spendings.filter(s => s.id !== id) }));

  const addSubscription = (subscription: Subscription) => setData(prev => ({ ...prev, subscriptions: [...prev.subscriptions, subscription] }));
  const updateSubscription = (id: string, updates: Partial<Subscription>) => setData(prev => ({
     ...prev,
     subscriptions: prev.subscriptions.map(s => s.id === id ? { ...s, ...updates } : s)
  }));
  const removeSubscription = (id: string) => setData(prev => ({ ...prev, subscriptions: prev.subscriptions.filter(s => s.id !== id) }));

  const addBudget = (budget: Budget) => setData(prev => {
    const existing = prev.budgets.find(b => b.subCategoryId === budget.subCategoryId);
    if (existing) {
       return { ...prev, budgets: prev.budgets.map(b => b.subCategoryId === budget.subCategoryId ? budget : b) };
    }
    return { ...prev, budgets: [...prev.budgets, budget] };
  });
  const removeBudget = (id: string) => setData(prev => ({ ...prev, budgets: prev.budgets.filter(b => b.id !== id) }));

  const importData = (importedData: PiggyBankData) => setData(importedData);

  return (
    <AppContext.Provider value={{
      data, addCategory, updateCategory, removeCategory, 
      addSubCategory, updateSubCategory, removeSubCategory,
      addIncome, removeIncome, addSpending, updateSpending, removeSpending,
      addSubscription, updateSubscription, removeSubscription, addBudget, removeBudget, importData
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