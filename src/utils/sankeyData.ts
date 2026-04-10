import { PiggyBankData } from '../types';
import { SankeyData } from '../components/SankeyChart';

export const generateSankeyData = (data: PiggyBankData): SankeyData => {
  const currentDate = new Date();
  
  // Create maps for easy lookups
  const categoryMap = new Map<string, string>();
  data.categories?.forEach(c => categoryMap.set(c.id, c.name));

  const subCategoryMap = new Map<string, string>();
  data.subCategories?.forEach(sc => subCategoryMap.set(sc.id, sc.name));

  const getCatName = (id: string) => categoryMap.get(id) || 'Unknown';
  const getSubCatName = (id: string) => subCategoryMap.get(id) || 'General';

  // Filter active incomes
  const activeIncomes = data.incomes?.filter(inc => {
    if (!inc.endDate) return true;
    const end = new Date(inc.endDate);
    return end >= currentDate;
  }) || [];

  const totalIncome = activeIncomes.reduce((sum, inc) => sum + Number(inc.amountPerMonth), 0);

  if (totalIncome === 0) return { nodes: [], links: [] };

  const nodesMap = new Map<string, any>();
  nodesMap.set('Income', { id: 'Income', nodeColor: 'green' });

  // Add individual income nodes
  activeIncomes.forEach(inc => {
    nodesMap.set(inc.name, { id: inc.name, nodeColor: '#10b981' });
  });

  const links: any[] = [];

  // Link individual incomes to 'Income' pool
  activeIncomes.forEach(inc => {
    if (Number(inc.amountPerMonth) > 0) {
      links.push({
        source: inc.name,
        target: 'Income',
        value: Number(inc.amountPerMonth)
      });
    }
  });

  // Aggregate spendings by category -> subcategory
  const spendingsHierarchy: Record<string, Record<string, number>> = {};
  
  const addSpendingToHierarchy = (catId: string, subCatId: string, amount: number) => {
    const catName = getCatName(catId);
    const subCatName = getSubCatName(subCatId);
    
    // Ensure unique node ID for subcategory to prevent cyclic/duplicate errors in sankey
    // e.g. if "Home" category has "General" subcategory, and "Car" has "General".
    const uniqueSubCatId = `${catName}: ${subCatName}`;

    if (!spendingsHierarchy[catName]) spendingsHierarchy[catName] = {};
    spendingsHierarchy[catName][uniqueSubCatId] = (spendingsHierarchy[catName][uniqueSubCatId] || 0) + amount;
  };

  data.spendings?.forEach(sp => {
    addSpendingToHierarchy(sp.categoryId, sp.subCategoryId, Number(sp.price));
  });

  data.subscriptions?.forEach(sub => {
    if (sub.endDate && new Date(sub.endDate) < currentDate) return;
    addSpendingToHierarchy(sub.categoryId, sub.subCategoryId, Number(sub.pricePerMonth));
  });

  let totalSpent = 0;

  Object.entries(spendingsHierarchy).forEach(([catName, subCats]) => {
    let catTotal = 0;
    
    Object.entries(subCats).forEach(([uniqueSubCatId, amount]) => {
      if (amount > 0) {
        catTotal += amount;
        nodesMap.set(uniqueSubCatId, { id: uniqueSubCatId, nodeColor: '#f87171' });
        links.push({
          source: catName,
          target: uniqueSubCatId,
          value: amount
        });
      }
    });

    if (catTotal > 0) {
      nodesMap.set(catName, { id: catName, nodeColor: '#ef4444' });
      links.push({
        source: 'Income',
        target: catName,
        value: catTotal
      });
      totalSpent += catTotal;
    }
  });

  const remaining = totalIncome - totalSpent;
  if (remaining > 0) {
    nodesMap.set('Savings / Unspent', { id: 'Savings / Unspent', nodeColor: '#3b82f6' });
    links.push({
      source: 'Income',
      target: 'Savings / Unspent',
      value: remaining
    });
  }

  return {
    nodes: Array.from(nodesMap.values()),
    links
  };
};