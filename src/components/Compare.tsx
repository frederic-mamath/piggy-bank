import React, { useState } from 'react';
import { PiggyBankData } from '../types';

export const Compare = () => {
  const [dataA, setDataA] = useState<PiggyBankData | null>(null);
  const [dataB, setDataB] = useState<PiggyBankData | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setFile: (data: PiggyBankData) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          setFile(parsed);
        } catch (err) {
          alert('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  const calculateTotalSpendings = (data: PiggyBankData) => {
    let total = 0;
    const catTotal: Record<string, number> = {};
    
    const categoryMap = new Map<string, string>();
    data.categories?.forEach(c => categoryMap.set(c.id, c.name));
    
    const subCategoryMap = new Map<string, string>();
    data.subCategories?.forEach(sc => subCategoryMap.set(sc.id, sc.name));
    
    const getFullName = (catId: string, subCatId: string) => {
      const cat = categoryMap.get(catId) || 'Unknown';
      const subCat = subCategoryMap.get(subCatId) || 'General';
      return `${cat} - ${subCat}`;
    };

    data.spendings?.forEach(s => {
      total += Number(s.price);
      const fullName = getFullName(s.categoryId, s.subCategoryId);
      catTotal[fullName] = (catTotal[fullName] || 0) + Number(s.price);
    });

    data.subscriptions?.forEach(s => {
      if (s.endDate && new Date(s.endDate) < new Date()) return;
      total += Number(s.pricePerMonth);
      const fullName = getFullName(s.categoryId, s.subCategoryId);
      catTotal[fullName] = (catTotal[fullName] || 0) + Number(s.pricePerMonth);
    });
    
    return { total, catTotal };
  };

  const renderDelta = () => {
    if (!dataA || !dataB) return <p className="text-gray-500 italic mt-6">Upload two JSON files to compare</p>;

    const statsA = calculateTotalSpendings(dataA);
    const statsB = calculateTotalSpendings(dataB);

    const deltaTotal = statsB.total - statsA.total;

    const allCategories = Array.from(new Set([...Object.keys(statsA.catTotal), ...Object.keys(statsB.catTotal)]));
    allCategories.sort(); // Alphabetical sort to keep grouped by category naturally

    return (
      <div className="mt-8">
        <h3 className="text-lg font-bold text-gray-800 mb-2">Overall Difference (B - A):</h3>
        <p className={`text-3xl font-bold mb-6 ${deltaTotal > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
          {deltaTotal > 0 ? '+' : ''}{deltaTotal} €
        </p>

        <h4 className="text-md font-bold text-gray-700 mb-4 border-b pb-2">Sub-Category Differences:</h4>
        <div className="space-y-3">
          {allCategories.map(cat => {
            const a = statsA.catTotal[cat] || 0;
            const b = statsB.catTotal[cat] || 0;
            const diff = b - a;
            if (diff === 0) return null;

            return (
              <div key={cat} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <span className="text-gray-600 font-medium">{cat}</span>
                <span className={`font-bold ${diff > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                  {diff > 0 ? '+' : ''}{diff} €
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const uploadBoxClass = "flex-1 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors flex flex-col items-center justify-center text-center cursor-pointer";

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Compare Files (Delta)</h2>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <label className={uploadBoxClass}>
          <span className="font-semibold text-gray-700 mb-2">File A (Older)</span>
          <input type="file" accept=".json" className="hidden" onChange={(e) => handleFileUpload(e, setDataA)} />
          {dataA ? <span className="text-emerald-600 font-medium mt-2">✓ Loaded A</span> : <span className="text-blue-500 text-sm mt-2">Click to browse</span>}
        </label>
        
        <label className={uploadBoxClass}>
          <span className="font-semibold text-gray-700 mb-2">File B (Newer)</span>
          <input type="file" accept=".json" className="hidden" onChange={(e) => handleFileUpload(e, setDataB)} />
          {dataB ? <span className="text-emerald-600 font-medium mt-2">✓ Loaded B</span> : <span className="text-blue-500 text-sm mt-2">Click to browse</span>}
        </label>
      </div>

      <div>
        {renderDelta()}
      </div>
    </div>
  );
};