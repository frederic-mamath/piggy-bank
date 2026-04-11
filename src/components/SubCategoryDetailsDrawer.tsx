import { useState } from 'react';
import { useAppContext } from '../store';
import Drawer from '@mui/material/Drawer';
import { X, Calendar, RefreshCw, Edit2, Check } from 'lucide-react';
import { CategorySelect, SubCategorySelect, useCategoryResolvers } from './CategorySelects';
import { Category, SubCategory } from '../types';

interface Props {
  subCategoryId: string | null;
  onClose: () => void;
}

export const SubCategoryDetailsDrawer = ({ subCategoryId, onClose }: Props) => {
  const { data, updateSpending, updateSubscription } = useAppContext();
  const { resolveCategoryId, resolveSubCategoryId } = useCategoryResolvers();
  const [editingId, setEditingId] = useState<string | null>(null);

  // Edit State
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCat, setEditCat] = useState<Category | string | null>(null);
  const [editSubCat, setEditSubCat] = useState<SubCategory | string | null>(null);

  if (!subCategoryId) return null;

  const isRequiresActions = subCategoryId === 'requires-actions';

  const title = isRequiresActions 
    ? 'Requires actions' 
    : (function() {
        const subCategory = data.subCategories.find(sc => sc.id === subCategoryId);
        const category = data.categories.find(c => c.id === subCategory?.categoryId);
        return subCategory && category ? `${category.name} - ${subCategory.name}` : 'Details';
      })();

  const budgetedSubCategoryIds = new Set(data.budgets.map(b => b.subCategoryId));

  const getSubCatName = (id: string) => {
    const sc = data.subCategories.find(s => s.id === id);
    if (!sc) return 'Unknown';
    const cat = data.categories.find(c => c.id === sc.categoryId);
    return cat ? `${cat.name} - ${sc.name}` : sc.name;
  };

  // Gather spendings
  const spendings = data.spendings
    .filter(s => isRequiresActions ? !budgetedSubCategoryIds.has(s.subCategoryId) : s.subCategoryId === subCategoryId)
    .map(s => ({
      id: s.id,
      name: s.name,
      date: s.date,
      price: Number(s.price),
      type: 'spending' as const,
      categoryId: s.categoryId,
      subCategoryId: s.subCategoryId,
      subCategoryName: isRequiresActions ? getSubCatName(s.subCategoryId) : null
    }));

  // Gather subscriptions
  const subscriptions = data.subscriptions
    .filter(s => {
      const today = new Date();
      if (s.endDate && new Date(s.endDate) < today) return false;
      return isRequiresActions ? !budgetedSubCategoryIds.has(s.subCategoryId) : s.subCategoryId === subCategoryId;
    })
    .map(s => ({
      id: s.id,
      name: s.name,
      date: s.startDate,
      price: Number(s.pricePerMonth),
      type: 'subscription' as const,
      categoryId: s.categoryId,
      subCategoryId: s.subCategoryId,
      subCategoryName: isRequiresActions ? getSubCatName(s.subCategoryId) : null
    }));

  // Combine and sort by name ascending
  const transactions = [...spendings, ...subscriptions].sort((a, b) => {
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });

  const totalSpent = transactions.reduce((acc, curr) => acc + curr.price, 0);

  const startEditing = (t: any) => {
    setEditingId(t.id);
    setEditName(t.name);
    setEditPrice(t.price.toString());
    setEditDate(t.date);
    
    const cat = data.categories.find(c => c.id === t.categoryId) || null;
    const subCat = data.subCategories.find(sc => sc.id === t.subCategoryId) || null;
    setEditCat(cat);
    setEditSubCat(subCat);
  };

  const saveEdit = (t: any) => {
    const catId = resolveCategoryId(editCat);
    if (!editName || !editPrice || !editDate || !catId) return;
    const subCatId = resolveSubCategoryId(catId, editSubCat);

    if (t.type === 'spending') {
      updateSpending(t.id, {
        name: editName,
        price: Number(editPrice),
        date: editDate,
        categoryId: catId,
        subCategoryId: subCatId
      });
    } else {
      updateSubscription(t.id, {
        name: editName,
        pricePerMonth: Number(editPrice),
        startDate: editDate,
        categoryId: catId,
        subCategoryId: subCatId
      });
    }
    setEditingId(null);
  };

  const inputClass = "w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm";

  return (
    <Drawer anchor="right" open={!!subCategoryId} onClose={() => { setEditingId(null); onClose(); }}>
      <div className="w-full sm:w-[450px] h-full flex flex-col bg-gray-50">
        <div className="flex items-center justify-between p-6 bg-white border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            <p className="text-sm text-gray-500 font-medium">Total: {totalSpent} €</p>
          </div>
          <button onClick={() => { setEditingId(null); onClose(); }} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {transactions.length === 0 ? (
            <p className="text-gray-500 italic text-center mt-10">No transactions found.</p>
          ) : (
            <div className="space-y-4">
              {transactions.map(t => {
                const isEditing = editingId === t.id;

                if (isEditing) {
                  return (
                    <div key={t.id} className="bg-white p-4 rounded-xl shadow-md border border-blue-200 flex flex-col gap-3 relative">
                      <div className="absolute top-2 right-2 flex gap-1">
                        <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded transition-colors" title="Cancel">
                          <X size={16} />
                        </button>
                        <button onClick={() => saveEdit(t)} className="p-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded transition-colors" title="Save">
                          <Check size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-2">
                        <div className="col-span-2">
                           <label className="text-xs font-semibold text-gray-500 mb-1 block">Name</label>
                           <input className={inputClass} value={editName} onChange={(e) => setEditName(e.target.value)} />
                        </div>
                        <div>
                           <label className="text-xs font-semibold text-gray-500 mb-1 block">Price</label>
                           <input className={inputClass} type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                        </div>
                      </div>

                      <div>
                         <label className="text-xs font-semibold text-gray-500 mb-1 block">Date (YYYY-MM-DD)</label>
                         <input className={inputClass} value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-1">
                         <div>
                           <label className="text-xs font-semibold text-gray-500 mb-1 block">Category</label>
                           <CategorySelect 
                              value={editCat} 
                              onChange={(val: any) => { setEditCat(val); setEditSubCat(null); }} 
                              className="[&_.MuiInputBase-root]:py-1 [&_.MuiInputBase-root]:text-sm"
                           />
                         </div>
                         <div>
                           <label className="text-xs font-semibold text-gray-500 mb-1 block">Sub-Category</label>
                           <SubCategorySelect 
                              value={editSubCat} 
                              onChange={setEditSubCat} 
                              parentCategoryVal={editCat} 
                              className="[&_.MuiInputBase-root]:py-1 [&_.MuiInputBase-root]:text-sm"
                           />
                         </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-2 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">{t.name}</span>
                        {t.type === 'subscription' && (
                          <span title="Recurring Subscription">
                            <RefreshCw size={14} className="text-blue-500" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-red-500">-{t.price} €</span>
                        <button onClick={() => startEditing(t)} className="opacity-0 group-hover:opacity-100 p-1 text-blue-600 hover:bg-blue-50 rounded transition-all" title="Edit transaction">
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        <span>{t.date}</span>
                      </div>
                      {t.subCategoryName && (
                        <span className="bg-gray-100 px-2 py-1 rounded-md text-gray-600 border border-gray-200">
                          {t.subCategoryName}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};