import { useState } from 'react';
import { useAppContext } from '../store';
import { generateSankeyData } from '../utils/sankeyData';
import { SankeyChart } from '../components/SankeyChart';
import { Forms } from '../components/Forms';
import { BudgetList } from '../components/BudgetList';
import { Compare } from '../components/Compare';
import { CategoryManager } from '../components/CategoryManager';
import { SubCategoryDetailsDrawer } from '../components/SubCategoryDetailsDrawer';
import { ImportJsonDialog } from '../components/ImportJsonDialog';

export const Dashboard = () => {
  const { data } = useAppContext();
  const sankeyData = generateSankeyData(data);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const handleExport = () => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'piggy-bank-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-4 sm:mb-0">Piggy Bank</h1>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsImportOpen(true)}
              className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              Import JSON
            </button>
            <button 
              onClick={handleExport}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              Export JSON
            </button>
          </div>
        </header>

        <section>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Cash Flow</h2>
          <SankeyChart data={sankeyData} />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Trackers</h2>
            <Forms />
          </div>
          <div className="space-y-6">
             <BudgetList onOpenDetails={setSelectedSubCategoryId} />
             <CategoryManager />
             <Compare />
          </div>
        </div>
      </div>

      <SubCategoryDetailsDrawer 
        subCategoryId={selectedSubCategoryId} 
        onClose={() => setSelectedSubCategoryId(null)} 
      />

      <ImportJsonDialog 
        open={isImportOpen} 
        onClose={() => setIsImportOpen(false)} 
      />
    </div>
  );
};