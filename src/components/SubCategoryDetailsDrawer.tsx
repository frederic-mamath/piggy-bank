import { useAppContext } from '../store';
import Drawer from '@mui/material/Drawer';
import { X, Calendar, RefreshCw } from 'lucide-react';

interface Props {
  subCategoryId: string | null;
  onClose: () => void;
}

export const SubCategoryDetailsDrawer = ({ subCategoryId, onClose }: Props) => {
  const { data } = useAppContext();

  if (!subCategoryId) return null;

  const subCategory = data.subCategories.find(sc => sc.id === subCategoryId);
  const category = data.categories.find(c => c.id === subCategory?.categoryId);

  const title = subCategory && category ? `${category.name} - ${subCategory.name}` : 'Details';

  // Gather spendings
  const spendings = data.spendings
    .filter(s => s.subCategoryId === subCategoryId)
    .map(s => ({
      id: s.id,
      name: s.name,
      date: s.date,
      price: Number(s.price),
      type: 'spending' as const
    }));

  // Gather subscriptions
  const subscriptions = data.subscriptions
    .filter(s => s.subCategoryId === subCategoryId)
    .map(s => ({
      id: s.id,
      name: s.name,
      date: s.startDate,
      price: Number(s.pricePerMonth),
      type: 'subscription' as const
    }));

  // Combine and sort by name ascending
  const transactions = [...spendings, ...subscriptions].sort((a, b) => {
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });

  const totalSpent = transactions.reduce((acc, curr) => acc + curr.price, 0);

  return (
    <Drawer anchor="right" open={!!subCategoryId} onClose={onClose}>
      <div className="w-full sm:w-[400px] h-full flex flex-col bg-gray-50">
        <div className="flex items-center justify-between p-6 bg-white border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            <p className="text-sm text-gray-500 font-medium">Total: {totalSpent} €</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {transactions.length === 0 ? (
            <p className="text-gray-500 italic text-center mt-10">No transactions found.</p>
          ) : (
            <div className="space-y-4">
              {transactions.map(t => (
                <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800">{t.name}</span>
                      {t.type === 'subscription' && (
                        <span title="Recurring Subscription">
                          <RefreshCw size={14} className="text-blue-500" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar size={12} />
                      <span>{t.date}</span>
                    </div>
                  </div>
                  <span className="font-bold text-red-500">
                    -{t.price} €
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};