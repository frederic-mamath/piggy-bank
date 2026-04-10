import { useState } from 'react';
import { useAppContext } from '../store';
import { Edit2, Trash2, X, Check } from 'lucide-react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export const CategoryManager = () => {
  const { data, updateCategory, removeCategory, updateSubCategory, removeSubCategory } = useAppContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (data.categories.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Categories</h2>
      
      <div className="space-y-4">
        {data.categories.map(cat => {
          const isEditingCat = editingId === cat.id;
          const subCats = data.subCategories.filter(sc => sc.categoryId === cat.id);

          return (
            <div key={cat.id} className="border border-gray-200 rounded-lg overflow-hidden">
              {/* Parent Category Row */}
              <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-200">
                {isEditingCat ? (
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
                    <span className="font-bold text-gray-800">{cat.name}</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => {
                        setEditingId(cat.id);
                        setEditName(cat.name);
                      }} className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Rename category">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => {
                        if (subCats.length > 0) {
                          setErrorMsg(`Cannot delete "${cat.name}" because it still has sub-categories.`);
                          return;
                        }
                        if (window.confirm(`Are you sure you want to delete "${cat.name}"?`)) {
                          removeCategory(cat.id);
                        }
                      }} className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete category">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Sub Categories List */}
              {subCats.length > 0 && (
                <div className="p-3 bg-white space-y-2">
                  {subCats.map(subCat => {
                    const isEditingSub = editingId === subCat.id;
                    return (
                      <div key={subCat.id} className="flex items-center justify-between p-2 pl-4 border-l-2 border-gray-200 hover:bg-gray-50 rounded transition-colors">
                         {isEditingSub ? (
                            <div className="flex flex-1 items-center gap-2">
                              <input 
                                className="flex-1 border border-blue-500 p-1.5 rounded outline-none text-sm" 
                                value={editName} 
                                onChange={e => setEditName(e.target.value)} 
                                autoFocus
                              />
                              <button onClick={() => {
                                if (editName.trim()) {
                                  updateSubCategory(subCat.id, { name: editName.trim() });
                                }
                                setEditingId(null);
                              }} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded">
                                <Check size={16} />
                              </button>
                              <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded">
                                <X size={16} />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="text-sm font-medium text-gray-600">{subCat.name}</span>
                              <div className="flex items-center gap-1">
                                <button onClick={() => {
                                  setEditingId(subCat.id);
                                  setEditName(subCat.name);
                                }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Rename sub-category">
                                  <Edit2 size={16} />
                                </button>
                                <button onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete "${subCat.name}"? This will also remove all items tied to it.`)) {
                                    removeSubCategory(subCat.id);
                                  }
                                }} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete sub-category">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </>
                          )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Snackbar open={!!errorMsg} autoHideDuration={6000} onClose={() => setErrorMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setErrorMsg(null)} severity="error" sx={{ width: '100%' }}>
          {errorMsg}
        </Alert>
      </Snackbar>
    </div>
  );
};