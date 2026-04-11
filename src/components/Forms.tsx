import { useState } from 'react';
import { useAppContext } from '../store';
import { v4 as uuidv4 } from 'uuid';
import { Category, SubCategory } from '../types';
import { CategorySelect, SubCategorySelect, useCategoryResolvers } from './CategorySelects';

export const Forms = () => {
  const { addIncome, addSpending, addSubscription, addBudget } = useAppContext();
  const { resolveCategoryId, resolveSubCategoryId } = useCategoryResolvers();
  
  // Income State
  const [incName, setIncName] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incStart, setIncStart] = useState('');

  // Spending State
  const [spName, setSpName] = useState('');
  const [spPrice, setSpPrice] = useState('');
  const [spDate, setSpDate] = useState('');
  const [spCat, setSpCat] = useState<Category | string | null>(null);
  const [spSubCat, setSpSubCat] = useState<SubCategory | string | null>(null);

  // Sub State
  const [subName, setSubName] = useState('');
  const [subPrice, setSubPrice] = useState('');
  const [subStart, setSubStart] = useState('');
  const [subCat, setSubCat] = useState<Category | string | null>(null);
  const [subSubCat, setSubSubCat] = useState<SubCategory | string | null>(null);

  // Budget State
  const [budCat, setBudCat] = useState<Category | string | null>(null);
  const [budSubCat, setBudSubCat] = useState<SubCategory | string | null>(null);
  const [budAmount, setBudAmount] = useState('');

  const inputClass = "w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all";
  const btnClass = "w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors";
  const cardClass = "bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6";
  const titleClass = "text-xl font-bold text-gray-800 mb-4";

  return (
    <div className="space-y-6">
      {/* Income Form */}
      <div className={cardClass}>
        <h3 className={titleClass}>Add Income</h3>
        <div className="space-y-3">
          <input className={inputClass} placeholder="Name" value={incName} onChange={(e) => setIncName(e.target.value)} />
          <input className={inputClass} type="number" placeholder="Amount/Month" value={incAmount} onChange={(e) => setIncAmount(e.target.value)} />
          <input className={inputClass} placeholder="Start Date (YYYY-MM-DD)" value={incStart} onChange={(e) => setIncStart(e.target.value)} />
          <button className={btnClass} onClick={() => {
            if (!incName || !incAmount || !incStart) return;
            addIncome({ id: uuidv4(), name: incName, amountPerMonth: Number(incAmount), startDate: incStart });
            setIncName(''); setIncAmount(''); setIncStart('');
          }}>
            Add Income
          </button>
        </div>
      </div>

      {/* Spending Form */}
      <div className={cardClass}>
        <h3 className={titleClass}>Add Spending</h3>
        <div className="space-y-3">
          <input className={inputClass} placeholder="Name" value={spName} onChange={(e) => setSpName(e.target.value)} />
          <input className={inputClass} type="number" placeholder="Price" value={spPrice} onChange={(e) => setSpPrice(e.target.value)} />
          <input className={inputClass} placeholder="Date (YYYY-MM-DD)" value={spDate} onChange={(e) => setSpDate(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <CategorySelect value={spCat} onChange={(val: any) => { setSpCat(val); setSpSubCat(null); }} label="Category" />
            <SubCategorySelect value={spSubCat} onChange={setSpSubCat} label="Sub-Category (Optional)" parentCategoryVal={spCat} />
          </div>
          <button className={btnClass} onClick={() => {
            const catId = resolveCategoryId(spCat);
            if (!spName || !spPrice || !spDate || !catId) return;
            const subCatId = resolveSubCategoryId(catId, spSubCat);
            addSpending({ id: uuidv4(), name: spName, price: Number(spPrice), date: spDate, categoryId: catId, subCategoryId: subCatId });
            setSpName(''); setSpPrice(''); setSpDate(''); setSpCat(null); setSpSubCat(null);
          }}>
            Add Spending
          </button>
        </div>
      </div>

      {/* Subscription Form */}
      <div className={cardClass}>
        <h3 className={titleClass}>Add Subscription</h3>
        <div className="space-y-3">
          <input className={inputClass} placeholder="Name" value={subName} onChange={(e) => setSubName(e.target.value)} />
          <input className={inputClass} type="number" placeholder="Price/Month" value={subPrice} onChange={(e) => setSubPrice(e.target.value)} />
          <input className={inputClass} placeholder="Start Date (YYYY-MM-DD)" value={subStart} onChange={(e) => setSubStart(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <CategorySelect value={subCat} onChange={(val: any) => { setSubCat(val); setSubSubCat(null); }} label="Category" />
            <SubCategorySelect value={subSubCat} onChange={setSubSubCat} label="Sub-Category (Optional)" parentCategoryVal={subCat} />
          </div>
          <button className={btnClass} onClick={() => {
            const catId = resolveCategoryId(subCat);
            if (!subName || !subPrice || !subStart || !catId) return;
            const subCatId = resolveSubCategoryId(catId, subSubCat);
            addSubscription({ id: uuidv4(), name: subName, pricePerMonth: Number(subPrice), startDate: subStart, categoryId: catId, subCategoryId: subCatId });
            setSubName(''); setSubPrice(''); setSubStart(''); setSubCat(null); setSubSubCat(null);
          }}>
            Add Subscription
          </button>
        </div>
      </div>

      {/* Budget Form */}
      <div className={cardClass}>
        <h3 className={titleClass}>Set Budget Envelope</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <CategorySelect value={budCat} onChange={(val: any) => { setBudCat(val); setBudSubCat(null); }} label="Category" />
            <SubCategorySelect value={budSubCat} onChange={setBudSubCat} label="Sub-Category (Optional)" parentCategoryVal={budCat} />
          </div>
          <input className={inputClass} type="number" placeholder="Target Amount" value={budAmount} onChange={(e) => setBudAmount(e.target.value)} />
          <button className={btnClass} onClick={() => {
            const catId = resolveCategoryId(budCat);
            if (!catId || !budAmount) return;
            const subCatId = resolveSubCategoryId(catId, budSubCat);
            addBudget({ id: uuidv4(), categoryId: catId, subCategoryId: subCatId, targetAmount: Number(budAmount) });
            setBudCat(null); setBudSubCat(null); setBudAmount('');
          }}>
            Set Budget
          </button>
        </div>
      </div>
    </div>
  );
};