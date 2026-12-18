const $ = (s) => document.querySelector(s);
const categories = {
  expense: ['Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Saúde', 'Educação', 'Compras', 'Contas', 'Outros'],
  income: ['Salário', 'Freelance', 'Investimentos', 'Presente', 'Outros']
};
const categoryStyle = {
  Alimentação: ['🥑', '#18a77b'], Moradia: ['⌂', '#6688f5'], Transporte: ['↗', '#f1a55c'],
  Lazer: ['✦', '#bd83dc'], Saúde: ['+', '#ed7f77'], Educação: ['▤', '#4eafc1'],
  Compras: ['◇', '#e2a34f'], Contas: ['▣', '#7387a4'], Outros: ['•', '#9aa5b4'],
  Salário: ['↙', '#18a77b'], Freelance: ['✎', '#6688f5'], Investimentos: ['↗', '#bd83dc'], Presente: ['♡', '#ed7f77']
};
const palette = ['#16a77a', '#6888f5', '#f1a55c', '#bd83dc', '#ed7f77', '#4eafc1', '#e2a34f', '#7387a4', '#9aa5b4'];
const today = new Date();
let selectedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let transactions = read('meu-bolso-transactions', []);
let goals = read('meu-bolso-goals', [
  { id: crypto.randomUUID(), name: 'Reserva de emergência', target: 5000, saved: 1850 },
  { id: crypto.randomUUID(), name: 'Viagem de férias', target: 3200, saved: 960 }
]);
let editingGoalId = null;
function read(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } }
function save() { localStorage.setItem('meu-bolso-transactions', JSON.stringify(transactions)); localStorage.setItem('meu-bolso-goals', JSON.stringify(goals)); }
function money(value, compact = false) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', ...(compact ? { maximumFractionDigits: 0 } : {}) }).format(value); }
function esc(value) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function monthTransactions() { return transactions.filter(t => { const d = new Date(`${t.date}T12:00:00`); return d.getFullYear() === selectedMonth.getFullYear() && d.getMonth() === selectedMonth.getMonth(); }); }
function render() {
  $('#month-label').textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(selectedMonth);
  const list = monthTransactions(), income = list.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0), expense = list.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0), balance = income - expense;
  $('#balance-value').textContent = money(balance); $('#income-value').textContent = money(income); $('#expense-value').textContent = money(expense);
  $('#savings-value').textContent = `${income ? Math.round(balance / income * 100) : 0}%`;
  $('#balance-caption').textContent = balance < 0 ? 'Despesas acima das receitas' : 'Receitas menos despesas';
  $('#balance-pill').textContent = balance < 0 ? '● Atenção' : '● Em dia';
  renderChart(list.filter(t => t.type === 'expense')); renderTransactions(); renderGoals();
}
function renderChart(expenses) {
  const totals = Object.entries(expenses.reduce((acc, t) => (acc[t.category] = (acc[t.category] || 0) + t.amount, acc), {})).sort((a, b) => b[1] - a[1]);
  const sum = totals.reduce((n, x) => n + x[1], 0);
  $('#donut-total').textContent = money(sum, true);
  let cursor = 0;
  const segments = totals.map(([_, amount], i) => { const start = cursor; cursor += sum ? amount / sum * 100 : 0; return `${palette[i % palette.length]} ${start}% ${cursor}%`; });
  $('#donut-chart').style.background = segments.length ? `conic-gradient(${segments.join(',')})` : '#edf1f5';
  $('#category-legend').innerHTML = totals.length ? totals.slice(0, 5).map(([name, amount], i) => `<div class="legend-row"><span class="legend-swatch" style="background:${palette[i % palette.length]}"></span><span>${esc(name)}</span><strong>${Math.round(amount / sum * 100)}%</strong></div>`).join('') : '<span class="soft-label">Sem despesas neste mês</span>';
}
function renderTransactions() {
  const query = $('#search-input').value.trim().toLocaleLowerCase('pt-BR'), type = $('#type-filter').value;
  const filtered = monthTransactions().filter(t => (type === 'all' || t.type === type) && `${t.description} ${t.category}`.toLocaleLowerCase('pt-BR').includes(query)).sort((a, b) => b.date.localeCompare(a.date));
  $('#transaction-rows').innerHTML = filtered.map(t => { const style = categoryStyle[t.category] || categoryStyle.Outros; return `<tr><td>${esc(t.description)}</td><td><span class="category-cell"><span class="category-icon">${style[0]}</span>${esc(t.category)}</span></td><td>${new Intl.DateTimeFormat('pt-BR').format(new Date(`${t.date}T12:00:00`))}</td><td><span class="type-badge ${t.type}">${t.type === 'income' ? 'Receita' : 'Despesa'}</span></td><td class="amount-cell">${t.type === 'income' ? '+' : '−'} ${money(t.amount)}</td><td><button class="row-actions" data-delete="${esc(t.id)}" title="Excluir transação" aria-label="Excluir ${esc(t.description)}">×</button></td></tr>`; }).join('');
  $('#empty-state').hidden = filtered.length !== 0;
  $('#transaction-rows').closest('table').hidden = filtered.length === 0;
}
function renderGoals() {
  $('#goals-list').innerHTML = goals.length ? goals.map((g, i) => { const percent = Math.min(100, Math.round(g.saved / g.target * 100)); return `<div class="goal-item"><div class="goal-title-row"><span class="goal-name"><span class="goal-emoji">${['◉', '✈', '⌂', '✦'][i % 4]}</span>${esc(g.name)}</span><span class="goal-amount"><strong>${money(g.saved)}</strong> / ${money(g.target)}</span></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%;background:${palette[i % palette.length]}"></div></div><div class="goal-meta"><span>${percent}% concluído</span><span class="goal-actions"><button class="goal-edit" data-edit-goal="${esc(g.id)}" aria-label="Editar meta ${esc(g.name)}">Editar</button><button class="row-actions" data-delete-goal="${esc(g.id)}" aria-label="Excluir meta" title="Excluir meta">×</button></span></div></div>`; }).join('') : '<div class="soft-label">Suas metas aparecerão aqui.</div>';
}
function fillCategories(type) { const select = $('#transaction-form [name="category"]'); select.innerHTML = categories[type].map(c => `<option>${c}</option>`).join(''); }
function openModal(id) { document.getElementById(id).showModal(); }
function closeModal(id) { document.getElementById(id).close(); }
function toast(message) { const node = $('#toast'); node.textContent = message; node.classList.add('show'); setTimeout(() => node.classList.remove('show'), 2400); }
$('#today-label').textContent = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).format(today);
fillCategories('expense'); render();
$('#new-transaction').addEventListener('click', () => openModal('transaction-modal'));
$('#empty-add').addEventListener('click', () => openModal('transaction-modal'));
document.querySelectorAll('[name="type"]').forEach(input => input.addEventListener('change', () => fillCategories(input.value)));
$('#transaction-form [name="date"]').value = today.toISOString().slice(0, 10);
$('#transaction-form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.currentTarget); transactions.push({ id: crypto.randomUUID(), description: f.get('description').trim(), type: f.get('type'), amount: Number(f.get('amount')), category: f.get('category'), date: f.get('date') }); save(); e.currentTarget.reset(); $('#transaction-form [name="date"]').value = today.toISOString().slice(0, 10); fillCategories('expense'); closeModal('transaction-modal'); render(); toast('Transação adicionada!'); });
$('#add-goal').addEventListener('click', () => { editingGoalId = null; $('#goal-form').reset(); $('#goal-modal h2').textContent = 'Nova meta'; $('#goal-form button[type="submit"]').textContent = 'Criar meta'; openModal('goal-modal'); });
$('#goal-form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.currentTarget), target = Number(f.get('target')), updated = { name: f.get('name').trim(), target, saved: Math.min(Number(f.get('saved')), target) }; if (editingGoalId) { goals = goals.map(g => g.id === editingGoalId ? { ...g, ...updated } : g); toast('Meta atualizada!'); } else { goals.push({ id: crypto.randomUUID(), ...updated }); toast('Meta criada!'); } editingGoalId = null; e.currentTarget.reset(); $('#goal-modal h2').textContent = 'Nova meta'; $('#goal-form button[type="submit"]').textContent = 'Criar meta'; closeModal('goal-modal'); save(); renderGoals(); });
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { if (b.dataset.close === 'goal-modal') { editingGoalId = null; $('#goal-form').reset(); $('#goal-modal h2').textContent = 'Nova meta'; $('#goal-form button[type="submit"]').textContent = 'Criar meta'; } closeModal(b.dataset.close); }));
document.querySelectorAll('.modal').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('#prev-month').addEventListener('click', () => { selectedMonth.setMonth(selectedMonth.getMonth() - 1); render(); });
$('#next-month').addEventListener('click', () => { selectedMonth.setMonth(selectedMonth.getMonth() + 1); render(); });
$('#search-input').addEventListener('input', renderTransactions); $('#type-filter').addEventListener('change', renderTransactions);
$('#transaction-rows').addEventListener('click', e => { const id = e.target.closest('[data-delete]')?.dataset.delete; if (!id) return; transactions = transactions.filter(t => t.id !== id); save(); render(); toast('Transação excluída.'); });
$('#goals-list').addEventListener('click', e => { const editId = e.target.closest('[data-edit-goal]')?.dataset.editGoal; if (editId) { const goal = goals.find(g => g.id === editId); if (!goal) return; editingGoalId = goal.id; $('#goal-form [name="name"]').value = goal.name; $('#goal-form [name="target"]').value = goal.target; $('#goal-form [name="saved"]').value = goal.saved; $('#goal-modal h2').textContent = 'Editar meta'; $('#goal-form button[type="submit"]').textContent = 'Salvar alterações'; openModal('goal-modal'); return; } const id = e.target.closest('[data-delete-goal]')?.dataset.deleteGoal; if (!id) return; goals = goals.filter(g => g.id !== id); save(); renderGoals(); toast('Meta excluída.'); });
$('#export-button').addEventListener('click', () => { if (!transactions.length) return toast('Adicione transações antes de exportar.'); const rows = [['Descrição', 'Tipo', 'Categoria', 'Data', 'Valor'], ...transactions.map(t => [t.description, t.type === 'income' ? 'Receita' : 'Despesa', t.category, t.date, t.amount])]; const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'meu-bolso-transacoes.csv'; a.click(); URL.revokeObjectURL(url); toast('Arquivo CSV exportado.'); });
$('#mobile-menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => { document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active')); a.classList.add('active'); $('#sidebar').classList.remove('open'); }));
const savedTheme = localStorage.getItem('meu-bolso-theme') || '#12a87b';
$('#theme-color').value = savedTheme;
document.documentElement.style.setProperty('--accent', savedTheme);
$('#theme-color').addEventListener('input', e => { const color = e.target.value; document.documentElement.style.setProperty('--accent', color); localStorage.setItem('meu-bolso-theme', color); });
const savedPanelColor = localStorage.getItem('meu-bolso-panel-color') || '#ffffff';
$('#panel-color').value = savedPanelColor;
document.documentElement.style.setProperty('--panel-bg', savedPanelColor);
$('#panel-color').addEventListener('input', e => { const color = e.target.value; document.documentElement.style.setProperty('--panel-bg', color); localStorage.setItem('meu-bolso-panel-color', color); });
const savedBackgroundColor = localStorage.getItem('meu-bolso-background-color') || '#f5f7fb';
$('#background-color').value = savedBackgroundColor;
document.documentElement.style.setProperty('--page-bg', savedBackgroundColor);
$('#background-color').addEventListener('input', e => { const color = e.target.value; document.documentElement.style.setProperty('--page-bg', color); localStorage.setItem('meu-bolso-background-color', color); });
const savedTextColor = localStorage.getItem('meu-bolso-text-color') || '#202b3c';
$('#text-color').value = savedTextColor;
document.documentElement.style.setProperty('--text-color', savedTextColor);
$('#text-color').addEventListener('input', e => { const color = e.target.value; document.documentElement.style.setProperty('--text-color', color); localStorage.setItem('meu-bolso-text-color', color); });
