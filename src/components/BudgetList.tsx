import { useAppContext } from '../store';

interface Props {
  onOpenDetails?: (subCategoryId: string) => void;
}

export const BudgetList = ({ onOpenDetails }: Props) => {
  const { data } = useAppContext();

  // Helper maps
  const categoryMap = new Map<string, string>();
  data.categories.forEach(c => categoryMap.set(c.id, c.name));
  
  const subCategoryMap = new Map<string, string>();
  data.subCategories.forEach(sc => subCategoryMap.set(sc.id, sc.name));

  const getCatName = (id: string) => categoryMap.get(id) || 'Unknown';
  const getSubCatName = (id: string) => subCategoryMap.get(id) || 'Unknown';

  const budgetedSubCategoryIds = new Set(data.budgets.map(b => b.subCategoryId));

  // Calculate actual spending per subCategory
  const spendingsBySubCategory: Record<string, number> = {};
  let unbudgetedSpent = 0;
  
  data.spendings.forEach(sp => {
    const amount = Number(sp.price);
    spendingsBySubCategory[sp.subCategoryId] = (spendingsBySubCategory[sp.subCategoryId] || 0) + amount;
    if (!budgetedSubCategoryIds.has(sp.subCategoryId)) {
      unbudgetedSpent += amount;
    }
  });

  data.subscriptions.forEach(sub => {
    const today = new Date();
    if (sub.endDate && new Date(sub.endDate) < today) return;
    const amount = Number(sub.pricePerMonth);
    spendingsBySubCategory[sub.subCategoryId] = (spendingsBySubCategory[sub.subCategoryId] || 0) + amount;
    if (!budgetedSubCategoryIds.has(sub.subCategoryId)) {
      unbudgetedSpent += amount;
    }
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Budget Envelopes</h2>
      
      {data.budgets.length === 0 && unbudgetedSpent === 0 && (
        <p className="text-gray-500 italic">No budgets set. Add some from the trackers panel!</p>
      )}
      
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {unbudgetedSpent > 0 && (
          <div 
            className={`p-3 border border-orange-200 bg-orange-50 rounded-lg transition-colors ${onOpenDetails ? 'cursor-pointer hover:bg-orange-100 hover:border-orange-300' : ''}`}
            onClick={() => onOpenDetails && onOpenDetails('requires-actions')}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-orange-800">Requires actions</span>
              <span className="text-orange-700 font-medium">{unbudgetedSpent} €</span>
            </div>
            
            <div className="w-full h-3 bg-orange-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-orange-500 transition-all duration-500" 
                style={{ width: '100%' }} 
              />
            </div>
            
            <p className="text-sm mt-2 text-right font-medium text-orange-600">
              Spendings with no envelope
            </p>
          </div>
        )}

        {data.budgets.map(budget => {
          const spent = spendingsBySubCategory[budget.subCategoryId] || 0;
          const remaining = budget.targetAmount - spent;
          const percentage = Math.min((spent / budget.targetAmount) * 100, 100);
          
          const catName = getCatName(budget.categoryId);
          const subCatName = getSubCatName(budget.subCategoryId);
          const displayName = `${catName} - ${subCatName}`;

          return (
            <div 
              key={budget.id} 
              className={`p-3 border border-gray-100 rounded-lg transition-colors ${onOpenDetails ? 'cursor-pointer hover:bg-gray-50 hover:border-gray-300' : ''}`}
              onClick={() => onOpenDetails && onOpenDetails(budget.subCategoryId)}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-gray-700">{displayName}</span>
                <span className="text-gray-600 font-medium">{spent} / {budget.targetAmount} €</span>
              </div>
              
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${percentage >= 100 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${percentage}%` }} 
                />
              </div>
              
              <p className={`text-sm mt-2 text-right font-medium ${remaining >= 0 ? 'text-gray-500' : 'text-red-500'}`}>
                {remaining >= 0 ? `${remaining} € remaining` : `${Math.abs(remaining)} € over budget`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};