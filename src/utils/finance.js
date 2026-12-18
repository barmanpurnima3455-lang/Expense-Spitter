export const money = (value, currency = "INR") => new Intl.NumberFormat("en-IN", {
  style: "currency", currency, maximumFractionDigits: 2
}).format(Number(value || 0));

export function calculateBalances(group) {
  const balances = Object.fromEntries(group.members.map(member => [member.id, 0]));
  group.expenses.forEach(expense => {
    const people = expense.splitBetween || [];
    if (!people.length) return;
    const share = expense.amount / people.length;
    balances[expense.paidBy] = (balances[expense.paidBy] || 0) + expense.amount;
    people.forEach(id => { balances[id] = (balances[id] || 0) - share; });
  });
  (group.settlements || []).forEach(s => {
    balances[s.from] = (balances[s.from] || 0) + s.amount;
    balances[s.to] = (balances[s.to] || 0) - s.amount;
  });
  return balances;
}

export function simplifyDebts(group) {
  const balances = calculateBalances(group);
  const debtors = group.members.map(m => ({ id: m.id, amount: -balances[m.id] })).filter(x => x.amount > 0.005).sort((a,b) => b.amount-a.amount);
  const creditors = group.members.map(m => ({ id: m.id, amount: balances[m.id] })).filter(x => x.amount > 0.005).sort((a,b) => b.amount-a.amount);
  const result = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    result.push({ from: debtors[i].id, to: creditors[j].id, amount });
    debtors[i].amount -= amount; creditors[j].amount -= amount;
    if (debtors[i].amount < 0.005) i++;
    if (creditors[j].amount < 0.005) j++;
  }
  return result;
}
