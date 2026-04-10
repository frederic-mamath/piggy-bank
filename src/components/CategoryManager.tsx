import { useState } from 'react';
import { useAppContext } from '../store';
import { Edit2, Trash2, X, Check } from 'lucide-react';

export const CategoryManager = () => {
  const { data, updateCategory, removeCategory } = useAppContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  if (data.categories.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Categories</h2>
      
      <div className="space-y-3">
        {data.categories.map(cat => {
          const isEditing = editingId === cat.id;

          return (
            <div key={cat.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
              {isEditing ? (
                <div className="flex flex-1 items-center gap-2">
                  <input 
                    className="flex-1 border border-blue-500 p-2 rounded outline-none" 
                    value={editName} 
                    onChange={e => setEditName(e.target.value)} 
                    autoFocus
                  />
                  <button onClick={() => {
                    if (editName.trim()) {
                      updateCategory(cat.id, { name: editName.trim() });
                    }
                    setEditingId(null);
                  }} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded">
                    <Check size={18} />
                  </button>
                  <button onClick={() => setEditingId(null)} className="p-2 text-gray-500 hover:bg-gray-200 rounded">
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <span className="font-medium text-gray-700">{cat.name}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => {
                      setEditingId(cat.id);
                      setEditName(cat.name);
                    }} className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Rename category">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => {
                      if (window.confirm(`Are you sure you want to delete "${cat.name}"? This will also remove all spendings, subscriptions, and budgets tied to it.`)) {
                        removeCategory(cat.id);
                      }
                    }} className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete category">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};