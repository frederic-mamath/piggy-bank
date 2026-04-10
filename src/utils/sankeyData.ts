import { PiggyBankData } from '../types';
import { SankeyData } from '../components/SankeyChart';

export const generateSankeyData = (data: PiggyBankData): SankeyData => {
  const currentDate = new Date();
  
  // Filter active incomes
  const activeIncomes = data.incomes.filter(inc => {
    if (!inc.endDate) return true;
    const end = new Date(inc.endDate);
    return end >= currentDate;
  });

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

  // Aggregate spendings by category
  const spendingsByCategory: Record<string, number> = {};
  data.spendings.forEach(sp => {
    const amount = Number(sp.price);
    spendingsByCategory[sp.category] = (spendingsByCategory[sp.category] || 0) + amount;
  });

  // Aggregate subscriptions by category
  data.subscriptions.forEach(sub => {
    if (sub.endDate && new Date(sub.endDate) < currentDate) return;
    const amount = Number(sub.pricePerMonth);
    spendingsByCategory[sub.category] = (spendingsByCategory[sub.category] || 0) + amount;
  });

  let totalSpent = 0;

  Object.entries(spendingsByCategory).forEach(([category, amount]) => {
    if (amount > 0) {
      nodesMap.set(category, { id: category, nodeColor: '#ef4444' });
      links.push({
        source: 'Income',
        target: category,
        value: amount
      });
      totalSpent += amount;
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