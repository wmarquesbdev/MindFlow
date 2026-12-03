// A troca de marca não descarta o que já foi criado localmente.
const STORAGE_KEY = 'mindflow-v1';
const SYNC_MARKER_KEY = 'mindflow-sync-v1';
const SYNC_PENDING_KEY = 'mindflow-sync-pending-v1';
const PREVIOUS_STORAGE_KEYS = ['daydream-v1', 'norte-diario-v1'];
const APP_NAME = 'MindFlow';
// Keep in step with package.json; a test checks both match.
const APP_VERSION = '3.0.2';
const RELEASE_NOTES = {
  '3.0.2': {
    title: 'Seus hábitos na ordem certa',
    intro: 'Uma versão de ajustes finos para o uso diário.',
    items: [
      'Arraste ⠿ em “Editar hábitos” para colocar cada hábito na posição que quiser. A ordem vale também para a tela Hoje. Pelo teclado, use as setas ↑ e ↓ sobre o ⠿.',
      'Hábitos arquivados ficam agrupados no fim da lista. Um hábito criado por engano, que nunca foi marcado, pode ser excluído.',
      'Ctrl+K virou uma busca completa: encontra páginas, tarefas, notas, estudos e hábitos, e oferece ações rápidas como nova tarefa ou registrar gasto.',
      'Quando uma atualização terminar de baixar, um aviso aparece em qualquer tela, sem precisar abrir Personalizar.',
      'O aplicativo lembra o tamanho e a posição da janela, e se ela estava maximizada.'
    ]
  }
};
const HOME_SCENES = [
  { id: 'library', label: 'Biblioteca', detail: 'Ideia boa pede espaço' },
  { id: 'forest', label: 'Floresta', detail: 'Respira e vai' },
  { id: 'sky', label: 'Céu aberto', detail: 'Cabe mais ideia aqui' },
  { id: 'moon', label: 'Jardim lunar', detail: 'Foco on, resto no mudo' }
];
const START_INTENTIONS = [
  { id: 'tarefas', label: 'Organizar tarefas', action: 'Criar minha primeira tarefa' },
  { id: 'hoje', label: 'Cuidar dos hábitos', action: 'Registrar meu primeiro hábito' },
  { id: 'foco', label: 'Encontrar foco', action: 'Iniciar um bloco de foco' },
  { id: 'biblioteca', label: 'Continuar estudando', action: 'Adicionar um estudo' },
  { id: 'financas', label: 'Organizar meu dinheiro', action: 'Abrir minhas finanças' },
  { id: 'autocuidado', label: 'Cuidar de mim', action: 'Criar um plano de cuidado' }
];
const LOCAL_SERVER_PORT = '3177';
let DATE_KEY = new Date().toLocaleDateString('en-CA');
let MONTH_KEY = DATE_KEY.slice(0, 7);
const STATUS = { backlog: 'A fazer', next: 'Próxima', doing: 'Em andamento', done: 'Concluído' };
const WIP_LIMIT = 2;
const NEWS_TOPICS = {
  brazil: { label: 'Brasil', query: 'sourcecountry:brazil' },
  technology: { label: 'Tecnologia', query: 'technology sourcelang:portuguese' },
  business: { label: 'Economia', query: 'economia sourcelang:portuguese' },
  world: { label: 'Mundo', query: 'world' }
};
const DEFAULT_HABITS = [
  { id: 'drink-water', title: 'Beber água', cue: 'ao começar o dia', active: true },
  { id: 'move-body', title: 'Mover o corpo', cue: 'em uma pausa', active: true },
  { id: 'read-ten', title: 'Ler por 10 minutos', cue: 'antes de encerrar o dia', active: true }
];
const FINANCE_CATEGORIES = {
  income: { salary: 'Pagamento', extra: 'Extra', other: 'Outras entradas' },
  expense: { housing: 'Moradia', food: 'Alimentação', transport: 'Transporte', bills: 'Contas', health: 'Saúde', education: 'Educação', leisure: 'Lazer', other: 'Outros gastos' }
};
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const defaultState = {
  profile: { name: '', avatar: 'frieren', photo: '' },
  experience: { configured: false, scene: 'library', intention: 'tarefas', guideDismissed: false, visitedToday: false },
  settings: { theme: 'light', newsTopic: 'brazil', accent: 'sage', density: 'comfortable', fontScale: 'medium', showNews: true, showHomeStudies: true, showHomeScene: true, reducedMotion: false, quoteOffset: 0, taskView: 'board', taskViewVersion: 2, surface: 'soft', fontFamily: 'sans', contentWidth: 'balanced', startPage: 'inicio', focusDuration: 25, historyView: 'list' },
  habitDefinitions: DEFAULT_HABITS,
  habits: {}, journal: {}, checkin: {}, updates: [], focusMinutes: {}, rituals: {}, focusTask: '', newsCache: {},
  tasks: [],
  learning: [], focusSessions: {},
  ikigai: {},
  dreams: [],
  cycles: [],
  activeCycleId: '',
  notes: [],
  finance: { transactions: [], monthlyLimits: {}, bills: [], skippedBills: {}, documents: [], account: { balanceCents: null, anchoredAt: '', anchoredDay: '' }, card: { name: 'Meu cartão', limitCents: 0, closingDay: 25, dueDay: 10, purchases: [], statements: {}, paidInvoices: {} } },
  care: { goals: [], events: [] }
};

const QUOTES = [
  { text: 'A felicidade de sua vida depende da qualidade de seus pensamentos.', author: 'Marco Aurélio' },
  { text: 'Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.', author: 'Sêneca' },
  { text: 'A atenção é a forma mais rara e pura de generosidade.', author: 'Simone Weil' },
  { text: 'Conhecer a si mesmo é o começo de toda sabedoria.', author: 'Aristóteles' },
  { text: 'O segredo de avançar é começar.', author: 'Mark Twain' },
  { text: 'A simplicidade é o último grau de sofisticação.', author: 'Leonardo da Vinci' },
  { text: 'A vida não examinada não vale a pena ser vivida.', author: 'Sócrates' }
];

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clone = value => structuredClone(value);
const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const escapeHTML = (value = '') => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const activeHabits = (day = DATE_KEY) => habitsForDay(day).filter(habit => habit.active !== false || Object.hasOwn(state.habits[day] || {}, habit.id));
const todayHabits = (day = DATE_KEY) => state.habits[day] || {};
const progress = (current, total) => total ? Math.min(100, Math.round((Number(current) / Number(total)) * 100)) : 0;
const asText = (value, fallback = '') => typeof value === 'string' ? value : fallback;

function monthLabel(month = MONTH_KEY, options = { month: 'long', year: 'numeric' }) {
  const date = new Date(`${month}-01T12:00:00`);
  return Number.isNaN(date.getTime()) ? month : new Intl.DateTimeFormat('pt-BR', options).format(date).replace(/^./, char => char.toUpperCase());
}

function activeCycle() {
  return state.cycles.find(cycle => cycle.id === state.activeCycleId)
    || state.cycles.find(cycle => cycle.month === MONTH_KEY)
    || state.cycles[0]
    || null;
}

function habitsForCycle(cycleId) {
  return state.habitDefinitions.filter(habit => habit.active !== false && (!cycleId || habit.cycleId === cycleId));
}

function cycleForDay(day) {
  return state.cycles.find(cycle => cycle.month === String(day).slice(0, 7)) || null;
}

function habitsForDay(day) {
  const cycle = cycleForDay(day);
  const recorded = state.habits[day] || {};
  return state.habitDefinitions.filter(habit => (cycle && habit.cycleId === cycle.id && habit.active !== false) || Object.hasOwn(recorded, habit.id));
}

function recentDateKeys(count = 7) {
  const current = new Date();
  current.setHours(12, 0, 0, 0);
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(current);
    day.setDate(day.getDate() - index);
    return day.toLocaleDateString('en-CA');
  });
}

function isDateKey(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value); }

function dateFromKey(key) {
  const date = new Date(`${key}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatHistoryDate(key, options = { weekday: 'long', day: 'numeric', month: 'long' }) {
  const date = dateFromKey(key);
  return date ? new Intl.DateTimeFormat('pt-BR', options).format(date).replace(/^./, char => char.toUpperCase()) : key;
}

function formatHistoryWeekday(key) {
  return formatHistoryDate(key, { weekday: 'short' }).replace('.', '').slice(0, 3);
}

function recordedDayKeys() {
  const dates = new Set();
  [state.habits, state.journal, state.checkin, state.focusMinutes].forEach(source => {
    Object.keys(source || {}).filter(isDateKey).forEach(day => dates.add(day));
  });
  return dates;
}

function hasDayData(day) {
  const habitValues = state.habits[day] || {};
  const journal = state.journal[day] || {};
  const checkin = state.checkin[day] || {};
  return Object.keys(habitValues).length > 0
    || Object.values(journal).some(value => String(value || '').trim())
    || Object.values(checkin).some(Boolean)
    || Number(state.focusMinutes[day]) > 0;
}

function daySummary(day) {
  const habits = habitsForDay(day);
  const values = state.habits[day] || {};
  const completed = habits.filter(habit => values[habit.id]).length;
  const total = habits.length;
  return {
    day,
    habits,
    values,
    completed,
    total,
    percentage: total ? Math.round((completed / total) * 100) : 0,
    journal: state.journal[day] || {},
    checkin: state.checkin[day] || {},
    focus: Number(state.focusMinutes[day]) || 0,
    hasData: hasDayData(day)
  };
}

function historyDateKeys(limit = 28) {
  const dates = new Set([...recentDateKeys(limit), ...recordedDayKeys(), selectedHistoryDate]);
  return [...dates].sort((first, second) => second.localeCompare(first));
}

function normalizeTask(task = {}) {
  const source = task && typeof task === 'object' ? task : {};
  const status = STATUS[source.status] ? source.status : 'backlog';
  return {
    id: asText(source.id) || makeId(),
    title: asText(source.title, 'Nova tarefa').trim() || 'Nova tarefa',
    area: source.area === 'work' ? 'work' : 'personal',
    priority: ['high', 'medium', 'low'].includes(source.priority) ? source.priority : 'medium',
    status,
    date: /^\d{4}-\d{2}-\d{2}$/.test(asText(source.date)) ? source.date : '',
    note: asText(source.note),
    description: asText(source.description)
  };
}

function normalizeLearningItem(item = {}) {
  const source = item && typeof item === 'object' ? item : {};
  const total = Math.max(0, Math.min(1000000, Number(source.total) || 0));
  return {
    id: asText(source.id) || makeId(),
    title: asText(source.title, 'Novo item').trim() || 'Novo item',
    type: source.type === 'course' ? 'course' : 'reading',
    author: asText(source.author),
    category: asText(source.category, 'Geral').trim().slice(0, 40) || 'Geral',
    description: asText(source.description).trim().slice(0, 600),
    color: ['sage', 'ocean', 'lavender', 'sand', 'rose', 'slate'].includes(source.color) ? source.color : 'sage',
    unit: ['pages', 'lessons', 'hours'].includes(source.unit) ? source.unit : source.type === 'course' ? 'hours' : 'pages',
    url: safeHttp(asText(source.url)),
    updatedAt: asText(source.updatedAt),
    total,
    current: Math.max(0, Math.min(Number(source.current) || 0, total || Number.MAX_SAFE_INTEGER))
  };
}

function normalizeDream(dream = {}) {
  const source = dream && typeof dream === 'object' ? dream : {};
  return { emoji: asText(source.emoji, '✦'), title: asText(source.title, 'Nova direção'), note: asText(source.note) };
}
function normalizeCycle(cycle = {}, fallbackHabits = []) {
  const source = cycle && typeof cycle === 'object' ? cycle : {};
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(asText(source.month)) ? source.month : MONTH_KEY;
  return {
    id: asText(source.id) || `cycle-${month}-${makeId()}`,
    month,
    name: asText(source.name).trim().slice(0, 60) || monthLabel(month),
    description: asText(source.description).trim().slice(0, 360),
    goals: Array.isArray(source.goals) ? source.goals.map(goal => asText(goal).trim()).filter(Boolean).slice(0, 12) : asText(source.goals).split(/\r?\n/).map(goal => goal.trim()).filter(Boolean).slice(0, 12),
    image: safeImage(asText(source.image)),
    banner: BANNERS.some(item => item.id === source.banner) ? source.banner : (Object.hasOwn(source, 'banner') || source.image ? '' : 'forest'),
    accent: ['sage', 'ocean', 'lavender', 'sand'].includes(source.accent) ? source.accent : 'sage',
    habitIds: Array.isArray(source.habitIds) ? source.habitIds.map(asText).filter(Boolean) : fallbackHabits.map(habit => habit.id),
    createdAt: asText(source.createdAt) || new Date().toISOString()
  };
}

function makeDefaultCycle(definitions = []) {
  return normalizeCycle({
    id: `cycle-${MONTH_KEY}`,
    month: MONTH_KEY,
    name: monthLabel(MONTH_KEY),
    description: 'Seu mês, do seu jeito. Organize o que importa e deixa o resto respirar.',
    goals: ['Fazer o que vale a pena'],
    accent: 'sage',
    habitIds: definitions.map(habit => habit.id)
  }, definitions);
}

function normalizeNote(note = {}) {
  const source = note && typeof note === 'object' ? note : {};
  return {
    id: asText(source.id) || makeId(),
    title: asText(source.title, 'Nota sem título').trim().slice(0, 100) || 'Nota sem título',
    body: asText(source.body),
    category: asText(source.category, 'Geral').trim().slice(0, 40) || 'Geral',
    pinned: Boolean(source.pinned),
    updatedAt: asText(source.updatedAt) || new Date().toISOString()
  };
}

function parseMoneyToCents(value) {
  const raw = String(value ?? '').trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  let integer; let fraction = '';
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(raw)) {
    const [whole, decimal = ''] = raw.split(','); integer = whole.replace(/\./g, ''); fraction = decimal;
  } else if (/^\d+(?:[,.]\d{1,2})?$/.test(raw)) {
    [integer, fraction = ''] = raw.split(/[,.]/);
  } else return null;
  const cents = Number(integer) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}
function parseSignedMoneyToCents(value) {
  const raw = String(value ?? '').trim();
  if (/^(?:-?\s*)?(?:R\$\s*)?0(?:[,.]0{1,2})?$/.test(raw)) return 0;
  const negative = raw.startsWith('-');
  const cents = parseMoneyToCents(negative ? raw.slice(1).trim() : raw);
  return cents === null ? null : negative ? -cents : cents;
}

function formatMoney(cents) { return brl.format((Number(cents) || 0) / 100); }
function documentUrl(id) { return `${sharedEndpoint ? sharedEndpoint.replace('/api/state', '') : `http://127.0.0.1:${LOCAL_SERVER_PORT}`}/api/documents/${encodeURIComponent(id)}`; }
function documentLink(id) {
  const document = state.finance.documents.find(item => item.id === id);
  return document ? `<a class="finance-document-link" href="${escapeHTML(documentUrl(id))}" target="_blank" rel="noopener">📎 ${escapeHTML(document.name || 'Abrir arquivo')}</a>` : '';
}
function validFinanceMonth(month) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(month); }
function validFinanceDate(date) {
  if (!/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T12:00:00`);
  return !Number.isNaN(parsed.getTime()) && parsed.toLocaleDateString('en-CA') === date;
}
function normalizeFinanceTransaction(item) {
  if (!item || typeof item !== 'object' || !validFinanceDate(item.date)) return null;
  const amountCents = Number(item.amountCents);
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) return null;
  const type = item.type === 'income' ? 'income' : 'expense';
  return {
    id: asText(item.id) || makeId(), date: item.date, type,
    title: asText(item.title).trim().slice(0, 80) || (type === 'income' ? 'Entrada' : 'Gasto'),
    category: Object.hasOwn(FINANCE_CATEGORIES[type], item.category) ? item.category : 'other',
    amountCents, createdAt: asText(item.createdAt), method: item.method === 'pix' ? 'pix' : 'account',
    billId: type === 'expense' ? asText(item.billId) : '', billMonth: type === 'expense' && validFinanceMonth(item.billMonth) ? item.billMonth : '', billCreated: type === 'expense' && Boolean(item.billCreated), documentId: asText(item.documentId)
  };
}
function normalizeBill(item) {
  if (!item || typeof item !== 'object') return null;
  const amountCents = Number(item.amountCents), dueDay = Number(item.dueDay);
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0 || !Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31 || !validFinanceMonth(item.startMonth)) return null;
  const recurring = item.recurring !== false;
  const endMonth = recurring && validFinanceMonth(item.endMonth) && item.endMonth >= item.startMonth ? item.endMonth : '';
  return { id: asText(item.id) || makeId(), title: asText(item.title).trim().slice(0, 80) || 'Conta', amountCents, dueDay, documentId: asText(item.documentId),
    category: Object.hasOwn(FINANCE_CATEGORIES.expense, item.category) ? item.category : 'bills', startMonth: item.startMonth, endMonth, recurring };
}
function billDueDate(month, dueDay) {
  const lastDay = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  return `${month}-${String(Math.min(dueDay, lastDay)).padStart(2, '0')}`;
}
function billsForMonth(finance, month) {
  return finance.bills.filter(bill => bill.startMonth <= month && (bill.recurring ? (!bill.endMonth || bill.endMonth >= month) : bill.startMonth === month)).map(bill => ({
    ...bill, dueDate: billDueDate(month, bill.dueDay), payment: finance.transactions.find(item => item.type === 'expense' && item.billId === bill.id && item.billMonth === month) || null,
    skipped: Boolean(finance.skippedBills[`${bill.id}:${month}`])
  })).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title));
}
function normalizeCardPurchase(item) {
  if (!item || typeof item !== 'object' || !validFinanceDate(item.date)) return null;
  const amountCents = Number(item.amountCents);
  const installments = Number(item.installments);
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0 || !Number.isInteger(installments) || installments < 1 || installments > 24 || amountCents < installments || !validFinanceMonth(item.firstInvoiceMonth)) return null;
  return { id: asText(item.id) || makeId(), date: item.date, title: asText(item.title).trim().slice(0, 80) || 'Compra', category: Object.hasOwn(FINANCE_CATEGORIES.expense, item.category) ? item.category : 'other', amountCents, installments, firstInvoiceMonth: item.firstInvoiceMonth };
}
function normalizeCard(source = {}) {
  const card = source && typeof source === 'object' ? source : {};
  const statements = {};
  Object.entries(card.statements && typeof card.statements === 'object' ? card.statements : {}).forEach(([month, statement]) => {
    if (!validFinanceMonth(month) || !Number.isSafeInteger(statement?.amountCents) || statement.amountCents <= 0) return;
    statements[month] = { amountCents: statement.amountCents, dueDate: validFinanceDate(statement.dueDate) && statement.dueDate.startsWith(month) ? statement.dueDate : '', documentId: asText(statement.documentId), note: asText(statement.note).trim().slice(0, 200) };
  });
  const paidInvoices = {};
  Object.entries(card.paidInvoices && typeof card.paidInvoices === 'object' ? card.paidInvoices : {}).forEach(([month, payment]) => {
    if (!validFinanceMonth(month)) return;
    const rawParts = Array.isArray(payment?.payments) && payment.payments.length ? payment.payments : [payment];
    const payments = rawParts.filter(part => validFinanceDate(part?.date) && Number.isSafeInteger(part?.amountCents) && part.amountCents > 0).map(part => ({ date: part.date, amountCents: part.amountCents, paidAt: asText(part.paidAt), linkedTransactionId: asText(part.linkedTransactionId), documentId: asText(part.documentId) }));
    if (!payments.length) return;
    paidInvoices[month] = { payments, date: payments.at(-1).date, amountCents: payments.reduce((sum, part) => sum + part.amountCents, 0), paidAt: payments.at(-1).paidAt, linkedTransactionId: payments.at(-1).linkedTransactionId, documentId: asText(payment.documentId) || payments.at(-1).documentId };
  });
  return { name: asText(card.name).trim().slice(0, 36) || 'Meu cartão', limitCents: Number.isSafeInteger(card.limitCents) && card.limitCents > 0 ? card.limitCents : 0,
    closingDay: Number.isInteger(card.closingDay) && card.closingDay >= 1 && card.closingDay <= 28 ? card.closingDay : 25,
    dueDay: Number.isInteger(card.dueDay) && card.dueDay >= 1 && card.dueDay <= 28 ? card.dueDay : 10,
    purchases: Array.isArray(card.purchases) ? card.purchases.map(normalizeCardPurchase).filter(Boolean) : [], statements, paidInvoices };
}
function normalizeFinance(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const monthlyLimits = {};
  if (source.monthlyLimits && typeof source.monthlyLimits === 'object') {
    Object.entries(source.monthlyLimits).forEach(([month, cents]) => {
      if (validFinanceMonth(month) && Number.isSafeInteger(cents) && cents > 0) monthlyLimits[month] = cents;
    });
  }
  const account = source.account && typeof source.account === 'object' ? source.account : {};
  const bills = Array.isArray(source.bills) ? source.bills.map(normalizeBill).filter(Boolean) : [];
  const billIds = new Set(bills.map(bill => bill.id));
  const skippedBills = {};
  if (source.skippedBills && typeof source.skippedBills === 'object') Object.entries(source.skippedBills).forEach(([key, value]) => {
    const split = key.lastIndexOf(':');
    if (value === true && split > 0 && billIds.has(key.slice(0, split)) && validFinanceMonth(key.slice(split + 1))) skippedBills[key] = true;
  });
  const documents = Array.isArray(source.documents) ? source.documents.filter(item => item && /^[0-9a-f-]{36}$/i.test(item.id)).map(item => ({ id: item.id, name: asText(item.name).slice(0, 120), type: asText(item.type), size: Number(item.size) || 0, kind: asText(item.kind), createdAt: asText(item.createdAt) })) : [];
  return { transactions: Array.isArray(source.transactions) ? source.transactions.map(normalizeFinanceTransaction).filter(Boolean) : [], monthlyLimits, bills, skippedBills, documents,
    account: { balanceCents: Number.isSafeInteger(account.balanceCents) ? account.balanceCents : null, anchoredAt: asText(account.anchoredAt), anchoredDay: validFinanceDate(account.anchoredDay) ? account.anchoredDay : '' }, card: normalizeCard(source.card) };
}
function financeSummary(transactions, month) {
  const entries = transactions.filter(item => item.date.startsWith(`${month}-`));
  const income = entries.filter(item => item.type === 'income').reduce((total, item) => total + item.amountCents, 0);
  const expenses = entries.filter(item => item.type === 'expense').reduce((total, item) => total + item.amountCents, 0);
  return { entries, income, expenses, balance: income - expenses };
}
function shiftMonth(month, delta) {
  if (!validFinanceMonth(month)) return MONTH_KEY;
  const date = new Date(`${month}-01T12:00:00`); date.setMonth(date.getMonth() + delta);
  return date.toLocaleDateString('en-CA').slice(0, 7);
}
function firstInvoiceMonth(date, closingDay, dueDay) {
  const purchaseMonth = date.slice(0, 7);
  const closingMonth = Number(date.slice(8, 10)) <= closingDay ? purchaseMonth : shiftMonth(purchaseMonth, 1);
  return dueDay > closingDay ? closingMonth : shiftMonth(closingMonth, 1);
}
function purchaseInstallments(purchase) {
  const base = Math.floor(purchase.amountCents / purchase.installments);
  return Array.from({ length: purchase.installments }, (_, index) => ({ month: shiftMonth(purchase.firstInvoiceMonth, index), amountCents: base + (index === 0 ? purchase.amountCents % purchase.installments : 0), number: index + 1 }));
}
function cardPurchaseLocked(card, purchase) {
  return purchaseInstallments(purchase).some(part => Boolean(card.paidInvoices[part.month]));
}
function invoiceForMonth(card, month) {
  return card.purchases.flatMap(purchase => purchaseInstallments(purchase).filter(part => part.month === month).map(part => ({ ...part, purchase }))).sort((a, b) => b.purchase.date.localeCompare(a.purchase.date));
}
function invoiceTotalCents(card, month) { return card.statements?.[month]?.amountCents || invoiceForMonth(card, month).reduce((sum, part) => sum + part.amountCents, 0); }
function invoiceDueDate(card, month) { return card.statements?.[month]?.dueDate || billDueDate(month, card.dueDay); }
function invoicePaymentParts(payment) { return Array.isArray(payment?.payments) && payment.payments.length ? payment.payments : payment ? [payment] : []; }
function cardUsedCents(card) {
  return Math.max(0, card.purchases.reduce((sum, purchase) => sum + purchase.amountCents, 0) - Object.entries(card.paidInvoices).reduce((sum, [month, payment]) => sum + Math.min(payment.amountCents, invoiceForMonth(card, month).reduce((total, part) => total + part.amountCents, 0)), 0));
}
function accountBalanceCents(finance, today = DATE_KEY) {
  const account = finance.account;
  if (account.balanceCents === null || !account.anchoredAt) return null;
  const cashDelta = finance.transactions.filter(item => item.createdAt > account.anchoredAt && item.date >= (account.anchoredDay || account.anchoredAt.slice(0, 10)) && item.date <= today).reduce((sum, item) => sum + (item.type === 'income' ? item.amountCents : -item.amountCents), 0);
  const paidDelta = Object.values(finance.card.paidInvoices).flatMap(invoicePaymentParts).filter(payment => !payment.linkedTransactionId && payment.paidAt > account.anchoredAt && payment.date >= (account.anchoredDay || account.anchoredAt.slice(0, 10)) && payment.date <= today).reduce((sum, payment) => sum + payment.amountCents, 0);
  return account.balanceCents + cashDelta - paidDelta;
}
function normalizeCare(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const goals = Array.isArray(source.goals) ? source.goals.filter(item => item && typeof item === 'object').map(item => ({ id: asText(item.id) || makeId(), title: asText(item.title).trim().slice(0, 60) || 'Meu objetivo', reason: asText(item.reason).trim().slice(0, 220), alternative: asText(item.alternative).trim().slice(0, 160), createdAt: asText(item.createdAt) || new Date().toISOString(), archived: Boolean(item.archived) })) : [];
  const ids = new Set(goals.map(item => item.id));
  const events = Array.isArray(source.events) ? source.events.filter(item => item && ids.has(item.goalId) && validFinanceDate(item.date) && ['urge', 'episode'].includes(item.type)).map(item => ({ id: asText(item.id) || makeId(), goalId: item.goalId, date: item.date, type: item.type, trigger: asText(item.trigger).trim().slice(0, 120), note: asText(item.note).trim().slice(0, 240), createdAt: asText(item.createdAt) || new Date().toISOString() })) : [];
  return { goals, events };
}


function normalizeState(incoming = {}) {
  incoming = incoming && typeof incoming === 'object' ? incoming : {};
  const base = clone(defaultState);
  const incomingHabits = incoming.habits && typeof incoming.habits === 'object' ? incoming.habits : {};
  const definitions = Array.isArray(incoming.habitDefinitions) && incoming.habitDefinitions.length
    ? incoming.habitDefinitions.map(habit => ({ id: asText(habit?.id) || makeId(), title: asText(habit?.title, 'Novo hábito') || 'Novo hábito', cue: asText(habit?.cue), active: habit?.active !== false, cycleId: asText(habit?.cycleId) }))
    : clone(DEFAULT_HABITS).map(habit => ({ ...habit, cycleId: '' }));
  const rawCycles = Array.isArray(incoming.cycles) && incoming.cycles.length ? incoming.cycles : [makeDefaultCycle(definitions)];
  const cycles = rawCycles.map(cycle => normalizeCycle(cycle, definitions));
  const cycleIds = new Set(cycles.map(cycle => cycle.id));
  const currentCycle = cycles.find(cycle => cycle.month === MONTH_KEY) || cycles[0];
  definitions.forEach(habit => {
    if (!cycleIds.has(habit.cycleId)) habit.cycleId = currentCycle.id;
    const owner = cycles.find(cycle => cycle.id === habit.cycleId);
    if (owner && !owner.habitIds.includes(habit.id)) owner.habitIds.push(habit.id);
  });
  const migratedDays = {};
  Object.entries(incomingHabits).forEach(([day, values]) => {
    if (!values || typeof values !== 'object') return;
    migratedDays[day] = { ...values };
    definitions.forEach(habit => {
      if (typeof migratedDays[day][habit.id] !== 'boolean' && typeof values[habit.title] === 'boolean') migratedDays[day][habit.id] = values[habit.title];
    });
  });
  return {
    ...base, ...incoming,
    experience: {
      ...base.experience,
      configured: incoming.experience?.configured === undefined ? Boolean(incoming.profile?.name) : Boolean(incoming.experience.configured),
      scene: ['library', 'forest', 'sky', 'moon'].includes(incoming.experience?.scene) ? incoming.experience.scene : 'library',
      intention: ['tarefas', 'hoje', 'foco', 'biblioteca', 'financas', 'autocuidado'].includes(incoming.experience?.intention) ? incoming.experience.intention : 'tarefas',
      guideDismissed: Boolean(incoming.experience?.guideDismissed),
      visitedToday: Boolean(incoming.experience?.visitedToday)
    },
    profile: {
      name: asText(incoming.profile?.name).trim().slice(0, 48),
      avatar: incoming.profile?.avatar === 'custom' && safeAvatarData(incoming.profile?.photo) ? 'custom'
        : [...AVATARS, ...LEGACY_AVATARS].some(item => item.id === incoming.profile?.avatar) ? incoming.profile.avatar : 'frieren',
      photo: safeAvatarData(incoming.profile?.photo)
    },
    settings: { ...base.settings, ...(incoming.settings || {}), taskView: incoming.settings?.taskViewVersion === 2 && incoming.settings.taskView === 'list' ? 'list' : 'board', taskViewVersion: 2 },
    focusSessions: incoming.focusSessions && typeof incoming.focusSessions === 'object' && !Array.isArray(incoming.focusSessions) ? incoming.focusSessions : {},
    habitDefinitions: definitions,
    habits: migratedDays,
    cycles,
    activeCycleId: cycleIds.has(incoming.activeCycleId) ? incoming.activeCycleId : currentCycle.id,
    notes: Array.isArray(incoming.notes) ? incoming.notes.map(normalizeNote) : [],
    journal: incoming.journal || {}, checkin: incoming.checkin || {}, updates: Array.isArray(incoming.updates) ? incoming.updates : [],
    focusMinutes: incoming.focusMinutes || {}, rituals: incoming.rituals || {}, newsCache: incoming.newsCache || {}, ikigai: incoming.ikigai || {}, focusTask: asText(incoming.focusTask),
    tasks: Array.isArray(incoming.tasks) ? incoming.tasks.map(normalizeTask) : base.tasks,
    learning: Array.isArray(incoming.learning) ? incoming.learning.map(normalizeLearningItem) : base.learning,
    dreams: Array.isArray(incoming.dreams) ? incoming.dreams.map(normalizeDream) : base.dreams,
    finance: normalizeFinance(incoming.finance),
    care: normalizeCare(incoming.care)
  };
}

function loadState() {
  try {
    const current = localStorage.getItem(STORAGE_KEY) || PREVIOUS_STORAGE_KEYS.map(key => localStorage.getItem(key)).find(Boolean);
    return normalizeState(current ? JSON.parse(current) : {});
  } catch { return normalizeState({}); }
}

let state = loadState();
let sharedEndpoint = '';
let sharedRevision = null;
let sharedPending = false;
let sharedSaving = false;
let sharedConflict = false;
let sharedConnecting = false;
let activeLibrary = 'all';
let activeLearningCategory = 'all';
let learningSearch = '';
let learningStatus = 'all';
let timerInterval = null;
let timerSeconds = 25 * 60;
let timerPreset = 25;
let timerRunning = false;
let timerMode = 'focus';
let browserClock;
let focusBound = false;
let pipWindow = null;
let newsRequest = null;
let profilePhotoDraft = '';
let selectedHistoryDate = DATE_KEY;
let selectedTodayDate = DATE_KEY;
let selectedCycleDay = DATE_KEY;
let notesSearch = '';
let notesCategory = 'all';
let financeMonth = MONTH_KEY;
let financeFilter = 'all';
let financeView = 'account';
let selectedBillId = '';
let pendingDocumentId = '';
let documentTarget = null;
let uploadedDocument = null;
let homeBillMonth = MONTH_KEY;
let selectedCareGoalId = '';
let carePauseDeadline = 0;
let carePauseInterval = null;

function save({ localOnly = false } = {}) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    $('#storage-warning').hidden = true;
    if (sharedEndpoint && !localOnly) {
      sharedPending = true;
      localStorage.setItem(SYNC_PENDING_KEY, '1');
      flushSharedState();
    } else if (!sharedEndpoint && !localOnly && localStorage.getItem(SYNC_MARKER_KEY)) {
      // Esta aba já usou o arquivo compartilhado. Não descarte edições offline ao reconectar.
      localStorage.setItem(SYNC_PENDING_KEY, '1');
      setSyncStatus('Alterações neste navegador aguardam reconexão');
    }
    return true;
  } catch {
    $('#storage-warning').hidden = false;
    return false;
  }
}

function setSyncStatus(message) {
  const label = $('#sync-status');
  if (label) label.textContent = message;
  const detail = $('#data-storage-status');
  if (detail) detail.textContent = message === 'Sincronizado neste PC' ? 'App e navegador usam o mesmo arquivo local neste PC.' : message;
}

async function refreshStorageInfo() {
  if (!sharedEndpoint) {
    $('#data-storage-path').textContent = 'Esta página está usando apenas o armazenamento deste navegador.';
    $('#data-backup-copy').textContent = 'Para manter seus dados entre instalações, abra pelo app ou pelo servidor local e baixe um backup JSON agora.';
    return;
  }
  try {
    const { response, payload } = await requestShared(sharedEndpoint.replace('/api/state', '/api/storage-info'));
    if (!response.ok || !payload.file) return;
    $('#data-storage-path').textContent = `Arquivo: ${payload.file}`;
    $('#data-backup-copy').textContent = payload.backupCount ? `${payload.backupCount} ${payload.backupCount === 1 ? 'cópia automática datada' : 'cópias automáticas datadas'} do estado · última: ${payload.latestBackup}. Para incluir anexos, baixe um ZIP completo.` : 'O primeiro backup automático será criado após a próxima alteração. Para incluir anexos, baixe um ZIP completo.';
  } catch { $('#data-backup-copy').textContent = 'Não foi possível consultar as cópias automáticas agora. Você ainda pode baixar um backup JSON.'; }
}

function meaningfulData(value) {
  return Boolean(value?.profile?.name || value?.tasks?.length || value?.notes?.length || value?.learning?.length
    || value?.dreams?.length || value?.updates?.length || value?.finance?.transactions?.length || value?.finance?.bills?.length || value?.finance?.card?.purchases?.length || value?.finance?.card?.limitCents || value?.finance?.account?.anchoredAt || value?.care?.goals?.length || Object.keys(value?.finance?.monthlyLimits || {}).length || Object.keys(value?.habits || {}).length
    || Object.keys(value?.journal || {}).length || Object.keys(value?.checkin || {}).length);
}

function sharedSnapshot() {
  return { ...state, newsCache: {} };
}

async function requestShared(endpoint, options = {}) {
  const response = await fetch(endpoint, { ...options, signal: AbortSignal.timeout(8000) });
  const payload = await response.json();
  return { response, payload };
}

function markShared(revision) {
  sharedRevision = revision;
  try {
    localStorage.setItem(SYNC_MARKER_KEY, revision);
    if (sharedPending) localStorage.setItem(SYNC_PENDING_KEY, '1');
    else localStorage.removeItem(SYNC_PENDING_KEY);
  } catch { /* A cópia compartilhada continua salva no arquivo local. */ }
  setSyncStatus(sharedPending ? 'Salvando alterações neste PC…' : 'Sincronizado neste PC');
  refreshStorageInfo();
}

function showSyncConflict() {
  sharedConflict = true;
  setSyncStatus('Conflito entre janelas');
  const dialog = $('#sync-conflict-dialog');
  if (dialog && !dialog.open) dialog.showModal();
}

async function flushSharedState() {
  if (!sharedEndpoint || sharedSaving || sharedConflict) return;
  sharedSaving = true;
  try {
    while (sharedPending && !sharedConflict) {
      sharedPending = false;
      const snapshot = sharedSnapshot();
      const { response, payload } = await requestShared(sharedEndpoint, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: sharedRevision, state: snapshot })
      });
      if (response.status === 409) { sharedPending = true; showSyncConflict(); break; }
      if (!response.ok || !payload.revision) throw new Error('save_failed');
      markShared(payload.revision);
    }
  } catch {
    sharedPending = true;
    setSyncStatus('Aguardando sincronização');
  } finally { sharedSaving = false; }
}

function exportCurrentState() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = `mindflow-backup-${DATE_KEY}.json`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(state.care.goals.length || state.finance.transactions.length || state.finance.bills.length || state.finance.card.purchases.length ? 'Backup contém dados pessoais e financeiros. Guarde-o em local privado.' : 'Backup baixado. Guarde-o em um local seguro.');
}

function askMigrationChoice() {
  return new Promise(resolve => {
    const dialog = $('#sync-migration-dialog');
    $('#migration-export').onclick = exportCurrentState;
    $('#migration-use-browser').onclick = () => { dialog.close(); resolve('browser'); };
    $('#migration-use-shared').onclick = () => { dialog.close(); resolve('shared'); };
    dialog.addEventListener('cancel', event => event.preventDefault(), { once: true });
    dialog.showModal();
  });
}

async function initializeSharedState() {
  const endpoints = [];
  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    endpoints.push(`${location.origin}/api/state`);
    if (location.port !== LOCAL_SERVER_PORT) endpoints.push(`http://127.0.0.1:${LOCAL_SERVER_PORT}/api/state`);
  }
  let remote;
  for (const endpoint of endpoints) {
    try {
      const result = await requestShared(endpoint);
      if (!result.response.ok || !Object.hasOwn(result.payload, 'revision')) continue;
      sharedEndpoint = endpoint;
      remote = result.payload;
      break;
    } catch { /* Live Server não oferece esta API. */ }
  }
  if (!sharedEndpoint) { setSyncStatus(localStorage.getItem(SYNC_PENDING_KEY) === '1' ? 'Alterações neste navegador aguardam reconexão' : 'Dados salvos neste navegador'); refreshStorageInfo(); return; }

  const marker = localStorage.getItem(SYNC_MARKER_KEY);
  const pending = localStorage.getItem(SYNC_PENDING_KEY) === '1';
  sharedRevision = remote.revision;
  refreshStorageInfo();
  if (remote.state) {
    let choice = 'shared';
    const recovery = syncRecoveryDecision(state, remote.state, marker, remote.revision, pending);
    if (recovery === 'local') choice = 'browser';
    else if (recovery === 'ask' && meaningfulData(state)) choice = await askMigrationChoice();
    if (choice === 'browser') {
      sharedPending = true;
      localStorage.setItem(SYNC_PENDING_KEY, '1');
      await flushSharedState();
      return;
    }
    state = normalizeState(remote.state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    markShared(remote.revision);
    return;
  }
  if (meaningfulData(state)) {
    sharedPending = true;
    localStorage.setItem(SYNC_PENDING_KEY, '1');
    await flushSharedState();
  } else setSyncStatus('Pronto para salvar neste PC');
}

async function refreshSharedState() {
  if (sharedSaving || document.querySelector('dialog[open]') || document.activeElement?.matches('input, textarea, select')) return;
  if (!sharedEndpoint) {
    if (sharedConnecting) return;
    sharedConnecting = true;
    try { await initializeSharedState(); if (sharedEndpoint) renderAll(); }
    catch { setSyncStatus('Dados salvos neste navegador'); }
    finally { sharedConnecting = false; }
    return;
  }
  if (sharedPending) { flushSharedState(); return; }
  try {
    const { response, payload } = await requestShared(sharedEndpoint);
    if (!response.ok || !payload.revision) return;
    if (payload.revision === sharedRevision) { setSyncStatus('Sincronizado neste PC'); return; }
    state = normalizeState(payload.state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    markShared(payload.revision);
    renderAll();
    loadNews({ force: false });
    showToast('Dados atualizados em outra janela.');
  } catch { setSyncStatus('Conexão local indisponível'); }
}

function bindSyncConflict() {
  $('#sync-conflict-export').onclick = exportCurrentState;
  $('#sync-conflict-use-shared').onclick = async () => {
    try {
      const { response, payload } = await requestShared(sharedEndpoint);
      if (!response.ok || !payload.state) throw new Error('load_failed');
      state = normalizeState(payload.state);
      sharedPending = false; sharedConflict = false;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      markShared(payload.revision);
      $('#sync-conflict-dialog').close(); renderAll(); showToast('Dados compartilhados carregados.');
    } catch { setSyncStatus('Não foi possível carregar agora'); }
  };
  $('#sync-conflict-use-local').onclick = async () => {
    try {
      const { response, payload } = await requestShared(sharedEndpoint);
      if (!response.ok) throw new Error('load_failed');
      sharedRevision = payload.revision;
      sharedConflict = false;
      $('#sync-conflict-dialog').close();
      flushSharedState();
    } catch { setSyncStatus('Não foi possível salvar agora'); }
  };
  $('#sync-conflict-dialog').addEventListener('cancel', event => event.preventDefault());
}

function safeHttp(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
function safeImage(value) {
  return /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value) ? value : safeHttp(value);
}
function safeAvatarData(value) {
  return typeof value === 'string' && value.length <= 450000 && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value) ? value : '';
}
function profileAvatarSrc(profile = state.profile) {
  return profile?.avatar === 'custom' && safeAvatarData(profile.photo) ? profile.photo : avatarPath(profile?.avatar);
}
function cycleCover(cycle) { return cycle ? bannerPath(cycle.banner) || safeImage(cycle.image || '') : ''; }

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2800);
}

function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date).replace(/^./, char => char.toUpperCase());
}

function renderDate() {
  $('#date-display').textContent = formatDate();
  const opened = dateFromKey(selectedTodayDate) || new Date();
  $('#today-date').textContent = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(opened);
  if ($('#today-date-input')) {
    $('#today-date-input').value = selectedTodayDate;
    $('#today-date-input').max = DATE_KEY;
    $('#today-next-day').disabled = selectedTodayDate >= DATE_KEY;
    $('#today-back-now').hidden = selectedTodayDate === DATE_KEY;
    $('#today-date-note').textContent = selectedTodayDate === DATE_KEY
      ? 'Você está preenchendo hoje.'
      : `Editando ${formatHistoryDate(selectedTodayDate, { weekday: 'long', day: 'numeric', month: 'long' })}.`;
  }
}

function setTodayDate(day) {
  if (!isDateKey(day) || day > DATE_KEY) return false;
  selectedTodayDate = day;
  renderDate(); renderCycles(); renderHabits(); renderJournalAndCheckin(); updateSummary(); renderPriorities();
  return true;
}

function shiftDay(day, amount) {
  const date = dateFromKey(day);
  if (!date) return day;
  date.setDate(date.getDate() + amount);
  return date.toLocaleDateString('en-CA');
}

function greetingForNow() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function profileName() {
  return String(state.profile?.name || '').trim();
}

function renderProfile() {
  const name = profileName();
  const route = $('.view.active')?.id || 'inicio';
  const view = $(`#${route}`);
  const title = route === 'inicio' && name ? `${greetingForNow()}, ${name}.` : view?.dataset.title || APP_NAME;
  $('#page-title').textContent = title;
  $('#page-kicker').textContent = view?.dataset.kicker || 'SISTEMA PESSOAL';
  $('#profile-avatar').src = profileAvatarSrc();
  $('#home-avatar').src = profileAvatarSrc();
  $('#scene-avatar').src = profileAvatarSrc();
  $('#home-profile-name').textContent = name ? `Bora, ${name}.` : 'Seu canto no MindFlow';
  $$('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
  $('#menu-toggle').innerHTML = icon('menu');
  $('#refresh-news').innerHTML = `${icon('refresh')} Atualizar`;
  $('#refresh-news').setAttribute('aria-label', 'Atualizar notícias');
  $('#profile-button').setAttribute('aria-label', name ? `Editar perfil de ${name}` : 'Definir seu nome');
  $('#profile-button').setAttribute('title', name ? `Editar perfil de ${name}` : 'Definir seu nome');
}

function renderHomeScene() {
  const scene = HOME_SCENES.find(item => item.id === state.experience.scene) || HOME_SCENES[0];
  $('#home-scene-image').src = bannerPath(scene.id);
  $('#scene-title').textContent = scene.detail + '.';
  const next = getNextTask();
  $('#scene-subtitle').textContent = next ? `Na mira: ${next.title}` : 'Dia livre. Escolhe algo bom pra começar.';
  const hour = new Date().getHours();
  $('#home-scene').dataset.time = hour < 6 || hour >= 19 ? 'night' : hour < 11 ? 'morning' : 'day';
}

function firstGuideActionDone() {
  switch (state.experience.intention) {
    case 'tarefas': return state.tasks.length > 0;
    case 'hoje': return Object.values(state.habits).some(day => Object.values(day || {}).some(Boolean));
    case 'foco': return Object.values(state.focusMinutes).some(value => Number(value) > 0);
    case 'biblioteca': return state.learning.length > 0;
    case 'financas': return state.finance.transactions.length > 0 || state.finance.bills.length > 0 || state.finance.card.purchases.length > 0;
    case 'autocuidado': return state.care.goals.length > 0;
    default: return false;
  }
}

function openGuideAction() {
  const route = state.experience.intention;
  if (route === 'tarefas') { setRoute('tarefas'); openTaskEditor(); }
  else if (route === 'hoje') { setRoute('hoje'); $('#habits-list input')?.focus(); }
  else if (route === 'foco') { setRoute('foco'); $('#timer-start')?.focus(); }
  else if (route === 'biblioteca') { setRoute('biblioteca'); openLearningEditor(); }
  else if (route === 'financas') setRoute('financas');
  else if (route === 'autocuidado') { setRoute('autocuidado'); $('#care-new-goal')?.focus(); }
}

function renderGuide() {
  const panel = $('#home-guide');
  panel.hidden = !state.experience.configured || state.experience.guideDismissed;
  if (panel.hidden) return;
  const intention = START_INTENTIONS.find(item => item.id === state.experience.intention) || START_INTENTIONS[0];
  const steps = [
    { done: true, text: 'Seu espaço está pronto', action: '' },
    { done: firstGuideActionDone(), text: intention.action, action: 'first' },
    { done: state.experience.visitedToday, text: 'Conhecer a página Hoje', action: 'today' }
  ];
  const done = steps.filter(step => step.done).length;
  $('#guide-progress').textContent = done === steps.length ? 'Pegou o jeito. Agora deixa fluir.' : `${done} de ${steps.length} passos · faz no seu tempo.`;
  $('#guide-steps').innerHTML = steps.map(step => `<li class="${step.done ? 'is-done' : ''}"><span aria-hidden="true">${step.done ? '✓' : '○'}</span><strong>${escapeHTML(step.text)}</strong>${!step.done ? `<button type="button" data-guide="${step.action}">Começar →</button>` : ''}</li>`).join('');
  $$('[data-guide="first"]', panel).forEach(button => button.onclick = openGuideAction);
  $$('[data-guide="today"]', panel).forEach(button => button.onclick = () => setRoute('hoje'));
  $('#guide-dismiss').textContent = done === steps.length ? 'Concluir guia' : 'Dispensar guia';
}

function renderScenePickers() {
  for (const [selector, selected, handler] of [
    ['#scene-picker', state.experience.scene, id => { state.experience.scene = id; save(); renderHomeScene(); renderScenePickers(); }],
    ['#welcome-scene-picker', welcomeDraft.scene, id => { welcomeDraft.scene = id; renderWelcomePreview(); renderScenePickers(); }]
  ]) {
    const target = $(selector);
    target.innerHTML = HOME_SCENES.map(scene => `<button type="button" class="scene-choice" data-scene="${scene.id}" aria-pressed="${scene.id === selected}"><img src="${bannerPath(scene.id)}" alt="" loading="lazy" /><strong>${escapeHTML(scene.label)}</strong><small>${escapeHTML(scene.detail)}</small></button>`).join('');
    $$('[data-scene]', target).forEach(button => button.onclick = () => handler(button.dataset.scene));
  }
}

let welcomeDraft = { scene: 'library', intention: 'tarefas' };
function renderWelcomePreview() {
  $('#welcome-preview-image').src = bannerPath(welcomeDraft.scene);
  $('#welcome-preview-name').textContent = profileName() ? `${greetingForNow()}, ${profileName()}.` : 'Bem-vindo.';
  $('#welcome-intentions').innerHTML = START_INTENTIONS.map(item => `<button type="button" data-intention="${item.id}" aria-pressed="${item.id === welcomeDraft.intention}">${escapeHTML(item.label)}</button>`).join('');
  $$('[data-intention]').forEach(button => button.onclick = () => { welcomeDraft.intention = button.dataset.intention; renderWelcomePreview(); button.focus(); });
}
function openWelcomeStudio() {
  welcomeDraft = { scene: state.experience.scene, intention: state.experience.intention };
  renderWelcomePreview(); renderScenePickers();
  $('#welcome-dialog').showModal();
}
function bindExperience() {
  $('#scene-open-today').onclick = () => setRoute('hoje');
  $('#scene-edit').onclick = () => { setRoute('personalizar'); $('#scene-picker').scrollIntoView({ block: 'center', behavior: state.settings.reducedMotion ? 'instant' : 'smooth' }); };
  $('#replay-welcome').onclick = openWelcomeStudio;
  $('#reopen-guide').onclick = () => { state.experience.guideDismissed = false; save(); renderGuide(); setRoute('inicio'); $('#home-guide').scrollIntoView({ block: 'center' }); };
  $('#guide-dismiss').onclick = () => { state.experience.guideDismissed = true; save(); renderGuide(); };
  const close = () => $('#welcome-dialog').close();
  $('#welcome-close').onclick = close;
  $('#welcome-skip').onclick = () => { state.experience.configured = true; state.experience.guideDismissed = true; save(); close(); renderAll(); };
  $('#welcome-form').onsubmit = event => {
    event.preventDefault();
    state.experience.scene = welcomeDraft.scene;
    state.experience.intention = welcomeDraft.intention;
    state.experience.configured = true;
    state.experience.guideDismissed = false;
    if (!save()) return;
    close(); setRoute('inicio'); renderAll();
    setTimeout(() => { window.scrollTo(0, 0); $('#main-content').focus({ preventScroll: true }); }, 0);
  };
  $('#welcome-dialog').addEventListener('close', () => {
    if (state.experience.configured) return;
    state.experience.configured = true;
    state.experience.guideDismissed = true;
    save(); renderAll();
  });
  renderScenePickers();
}

function applyTheme() {
  const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.accent = ['sage', 'ocean', 'lavender', 'sand', 'rose', 'slate'].includes(state.settings.accent) ? state.settings.accent : 'sage';
  root.dataset.surface = state.settings.surface === 'flat' ? 'flat' : 'soft';
  root.dataset.fontFamily = state.settings.fontFamily === 'serif' ? 'serif' : 'sans';
  root.dataset.contentWidth = state.settings.contentWidth === 'wide' ? 'wide' : 'balanced';
  root.dataset.density = state.settings.density === 'compact' ? 'compact' : 'comfortable';
  root.dataset.fontScale = ['small', 'large'].includes(state.settings.fontScale) ? state.settings.fontScale : 'medium';
  root.dataset.reducedMotion = state.settings.reducedMotion ? 'true' : 'false';
  root.dataset.homeScene = state.settings.showHomeScene === false ? 'false' : 'true';
  $('meta[name="theme-color"]').setAttribute('content', theme === 'dark' ? '#161b19' : '#f5f4ef');
  $('#theme-icon').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  $('#theme-toggle').setAttribute('aria-label', theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro');
  $('#theme-toggle').setAttribute('title', theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro');
  const newsCard = $('#home-news-card') || $('#inicio .news-card');
  if (newsCard) newsCard.hidden = state.settings.showNews === false;
  if ($('#home-studies')) $('#home-studies').hidden = state.settings.showHomeStudies === false || !state.learning.some(item => !item.total || item.current < item.total);
}

function completedHabitCount(day = DATE_KEY) { return activeHabits(day).filter(habit => todayHabits(day)[habit.id]).length; }

function updateSummary() {
  const total = activeHabits().length;
  const completed = completedHabitCount();
  const percentage = total ? Math.round((completed / total) * 100) : 0;
  const doing = state.tasks.filter(task => task.status === 'doing').length;
  const learning = state.learning.filter(item => item.current > 0 && item.current < item.total).length;
  const focus = state.focusMinutes[DATE_KEY] || 0;
  $('#home-score').textContent = `${percentage}%`;
  $('#home-score-label').textContent = percentage ? `${completed} ${completed === 1 ? 'hábito concluído' : 'hábitos concluídos'}` : 'comece por um hábito';
  $('#home-progress').style.width = `${percentage}%`;
  $('#home-habits').textContent = `${completed} / ${total} hábitos`;
  $('#metric-habits').textContent = `${completed}/${total}`;
  $('#metric-doing').textContent = doing;
  $('#metric-focus').textContent = `${focus} min`;
  $('#metric-learning').textContent = learning;
  const openedTotal = activeHabits(selectedTodayDate).length;
  const openedCompleted = completedHabitCount(selectedTodayDate);
  const openedPercentage = openedTotal ? Math.round((openedCompleted / openedTotal) * 100) : 0;
  $('#today-score').textContent = `${openedPercentage}%`;
  $('#today-habit-progress').style.width = `${openedPercentage}%`;
  $('#today-habit-progress-text').textContent = openedTotal ? `${openedCompleted} de ${openedTotal} concluídos` : 'Nenhum hábito neste dia';
  $('#today-habits-title').textContent = selectedTodayDate === DATE_KEY ? 'Hábitos de hoje' : `Hábitos de ${formatHistoryDate(selectedTodayDate, { day: 'numeric', month: 'short' })}`;
  $('#focus-minutes').textContent = `${focus} min`;
  renderDailyOverview();
}

function renderHabits() {
  const day = selectedTodayDate;
  const habits = activeHabits(day);
  const values = todayHabits(day);
  const visible = habits.filter(habit => !$('#habits-pending-only').checked || !values[habit.id]);
  $('#habits-list').innerHTML = visible.length ? visible.map(habit => `
    <label class="habit ${values[habit.id] ? 'done' : ''}">
      <input type="checkbox" data-habit-id="${escapeHTML(habit.id)}" ${values[habit.id] ? 'checked' : ''} />
      <span class="check-symbol">✓</span>
      <span class="habit-copy"><strong>${escapeHTML(habit.title)}</strong>${habit.cue ? `<small>${escapeHTML(habit.cue)}</small>` : ''}</span>
    </label>`).join('') : `<p class="updates-empty">${habits.length ? 'Tudo marcado por hoje. Desative o filtro para rever os hábitos.' : 'Nenhum hábito ativo. Use “Editar hábitos” para criar o primeiro.'}</p>`;
  $$('[data-habit-id]').forEach(input => input.addEventListener('change', event => {
    const id = event.target.dataset.habitId;
    state.habits[day] = { ...todayHabits(day), [id]: event.target.checked };
    save(); renderHabits(); renderCycles(); renderHistoryPreview(); renderHistory(); updateSummary();
    const replacement = $$('[data-habit-id]').find(control => control.dataset.habitId === id);
    (replacement || $('#habits-pending-only')).focus({ preventScroll: true });
    $('#habits-feedback').textContent = `${completedHabitCount(day)} de ${habits.length} concluídos`;
  }));
}

function renderJournalAndCheckin() {
  const day = selectedTodayDate;
  const journal = state.journal[day] || {};
  const journalFields = { '#journal-did': 'did', '#journal-wins': 'wins', '#journal-improve': 'improve', '#journal-reflection': 'reflection', '#journal-tomorrow': 'tomorrow' };
  Object.entries(journalFields).forEach(([selector, key]) => { $(selector).value = journal[key] || ''; });
  const checkin = state.checkin[day] || {};
  $('#mood-input').value = checkin.mood || 'normal';
  $('#sleep-input').value = checkin.sleep || 'bom';
  $('#wake-input').value = checkin.wake || '';
  $('#water-input').value = checkin.water || '';
  Object.entries(journalFields).forEach(([selector, key]) => {
    $(selector).oninput = event => {
      state.journal[day] = { ...(state.journal[day] || {}), [key]: event.target.value };
      save(); renderHistoryPreview(); renderHistory();
      const status = $('#journal-status'); status.textContent = 'salvo agora';
      clearTimeout(renderJournalAndCheckin.timer);
      renderJournalAndCheckin.timer = setTimeout(() => { status.textContent = 'salvo automaticamente'; }, 1500);
    };
  });
  [['#mood-input', 'mood'], ['#sleep-input', 'sleep'], ['#wake-input', 'wake'], ['#water-input', 'water']].forEach(([selector, key]) => {
    $(selector).onchange = event => { state.checkin[day] = { ...(state.checkin[day] || {}), [key]: event.target.value }; save(); renderHistoryPreview(); renderHistory(); };
  });
}

function getNextTask() { return actionableTasks()[0] || null; }

function renderPriorities() {
  const candidates = actionableTasks().filter(task => task.id !== getNextTask()?.id).slice(0, 3);
  $('#inicio .priorities-card').hidden = !candidates.length;
  $('#priority-list').innerHTML = candidates.length ? candidates.map(task => `
    <div class="priority-item"><input class="priority-checkbox" type="checkbox" aria-label="Concluir ${escapeHTML(task.title)}" data-priority-task="${escapeHTML(task.id)}" ${task.status === 'done' ? 'checked' : ''} />
      <div class="priority-copy"><strong>${escapeHTML(task.title)}</strong><span>${task.status === 'doing' ? 'em andamento' : 'próxima ação'} · ${task.area === 'work' ? 'trabalho' : 'pessoal'}</span></div>
      <span class="badge ${task.priority}">${priorityLabel(task.priority)}</span></div>`).join('') : '<p class="updates-empty">Nenhuma outra prioridade. Deixe espaço para o que já escolheu.</p>';
  $$('[data-priority-task]').forEach(input => input.onchange = () => updateTask(input.dataset.priorityTask, { status: input.checked ? 'done' : 'next' }));
  const nextTask = getNextTask();
  $('#home-direction-title').textContent = nextTask ? nextTask.title : 'Um dia com espaço para o que importa.';
  $('#home-direction-copy').textContent = nextTask ? `${STATUS[nextTask.status]}${nextTask.date ? ' · ' + (nextTask.date < DATE_KEY ? 'Prazo passou: ' : 'Prazo: ') + formatTaskDate(nextTask.date) : ''}. Reserve um bloco de atenção para avançar.` : 'Escolha uma tarefa, cuide dos hábitos e reserve um momento para aprender.';
  $('#home-focus-summary').textContent = `${state.focusMinutes[DATE_KEY] || 0} min de foco hoje`;
  $('#today-next-title').textContent = nextTask ? nextTask.title : 'Escolha a próxima ação.';
  $('#today-next-note').textContent = nextTask ? (nextTask.note || 'Defina um começo simples e inicie um bloco de foco.') : 'Capture uma tarefa, mova para “Próxima” e dê atenção a uma coisa por vez.';
  const reviewing = selectedTodayDate !== DATE_KEY;
  if (reviewing) {
    $('#today-next-title').textContent = `Revendo ${formatHistoryDate(selectedTodayDate, { weekday: 'long', day: 'numeric', month: 'long' })}`;
    $('#today-next-note').textContent = 'Marque o que rolou, ajuste as anotações e pronto. O histórico fica certinho.';
  }
  $('#today-start-focus').hidden = reviewing;
}

function priorityLabel(priority) { return priority === 'high' ? 'Prioridade' : priority === 'medium' ? 'Importante' : 'Quando der'; }

function renderUpdates() {
  const updates = state.updates.slice(0, 5);
  const content = updates.length ? updates.map(update => `<div class="update-item"><p>${escapeHTML(update.text)}</p><time>${escapeHTML(update.date)}</time></div>`).join('') : '<p class="updates-empty">Anote aqui ideias, melhorias e aprendizados que aparecerem no uso real.</p>';
  [$('#updates-list'), $('#updates-list-home')].filter(Boolean).forEach(list => { list.innerHTML = content; });
}

function formatTaskDate(date) {
  if (!date) return 'sem data';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${date}T12:00:00`));
}

function filteredTasks() {
  const area = $('#task-filter').value, period = $('#task-period').value;
  return state.tasks.filter(task => (area === 'all' || task.area === area)
    && matchesSearch(`${task.title} ${task.note} ${task.description}`, $('#task-search').value)
    && ($('#task-show-done').checked || task.status !== 'done')
    && (period === 'all' || (period === 'actionable' ? actionableTasks([task]).length > 0 : period === 'undated' ? !task.date : task.date && task.date <= DATE_KEY)));
}
function renderTaskView() {
  const board = state.settings.taskView === 'board';
  $('#task-list-view').hidden = board;
  $('#task-board-view').hidden = !board;
  $$('[data-task-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.taskView === (board ? 'board' : 'list'))));
  const tasks = filteredTasks();
  $('#tasks-summary').textContent = `${tasks.length} tarefa(s) nesta visualização · ${state.tasks.filter(task => task.status === 'doing').length} em andamento`;
}
function openTaskEditor(task = null) {
  $('#task-form').reset();
  $('#task-id-input').value = task?.id || '';
  $('#task-title-input').value = task?.title || '';
  $('#task-note-input').value = task?.note || '';
  $('#task-description-input').value = task?.description || '';
  $('#task-date-input').value = task ? task.date : DATE_KEY;
  $('#task-area-input').value = task?.area || 'personal';
  $('#task-priority-input').value = task?.priority || 'medium';
  $('#task-status-input').value = task?.status || 'backlog';
  $('#task-dialog-title').textContent = task ? 'Editar tarefa' : 'Nova tarefa';
  $('#delete-task').hidden = !task;
  openDialog('task-dialog');
  $('#task-title-input').focus();
}
function bindTaskEditors() {
  $$('[data-edit-task]').forEach(button => button.onclick = () => openTaskEditor(state.tasks.find(task => task.id === button.dataset.editTask)));
}
function renderPlanner() {
  const tasks = filteredTasks().sort((a, b) => (a.status === 'done') - (b.status === 'done') || (a.date || '9999').localeCompare(b.date || '9999'));
  $('#planner-list').innerHTML = tasks.length ? tasks.map(task => `
    <div class="planner-item ${task.status === 'done' ? 'done' : ''}">
      <input class="planner-check" type="checkbox" aria-label="Concluir tarefa: ${escapeHTML(task.title)}" data-planner-task="${escapeHTML(task.id)}" ${task.status === 'done' ? 'checked' : ''}/>
      <div class="planner-copy"><button class="task-title-button" data-edit-task="${escapeHTML(task.id)}">${escapeHTML(task.title)}</button><p>${escapeHTML(task.description || task.note || STATUS[task.status])}</p></div>
      <div><span class="badge ${task.priority}">${priorityLabel(task.priority)}</span><span class="task-date">${formatTaskDate(task.date)}</span></div>
    </div>`).join('') : '<p class="updates-empty">Nenhuma tarefa nesta área. Capture a primeira.</p>';
  renderTaskView(); bindTaskEditors();
  $$('[data-planner-task]').forEach(input => input.onchange = () => updateTask(input.dataset.plannerTask, { status: input.checked ? 'done' : 'next' }));
}

function moveTask(id, status) {
  const task = state.tasks.find(item => item.id === id);
  if (!task || task.status === status) return;
  if (status === 'doing' && state.tasks.filter(item => item.status === 'doing').length >= WIP_LIMIT) {
    showToast(`O limite de ${WIP_LIMIT} itens em andamento foi atingido. Finalize ou mova um cartão antes.`); return;
  }
  const previous = task.status;
  task.status = status; save(); renderAll();
  if (status === 'done') showUndo('Tarefa concluída.', () => {
    const current = state.tasks.find(item => item.id === id);
    if (!current || current.status !== 'done') return;
    current.status = previous === 'doing' && state.tasks.filter(item => item.status === 'doing').length >= WIP_LIMIT ? 'next' : previous;
    save(); renderAll();
  });
}

function updateTask(id, updates) {
  const task = state.tasks.find(item => item.id === id);
  if (!task) return;
  if (updates.status) { moveTask(id, updates.status); return; }
  Object.assign(task, updates); save(); renderAll();
}

function renderKanban() {
  const flow = ['backlog', 'next', 'doing', 'done'];
  flow.forEach(status => {
    const tasks = filteredTasks().filter(task => task.status === status);
    const zone = $(`.drop-zone[data-status="${status}"]`);
    $(`#count-${status}`).textContent = tasks.length;
    zone.innerHTML = tasks.length ? tasks.map(task => {
      const index = flow.indexOf(status); const left = index > 0 ? flow[index - 1] : null; const right = index < flow.length - 1 ? flow[index + 1] : null;
      if (status === 'done') return `<article class="kanban-card completed-card" draggable="true" data-task-id="${escapeHTML(task.id)}"><span class="completed-mark">✓ Concluída</span><h4><button class="task-title-button" data-edit-task="${escapeHTML(task.id)}">${escapeHTML(task.title)}</button></h4><button class="text-button" data-move="${escapeHTML(task.id)}" data-to="next">Reabrir</button></article>`;
      return `<article class="kanban-card" draggable="true" data-task-id="${escapeHTML(task.id)}"><span class="badge ${task.area}">${task.area === 'work' ? 'Trabalho' : 'Pessoal'}</span><h4><button class="task-title-button" data-edit-task="${escapeHTML(task.id)}">${escapeHTML(task.title)}</button></h4>${task.description ? `<p>${escapeHTML(task.description)}</p>` : ''}${task.note ? `<small class="kanban-next">Próxima ação: ${escapeHTML(task.note)}</small>` : ''}<div class="kanban-meta"><span class="badge ${task.priority}">${priorityLabel(task.priority)}</span><span class="task-date">${formatTaskDate(task.date)}</span></div><div class="kanban-actions">${left ? `<button class="move-button" data-move="${escapeHTML(task.id)}" data-to="${left}">← ${STATUS[left]}</button>` : ''}${right ? `<button class="move-button" data-move="${escapeHTML(task.id)}" data-to="${right}">${STATUS[right]} →</button>` : ''}</div></article>`;
    }).join('') : '<p class="empty-column">Nenhuma tarefa aqui</p>';
    if (status !== 'done') zone.insertAdjacentHTML('beforeend', `<button class="column-add" data-add-in-column="${status}">+ Adicionar tarefa</button>`);
  });
  bindTaskEditors();
  $$('.kanban-card').forEach(card => card.addEventListener('dragstart', event => { event.dataTransfer.setData('text/plain', card.dataset.taskId); event.dataTransfer.effectAllowed = 'move'; }));
  $$('.drop-zone').forEach(zone => {
    zone.ondragover = event => { event.preventDefault(); zone.classList.add('drag-over'); };
    zone.ondragleave = () => zone.classList.remove('drag-over');
    zone.ondrop = event => { event.preventDefault(); zone.classList.remove('drag-over'); moveTask(event.dataTransfer.getData('text/plain'), zone.dataset.status); };
  });
  $$('[data-move]').forEach(button => button.onclick = () => moveTask(button.dataset.move, button.dataset.to));
  $$('[data-add-in-column]').forEach(button => button.onclick = () => { openTaskEditor(); $('#task-status-input').value = button.dataset.addInColumn; });
}

function renderLearning() {
  $$('.library-tab').forEach(tab => { tab.classList.toggle('active', tab.dataset.library === activeLibrary); tab.setAttribute('aria-pressed', String(tab.dataset.library === activeLibrary)); });
  const categories = [...new Set(state.learning.filter(item => activeLibrary === 'all' || item.type === activeLibrary).map(item => item.category || 'Geral'))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const categoryFilter = $('#learning-category-filter');
  categoryFilter.innerHTML = '<option value="all">Todas as categorias</option>' + categories.map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join('');
  if (!categories.includes(activeLearningCategory)) activeLearningCategory = 'all';
  categoryFilter.value = activeLearningCategory;
  const items = state.learning.filter(item => (activeLibrary === 'all' || item.type === activeLibrary) && (activeLearningCategory === 'all' || (item.category || 'Geral') === activeLearningCategory) && (!learningSearch || `${item.title} ${item.author} ${item.description}`.toLocaleLowerCase('pt-BR').includes(learningSearch)) && (learningStatus === 'all' || (learningStatus === 'done' ? item.total > 0 && item.current >= item.total : item.total === 0 || item.current < item.total)));
  $('#learning-summary').textContent = `${state.learning.length} ${state.learning.length === 1 ? 'item' : 'itens'} · ${state.learning.filter(item => item.total > 0 && item.current >= item.total).length} concluídos`;
  $('#library-list').innerHTML = items.length ? items.map(item => {
    const percentage = progress(item.current, item.total);
    return `<article class="learning-card card ${percentage === 100 ? 'is-complete' : ''}" data-study-color="${item.color}"><div class="learning-card-top"><span class="learning-type">${item.type === 'reading' ? 'Leitura' : 'Curso'} · ${escapeHTML(item.category)}</span><button class="text-button" data-edit-learning="${escapeHTML(item.id)}">Editar</button></div><h3>${escapeHTML(item.title)}</h3><p class="learning-author">${escapeHTML(item.author || 'Seu próximo aprendizado')}</p>${item.description ? `<p class="learning-description">${escapeHTML(item.description)}</p>` : ''}<footer><div class="progress-track"><span style="width:${percentage}%"></span></div><span>${percentage}%</span></footer><div class="learning-card-bottom"><span>${item.current}/${item.total || '?'} ${learningUnit(item)}</span><button class="secondary-button" data-learning-progress="${escapeHTML(item.id)}">${percentage === 100 ? '✓ Concluído' : 'Registrar progresso'}</button></div>${item.url ? `<a class="text-button learning-link" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">Abrir material ↗</a>` : ''}</article>`;
  }).join('') : '<p class="updates-empty">Nenhum estudo neste filtro. Adicione um livro ou curso, ou limpe os filtros.</p>';
  $$('[data-learning-progress]').forEach(button => button.onclick = () => {
    const item = state.learning.find(entry => entry.id === button.dataset.learningProgress);
    $('#progress-item-id').value = item.id;
    $('#progress-title').textContent = item.title;
    $('#progress-copy').textContent = `Até onde você chegou? Informe o total acumulado em ${learningUnit(item)}.`;
    $('#progress-current').value = item.current; $('#progress-total').value = item.total || '';
    openDialog('learning-progress-dialog'); $('#progress-current').focus();
  });
  $$('[data-edit-learning]').forEach(button => button.onclick = () => openLearningEditor(state.learning.find(item => item.id === button.dataset.editLearning)));
  bindStudySliders();
  renderHomeStudies();
}
function learningUnit(item) { return ({ pages: 'páginas', lessons: 'aulas', hours: 'horas' })[item.unit] || (item.type === 'course' ? 'horas' : 'páginas'); }
function openLearningEditor(item) {
  $('#learning-form').reset();
  $('#learning-id-input').value = item?.id || '';
  $('#learning-dialog-title').textContent = item ? 'Editar estudo' : 'Adicionar estudo';
  for (const key of ['title', 'author', 'category', 'description', 'url']) $(`#learning-${key}-input`).value = item?.[key] || '';
  $('#learning-type-input').value = item?.type || (activeLibrary === 'course' ? 'course' : 'reading');
  $('#learning-unit-input').value = item?.unit || (activeLibrary === 'course' ? 'lessons' : 'pages');
  $('#learning-color-input').value = item?.color || 'sage';
  $('#learning-total-input').value = item?.total || '';
  $('#learning-current-input').value = item?.current || 0;
  $('#learning-delete').hidden = !item;
  openDialog('learning-dialog'); $('#learning-title-input').focus();
}
function renderHomeStudies() {
  const items = state.learning.filter(item => !item.total || item.current < item.total).slice(0, 2);
  $('#home-studies').hidden = state.settings.showHomeStudies === false || !items.length;
  $('#home-study-list').innerHTML = items.length ? items.map(item => `<button class="home-study-item" data-open-study="${escapeHTML(item.id)}"><span>${item.type === 'course' ? 'Curso' : 'Leitura'}</span><strong>${escapeHTML(item.title)}</strong><small>${progress(item.current, item.total)}% · continuar →</small></button>`).join('') : '<p class="updates-empty">Separe um livro ou curso para continuar no seu ritmo.</p>';
  $$('[data-open-study]').forEach(button => button.onclick = () => {
    activeLibrary = 'all'; activeLearningCategory = 'all'; learningSearch = ''; learningStatus = 'all';
    $('#learning-search').value = ''; $('#learning-status-filter').value = 'all';
    renderLearning(); setRoute('biblioteca');
    const control = $$('[data-learning-progress]').find(item => item.dataset.learningProgress === button.dataset.openStudy);
    control?.click();
  });
}

function renderVision() {
  $('#dream-grid').innerHTML = state.dreams.length
    ? state.dreams.map(dream => `<article class="dream-card"><span class="dream-emoji">${escapeHTML(dream.emoji)}</span><h3>${escapeHTML(dream.title)}</h3><p>${escapeHTML(dream.note)}</p></article>`).join('')
    : '<article class="vision-empty"><span>✦</span><h3>Seu quadro começa em branco</h3><p>Use os campos de direção abaixo para registrar o que importa. Em breve, este espaço pode ganhar imagens e metas.</p></article>';
  $$('[data-ikigai]').forEach(field => {
    field.value = state.ikigai[field.dataset.ikigai] || '';
    field.oninput = event => { state.ikigai[event.target.dataset.ikigai] = event.target.value; save(); };
  });
}

function cycleStats(cycle) {
  const habits = habitsForCycle(cycle.id);
  const days = Object.keys(state.habits).filter(day => day.startsWith(cycle.month) && Object.keys(state.habits[day] || {}).length);
  const summaries = days.map(daySummary);
  const possible = summaries.reduce((total, day) => total + day.total, 0);
  const completed = summaries.reduce((total, day) => total + day.completed, 0);
  return { habits: habits.length, days: days.length, percentage: possible ? Math.round((completed / possible) * 100) : 0 };
}

function renderCycleDayAgenda(day) {
  const tasks = state.tasks.filter(task => task.date === day).sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done') || Number(b.priority === 'high') - Number(a.priority === 'high'));
  const list = tasks.length ? tasks.map(task => `<div class="month-agenda-item ${task.status === 'done' ? 'done' : ''}">
    <input type="checkbox" data-cycle-task-done="${escapeHTML(task.id)}" ${task.status === 'done' ? 'checked' : ''} aria-label="Concluir ${escapeHTML(task.title)}" />
    <button type="button" data-cycle-task-edit="${escapeHTML(task.id)}"><strong>${escapeHTML(task.title)}</strong><small>${task.description ? escapeHTML(task.description) : `${STATUS[task.status]} · ${task.area === 'work' ? 'trabalho' : 'pessoal'}`}</small></button>
    <span class="badge ${task.priority}">${priorityLabel(task.priority)}</span>
  </div>`).join('') : '<div class="month-agenda-empty"><strong>Dia livre por enquanto.</strong><span>Coloque só o que realmente precisa acontecer.</span></div>';
  return `<section class="cycle-day-agenda"><header><div><span class="section-label">PLANO DO DIA</span><h3>${escapeHTML(formatHistoryDate(day))}</h3><p>${tasks.length ? `${tasks.length} ${tasks.length === 1 ? 'item planejado' : 'itens planejados'}` : 'Um espaço aberto para organizar o dia.'}</p></div><div class="inline-actions"><button type="button" class="text-button" id="cycle-day-edit-record" ${day > DATE_KEY ? 'hidden' : ''}>Revisar dia</button><button type="button" class="primary-button" id="cycle-day-add-task">+ Planejar tarefa</button></div></header><div class="month-agenda-list">${list}</div></section>`;
}

function renderCycles() {
  const calendarOpen = $('#active-cycle-overview .cycle-days')?.open;
  const selected = activeCycle();
  if (!selected) return;
  const monthName = monthLabel(selected.month);
  const cycleName = $('#today-cycle-name');
  const cycleMonth = $('#today-cycle-month');
  const homeCycle = $('#home-cycle-label');
  const todayCycle = cycleForDay(selectedTodayDate);
  if (cycleName) cycleName.textContent = todayCycle?.name || 'Crie este mês para começar';
  if (cycleMonth) cycleMonth.textContent = monthLabel(selectedTodayDate.slice(0, 7));
  if (homeCycle) homeCycle.textContent = selected.name;
  const stats = cycleStats(selected);
  $('#active-cycle-overview').innerHTML = `${cycleCover(selected) ? `<img class="cycle-overview-banner" src="${escapeHTML(cycleCover(selected))}" alt="" />` : ''}<div class="cycle-overview-copy"><span class="soft-pill">Mês aberto · ${escapeHTML(monthName)}</span><h2>${escapeHTML(selected.name)}</h2><p>${escapeHTML(selected.description || 'Defina uma intenção para este ciclo.')}</p><div class="cycle-goals">${selected.goals.length ? selected.goals.map(goal => `<span>○ ${escapeHTML(goal)}</span>`).join('') : '<span>Adicione metas ao editar este mês.</span>'}</div></div><div class="cycle-overview-stats"><strong>${stats.percentage}%</strong><span>consistência em ${stats.days} ${stats.days === 1 ? 'dia' : 'dias'}</span><small>${stats.habits} hábitos ativos</small><button class="secondary-button" data-manage-cycle-habits="${escapeHTML(selected.id)}">Configurar hábitos</button></div>`;
  const overview = $('#active-cycle-overview');
  const hero = document.createElement('div');
  hero.className = `cycle-hero ${cycleCover(selected) ? 'has-cover' : ''}`;
  while (overview.firstChild) hero.append(overview.firstChild);
  overview.append(hero);
  const calendar = document.createElement('details');
  calendar.className = 'cycle-days';
  calendar.open = calendarOpen === undefined ? true : Boolean(calendarOpen);
  const numberOfDays = new Date(Number(selected.month.slice(0, 4)), Number(selected.month.slice(5)), 0).getDate();
  const firstWeekday = new Date(selected.month + '-01T12:00:00').getDay();
  if (!selectedCycleDay.startsWith(selected.month)) selectedCycleDay = selected.month === MONTH_KEY ? DATE_KEY : `${selected.month}-01`;
  calendar.innerHTML = '<summary>Calendário e planejamento do mês</summary><p class="support-note">Escolha um dia para planejar, revisar ou completar o que ficou para trás.</p><div class="cycle-days-grid">'
    + ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => '<span class="calendar-weekday">' + day + '</span>').join('')
    + '<span aria-hidden="true"></span>'.repeat(firstWeekday)
    + Array.from({ length: numberOfDays }, (_, index) => {
    const day = selected.month + '-' + String(index + 1).padStart(2, '0');
    const summary = daySummary(day);
    const tasks = state.tasks.filter(task => task.date === day);
    const taskCopy = tasks.length ? `${tasks.length} ${tasks.length === 1 ? 'item' : 'itens'}` : '';
    const dayCopy = [day <= DATE_KEY && summary.hasData ? `${summary.percentage}%` : '', taskCopy].filter(Boolean).join(' · ') || 'livre';
    return `<button type="button" data-cycle-day="${day}" class="${summary.hasData ? 'recorded' : ''} ${tasks.length ? 'planned' : ''} ${day === selectedCycleDay ? 'selected' : ''}" aria-label="${formatHistoryDate(day)}: ${dayCopy}"><span>${index + 1}</span><small>${escapeHTML(dayCopy)}</small></button>`;
  }).join('') + '</div>' + renderCycleDayAgenda(selectedCycleDay);
  $('#active-cycle-overview').append(calendar);
  $$('[data-cycle-day]').forEach(button => button.onclick = () => { selectedCycleDay = button.dataset.cycleDay; renderCycles(); requestAnimationFrame(() => $('.cycle-day-agenda')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })); });
  $$('[data-cycle-task-edit]').forEach(button => button.onclick = () => openTaskEditor(state.tasks.find(task => task.id === button.dataset.cycleTaskEdit)));
  $$('[data-cycle-task-done]').forEach(input => input.onchange = () => moveTask(input.dataset.cycleTaskDone, input.checked ? 'done' : 'next'));
  $('#cycle-day-add-task').onclick = () => { openTaskEditor(); $('#task-date-input').value = selectedCycleDay; $('#task-status-input').value = 'next'; };
  if (selectedCycleDay <= DATE_KEY) $('#cycle-day-edit-record').onclick = () => { setTodayDate(selectedCycleDay); setRoute('hoje'); };
  const ordered = [...state.cycles].sort((a, b) => b.month.localeCompare(a.month));
  $('#cycles-grid').innerHTML = ordered.map(cycle => {
    const itemStats = cycleStats(cycle);
    const isActive = cycle.id === selected.id;
    return `<article class="card cycle-card ${isActive ? 'active' : ''}" data-accent-card="${escapeHTML(cycle.accent)}"><div class="cycle-cover ${cycleCover(cycle) ? 'has-image' : ''}" data-cycle-cover="${escapeHTML(cycle.id)}"><span>${escapeHTML(monthLabel(cycle.month, { month: 'short' }))}</span></div><div class="cycle-card-body"><span class="cycle-month">${escapeHTML(monthLabel(cycle.month))}</span><h3>${escapeHTML(cycle.name)}</h3><p>${escapeHTML(cycle.description || 'Sem descrição ainda.')}</p><div class="cycle-card-meta"><span>${itemStats.habits} hábitos</span><span>${itemStats.days} dias</span><strong>${itemStats.percentage}%</strong></div><div class="cycle-card-actions"><button class="${isActive ? 'primary-button' : 'secondary-button'}" data-open-cycle="${escapeHTML(cycle.id)}">${isActive ? 'Mês aberto' : 'Abrir mês'}</button><button class="text-button" data-edit-cycle="${escapeHTML(cycle.id)}">Editar</button></div></div></article>`;
  }).join('');
  $$('[data-cycle-cover]').forEach(cover => {
    const cycle = state.cycles.find(item => item.id === cover.dataset.cycleCover);
    const image = cycleCover(cycle);
    if (image) cover.style.backgroundImage = `url(${JSON.stringify(image)})`;
  });
  $$('[data-open-cycle]').forEach(button => button.onclick = () => { state.activeCycleId = button.dataset.openCycle; const cycle = state.cycles.find(item => item.id === state.activeCycleId); selectedCycleDay = cycle?.month === MONTH_KEY ? DATE_KEY : `${cycle?.month || MONTH_KEY}-01`; save(); renderAll(); $('#active-cycle-overview').scrollIntoView({ behavior: 'smooth' }); });
  $$('[data-edit-cycle]').forEach(button => button.onclick = () => openCycleEditor(state.cycles.find(cycle => cycle.id === button.dataset.editCycle)));
  $$('[data-manage-cycle-habits]').forEach(button => button.onclick = () => { state.activeCycleId = button.dataset.manageCycleHabits; save(); renderHabitManager(); openDialog('habit-dialog'); });
  const create = document.createElement('button');
  create.className = 'new-cycle-card'; create.type = 'button';
  create.innerHTML = '<span aria-hidden="true">+</span><strong>Criar outro mês</strong><small>Personalize uma nova etapa</small>';
  create.onclick = () => { openCycleEditor(); $('#cycle-month-input').value = shiftMonth(selected.month, 1); };
  $('#cycles-grid').append(create);
  filterCycleCards();
}

function openCycleEditor(cycle = null) {
  $('#cycle-form').reset();
  $('#cycle-id-input').value = cycle?.id || '';
  $('#cycle-month-input').value = cycle?.month || MONTH_KEY;
  $('#cycle-name-input').value = cycle?.name || '';
  $('#cycle-description-input').value = cycle?.description || '';
  $('#cycle-goals-input').value = cycle?.goals?.join('\n') || '';
  $('#cycle-image-input').value = cycle?.image?.startsWith('http') ? cycle.image : '';
  $('#cycle-accent-input').value = cycle?.accent || 'sage';
  $('#cycle-banner-input').value = cycle ? cycle.banner || '' : 'forest';
  $('#copy-cycle-habits-label').hidden = Boolean(cycle);
  $('#copy-cycle-habits').checked = true;
  renderBannerPicker();
  $('#cycle-dialog-title').textContent = cycle ? 'Editar ciclo mensal' : 'Criar um novo mês';
  openDialog('cycle-dialog');
  setTimeout(() => $('#cycle-name-input').focus(), 0);
}

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) { resolve(''); return; }
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, 1200 / image.width, 720 / image.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', .76));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderNotes() {
  const search = notesSearch.trim().toLocaleLowerCase('pt-BR');
  const categories = [...new Set(state.notes.map(note => note.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const filter = $('#notes-category-filter');
  filter.innerHTML = '<option value="all">Todas as categorias</option>' + categories.map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join('');
  filter.value = categories.includes(notesCategory) ? notesCategory : 'all';
  $('#note-categories').innerHTML = categories.map(category => `<option value="${escapeHTML(category)}"></option>`).join('');
  const notes = [...state.notes].filter(note => (notesCategory === 'all' || note.category === notesCategory) && (!search || `${note.title} ${note.body} ${note.category}`.toLocaleLowerCase('pt-BR').includes(search))).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  $('#notes-list').innerHTML = notes.length ? notes.map(note => `<article class="card note-card ${note.pinned ? 'pinned' : ''}"><div class="note-card-top"><span>${escapeHTML(note.category)}</span>${note.pinned ? '<i>fixada</i>' : ''}</div><h3>${escapeHTML(note.title)}</h3><p>${escapeHTML(note.body)}</p><footer><time>${new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(note.updatedAt))}</time><button class="text-button" data-edit-note="${escapeHTML(note.id)}">Abrir</button></footer></article>`).join('') : '<div class="empty-state"><span>□</span><h3>Nenhuma nota encontrada</h3><p>Crie um lugar para aquela ideia que não cabe em uma tarefa.</p></div>';
  $$('[data-edit-note]').forEach(button => button.onclick = () => openNoteEditor(state.notes.find(note => note.id === button.dataset.editNote)));
}

function openNoteEditor(note = null) {
  $('#note-form').reset();
  $('#note-id-input').value = note?.id || '';
  $('#note-title-input').value = note?.title || '';
  $('#note-category-input').value = note?.category || '';
  $('#note-body-input').value = note?.body || '';
  $('#note-pinned-input').checked = Boolean(note?.pinned);
  $('#note-dialog-title').textContent = note ? 'Editar nota' : 'Nova nota';
  openDialog('note-dialog');
  setTimeout(() => $('#note-title-input').focus(), 0);
}

function renderQuote() {
  const text = $('#daily-quote-text');
  const author = $('#daily-quote-author');
  if (!text || !author) return;
  const dayIndex = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const quote = QUOTES[(dayIndex + Number(state.settings.quoteOffset || 0)) % QUOTES.length];
  text.textContent = quote.text;
  author.textContent = quote.author;
}

function renderPreferences() {
  renderScenePickers();
  $$('button[data-accent]').forEach(button => button.classList.toggle('active', button.dataset.accent === state.settings.accent));
  $$('button[data-density]').forEach(button => button.classList.toggle('active', button.dataset.density === state.settings.density));
  $$('button[data-font-scale]').forEach(button => button.classList.toggle('active', button.dataset.fontScale === state.settings.fontScale));
  $('#toggle-home-news').checked = state.settings.showNews !== false;
  $('#toggle-home-scene').checked = state.settings.showHomeScene !== false;
  $('#toggle-reduced-motion').checked = Boolean(state.settings.reducedMotion);
  $('#toggle-home-studies').checked = state.settings.showHomeStudies !== false;
  for (const key of ['surface', 'fontFamily', 'contentWidth', 'startPage']) $(`[data-preference="${key}"]`).value = state.settings[key] || defaultState.settings[key];
}

function renderHabitManager() {
  const cycle = activeCycle();
  const habits = state.habitDefinitions.filter(habit => !cycle || habit.cycleId === cycle.id);
  const title = $('#habit-dialog .modal-header h2');
  const copy = $('#habit-dialog .modal-header p:not(.section-label)');
  if (title) title.textContent = cycle ? `Hábitos de ${cycle.name}` : 'Ajuste seus hábitos';
  if (copy) copy.textContent = 'Arraste ⠿ para definir a ordem do dia. Arquivar mantém o histórico e tira o hábito da lista de hoje.';
  const active = habits.filter(habit => habit.active !== false);
  const archived = habits.filter(habit => habit.active === false);
  const row = habit => {
    const id = escapeHTML(habit.id);
    const isArchived = habit.active === false;
    const handle = isArchived
      ? '<span class="habit-drag-handle is-placeholder" aria-hidden="true"></span>'
      : `<button type="button" class="habit-drag-handle" data-habit-drag="${id}" title="Arraste para reordenar (ou use ↑/↓)" aria-label="Reordenar ${escapeHTML(habit.title)}. Use as setas para mover.">⠿</button>`;
    const remove = habitHasRecords(habit.id) ? '' : `<button type="button" class="archive-habit delete-habit" data-delete-habit="${id}" title="Nunca foi marcado: pode ser excluído sem perder histórico">Excluir</button>`;
    return `
    <div class="habit-edit-row ${isArchived ? 'archived' : ''}" ${isArchived ? '' : `data-habit-row="${id}"`}>
      ${handle}
      <label>Hábito<input data-habit-field="title" data-habit-edit="${id}" value="${escapeHTML(habit.title)}" /></label>
      <label>Gatilho<input data-habit-field="cue" data-habit-edit="${id}" value="${escapeHTML(habit.cue || '')}" placeholder="Opcional" /></label>
      <div class="habit-row-actions"><button type="button" class="archive-habit" data-archive-habit="${id}">${isArchived ? 'Reativar' : 'Arquivar'}</button>${remove}</div>
    </div>`;
  };
  $('#habit-manager-list').innerHTML = (active.length ? active.map(row).join('') : '<p class="updates-empty">Nenhum hábito ativo neste mês. Adicione o primeiro abaixo.</p>')
    + (archived.length ? `<p class="habit-group-label">Arquivados · ${archived.length}</p>${archived.map(row).join('')}` : '');
  $$('[data-habit-edit]').forEach(input => input.oninput = event => {
    const habit = state.habitDefinitions.find(item => item.id === event.target.dataset.habitEdit);
    if (!habit) return;
    habit[event.target.dataset.habitField] = event.target.value;
    save(); renderHabits(); updateSummary();
  });
  $$('[data-archive-habit]').forEach(button => button.onclick = () => {
    const habit = state.habitDefinitions.find(item => item.id === button.dataset.archiveHabit);
    if (!habit) return;
    habit.active = habit.active === false;
    save(); renderHabitManager(); renderHabits(); updateSummary();
    showToast(habit.active ? `“${habit.title}” voltou para a lista de hoje.` : `“${habit.title}” arquivado. O histórico continua salvo.`);
  });
  $$('[data-delete-habit]').forEach(button => button.onclick = () => {
    const habit = state.habitDefinitions.find(item => item.id === button.dataset.deleteHabit);
    if (!habit || habitHasRecords(habit.id) || !confirm(`Excluir “${habit.title}”? Ele nunca foi marcado, então nenhum histórico será perdido.`)) return;
    removeHabitDefinition(habit.id);
    save(); renderHabitManager(); renderHabits(); updateSummary(); showToast('Hábito excluído.');
  });
  bindHabitReorder(active);
}

function habitHasRecords(id) {
  return Object.values(state.habits).some(day => day && typeof day === 'object' && Object.hasOwn(day, id));
}

function removeHabitDefinition(id) {
  state.habitDefinitions = state.habitDefinitions.filter(habit => habit.id !== id);
  state.cycles.forEach(cycle => { cycle.habitIds = cycle.habitIds.filter(habitId => habitId !== id); });
}

function moveHabit(sourceId, targetId, after) {
  const list = state.habitDefinitions;
  if (sourceId === targetId) return false;
  const from = list.findIndex(habit => habit.id === sourceId);
  if (from < 0 || !list.some(habit => habit.id === targetId)) return false;
  const [habit] = list.splice(from, 1);
  const to = list.findIndex(item => item.id === targetId);
  list.splice(to + (after ? 1 : 0), 0, habit);
  return true;
}

function commitHabitOrder(focusId) {
  save(); renderHabitManager(); renderHabits(); updateSummary();
  if (focusId) $(`[data-habit-drag="${CSS.escape(focusId)}"]`)?.focus();
}

function bindHabitReorder(habits) {
  const rows = $$('[data-habit-row]');
  const clearMarks = () => rows.forEach(row => row.classList.remove('drop-before', 'drop-after', 'dragging'));
  let draggedId = null;
  $$('[data-habit-drag]').forEach(handle => {
    const row = handle.closest('[data-habit-row]');
    handle.onpointerdown = () => { row.draggable = true; };
    handle.onpointerup = () => { row.draggable = false; };
    handle.onkeydown = event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      const index = habits.findIndex(habit => habit.id === handle.dataset.habitDrag);
      const neighbor = habits[index + (event.key === 'ArrowUp' ? -1 : 1)];
      if (neighbor && moveHabit(handle.dataset.habitDrag, neighbor.id, event.key === 'ArrowDown')) commitHabitOrder(handle.dataset.habitDrag);
    };
  });
  rows.forEach(row => {
    row.ondragstart = event => {
      draggedId = row.dataset.habitRow;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', draggedId);
      requestAnimationFrame(() => row.classList.add('dragging'));
    };
    row.ondragend = () => { row.draggable = false; draggedId = null; clearMarks(); };
    row.ondragover = event => {
      if (!draggedId || draggedId === row.dataset.habitRow) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      const rect = row.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;
      rows.forEach(item => item !== row && item.classList.remove('drop-before', 'drop-after'));
      row.classList.toggle('drop-after', after);
      row.classList.toggle('drop-before', !after);
    };
    row.ondragleave = event => { if (!row.contains(event.relatedTarget)) row.classList.remove('drop-before', 'drop-after'); };
    row.ondrop = event => {
      event.preventDefault();
      const after = row.classList.contains('drop-after');
      const sourceId = draggedId;
      clearMarks();
      if (sourceId && moveHabit(sourceId, row.dataset.habitRow, after)) commitHabitOrder();
    };
  });
}

function formatTimer() { return `${String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:${String(timerSeconds % 60).padStart(2, '0')}`; }

function updatePipTimer() {
  if (!pipWindow || pipWindow.closed) return;
  const display = pipWindow.document.getElementById('pip-timer-display');
  const action = pipWindow.document.getElementById('pip-timer-action');
  const label = pipWindow.document.getElementById('pip-timer-label');
  if (display) display.textContent = formatTimer();
  if (action) action.textContent = timerRunning ? 'Pausar' : 'Começar';
  if (label) label.textContent = timerMode === 'break' ? 'PAUSA' : timerRunning ? 'FOCO EM ANDAMENTO' : 'FOCO PAUSADO';
}

function updateTimerDisplay() {
  const formatted = formatTimer();
  $('#timer-display').textContent = formatted;
  $('#timer-start').textContent = timerRunning ? 'Pausar' : !timerSeconds ? 'Repetir sessão' : timerSeconds < timerPreset * 60 ? 'Retomar' : 'Começar';
  $('#timer-mode').textContent = !timerSeconds ? 'Ciclo concluído' : timerMode === 'break' ? 'Pausa consciente' : timerRunning ? 'Foco em andamento' : 'Hora de focar';
  $('#floating-timer-display').textContent = formatted;
  $('#floating-timer-toggle').textContent = timerRunning ? 'Pausar' : 'Retomar';
  $('#floating-timer-label').textContent = !timerSeconds ? 'CICLO CONCLUÍDO' : timerMode === 'break' ? 'PAUSA' : timerRunning ? 'FOCO EM ANDAMENTO' : 'FOCO PAUSADO';
  document.title = timerRunning ? `${formatted} · MindFlow` : 'MindFlow';
  $('#focus-session-progress').value = progress(timerPreset * 60 - timerSeconds, timerPreset * 60);
  $('#focus-session-copy').textContent = `${timerPreset} min de ${timerMode === 'break' ? 'pausa' : 'foco'} · ${timerRunning ? 'em andamento' : !timerSeconds ? 'concluídos' : timerSeconds < timerPreset * 60 ? 'sessão pausada' : 'pronto para começar'}`;
  $('#focus-next-actions').hidden = Boolean(timerSeconds);
  $$('.focus-presets button').forEach(button => {
    const selected = Number(button.dataset.minutes) === timerPreset && (button.dataset.minutes === '5' ? 'break' : 'focus') === timerMode;
    button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected));
    button.disabled = timerRunning;
  });
  $('#focus-duration-form button').disabled = timerRunning;
  updatePipTimer();
}

function setTimerRunning(running) {
  return dispatchFocus({ action: running ? 'start' : 'pause' });
}
function applyFocusSnapshot(value) {
  const wasRunning = timerRunning;
  timerSeconds = value.seconds; timerPreset = value.minutes; timerRunning = value.running; timerMode = value.mode;
  if (timerRunning && !wasRunning) $('#floating-timer').hidden = false;
  if (value.completedId && !Object.hasOwn(state.focusSessions, value.completedId)) {
    const day = new Date().toLocaleDateString('en-CA');
    state.focusSessions[value.completedId] = day;
    if (value.mode === 'focus') state.focusMinutes[day] = (state.focusMinutes[day] || 0) + value.minutes;
    save(); renderHistoryPreview(); renderHistory(); updateSummary();
    showToast(value.mode === 'focus' ? `${value.minutes} ${value.minutes === 1 ? 'minuto de foco registrado' : 'minutos de foco registrados'}.` : 'Pausa concluída.');
  }
  updateTimerDisplay();
}
async function dispatchFocus(command) {
  try {
    const api = window.mindflowDesktop;
    let snapshot;
    if (api) snapshot = await api.timerAction(command);
    else if (command.action === 'configure') snapshot = browserClock.configure(command.minutes, command.mode);
    else snapshot = browserClock[command.action]();
    applyFocusSnapshot(snapshot);
  } catch (error) { showToast(error.message || 'Não foi possível ajustar o timer.'); }
}

async function openTimerPopout() {
  if (window.mindflowDesktop) { await window.mindflowDesktop.openMini(); return; }
  if (!('documentPictureInPicture' in window)) {
    showToast('Seu navegador não suporta mini janela. Use o timer flutuante no canto da página.'); return;
  }
  try {
    pipWindow = await window.documentPictureInPicture.requestWindow({ width: 290, height: 190 });
    const doc = pipWindow.document;
    doc.head.innerHTML = `<title>Foco · ${APP_NAME}</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#15342e;color:#f7fffb;font-family:Inter,Segoe UI,sans-serif}main{width:100%;box-sizing:border-box;padding:22px;text-align:center}.label{font:700 10px ui-monospace,Consolas,monospace;letter-spacing:1px;color:#9fe2d2}.time{margin:7px 0 16px;font:700 52px ui-monospace,Consolas,monospace;letter-spacing:-4px}button{border:0;border-radius:7px;padding:8px 12px;background:#70d2be;color:#09271f;font-weight:800;cursor:pointer}button+button{margin-left:7px;background:transparent;color:#d8f7ee;border:1px solid #4d9688}</style>`;
    doc.body.innerHTML = `<main><div class="label" id="pip-timer-label">FOCO</div><div class="time" id="pip-timer-display">${formatTimer()}</div><button id="pip-timer-action">${timerRunning ? 'Pausar' : 'Começar'}</button><button id="pip-open-focus">Abrir foco</button></main>`;
    doc.getElementById('pip-timer-action').onclick = () => setTimerRunning(!timerRunning);
    doc.getElementById('pip-open-focus').onclick = () => { window.focus(); setRoute('foco'); };
    pipWindow.addEventListener('pagehide', () => { pipWindow = null; }, { once: true });
    updatePipTimer();
  } catch { showToast('Não foi possível abrir a mini janela neste navegador.'); }
}

function bindFocus() {
  if (!focusBound) {
    focusBound = true;
    const api = window.mindflowDesktop;
    if (api) {
      api.onTimer(applyFocusSnapshot);
      api.getTimer().then(async value => {
        if (!value.configured) value = await api.timerAction({ action: 'configure', minutes: Math.max(1, Math.min(180, Math.round(Number(state.settings.focusDuration) || 25))), mode: 'focus' });
        applyFocusSnapshot(value); $('#focus-duration').value = value.minutes; $('#focus-kind').value = value.mode;
      }).catch(() => showToast('Não foi possível conectar ao timer. Reabra o aplicativo.'));
    }
    else {
      browserClock = new FocusClock(); browserClock.configure(Math.max(1, Math.min(180, Math.round(Number(state.settings.focusDuration) || 25))));
      applyFocusSnapshot(browserClock.snapshot());
      timerInterval = setInterval(() => { if (browserClock.running) applyFocusSnapshot(browserClock.snapshot()); }, 250);
    }
  }
  $('#timer-start').onclick = () => setTimerRunning(!timerRunning);
  $('#timer-reset').onclick = () => dispatchFocus({ action: 'reset' });
  $$('.focus-presets button').forEach(button => button.onclick = () => {
    prepareFocusSession(Number(button.dataset.minutes), button.dataset.minutes === '5' ? 'break' : 'focus');
  });
  $('#focus-duration').value = timerPreset;
  $('#focus-kind').value = timerMode;
  $('#focus-duration-form').onsubmit = event => {
    event.preventDefault(); const minutes = Number($('#focus-duration').value);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) return;
    prepareFocusSession(minutes, $('#focus-kind').value);
  };
  $$('.ritual-item input').forEach(input => {
    input.checked = Boolean(state.rituals[input.dataset.ritual]);
    input.onchange = event => { state.rituals[event.target.dataset.ritual] = event.target.checked; save(); };
  });
  $('#focus-task-input').value = state.focusTask || '';
  $('#focus-task-input').oninput = event => { state.focusTask = event.target.value; save(); };
  $('#popout-timer').onclick = openTimerPopout;
  $('#floating-timer-toggle').onclick = () => setTimerRunning(!timerRunning);
  $('#floating-timer-open').onclick = () => setRoute('foco');
  $('#hide-floating-timer').onclick = () => { $('#floating-timer').hidden = true; };
}

function newsEndpoint(topic, force = false) {
  return `/api/news?topic=${encodeURIComponent(NEWS_TOPICS[topic] ? topic : 'brazil')}${force ? '&refresh=1' : ''}`;
}

function formatNewsDate(value) {
  if (!value) return 'Data não informada';
  const compact = String(value).match(/^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?/);
  const date = compact ? new Date(`${compact[1]}-${compact[2]}-${compact[3]}T${compact[4] || '00'}:${compact[5] || '00'}:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data não informada';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
}
function renderNews(items, { loading = false, error = false, serverMissing = false } = {}) {
  const lists = [$('#news-list'), $('#news-list-page')];
  if (loading) { lists.forEach(list => { list.innerHTML = '<div class="news-skeleton" aria-label="Buscando destaques"><i></i><i></i><i></i></div>'; }); return; }
  if (error) {
    lists.forEach(list => { list.innerHTML = serverMissing
      ? '<div class="news-error"><strong>Ative as notícias do seu espaço</strong><p>O Live Server abre a página, mas não fornece as notícias. Na pasta do MindFlow, abra <strong>start.bat</strong> ou execute <code>npm.cmd start</code> e mantenha o terminal aberto. Depois, tente novamente aqui.</p><p>Você pode continuar neste endereço para manter seus dados. Ao trocar de endereço ou porta, use Exportar dados e Importar backup.</p><button class="secondary-button" data-retry-news>Tentar novamente</button></div>'
      : '<div class="news-error"><strong>Os jornais não responderam agora.</strong><p>Confira sua conexão e tente novamente em alguns instantes.</p><button class="text-button" data-retry-news>Tentar novamente</button></div>'; });
    $$('[data-retry-news]').forEach(button => button.onclick = () => loadNews({ force: true })); return;
  }
  const news = (Array.isArray(items) ? items : []).filter(item => safeHttp(item.url));
  lists.forEach(list => {
    const limit = list.id === 'news-list' ? 3 : 10;
    list.innerHTML = news.length ? news.slice(0, limit).map(article => {
      const image = safeHttp(article.image);
      const cover = image.startsWith('https://')
        ? `<img data-news-cover src="${escapeHTML(image)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
        : '<span class="news-cover-empty">Capa não disponível no feed</span>';
      return `<a class="news-item" href="${escapeHTML(safeHttp(article.url))}" target="_blank" rel="noopener noreferrer"><span class="news-cover">${cover}</span><span class="news-copy"><span class="news-meta">${escapeHTML(article.domain || 'Fonte original')} · ${escapeHTML(formatNewsDate(article.date || article.seendate))}</span><strong class="news-title">${escapeHTML(article.title)}</strong><span class="news-summary">${escapeHTML(article.summary || 'Este veículo não forneceu um resumo no feed. Abra a matéria para ler mais.')}</span><span class="news-open">Ler no veículo original ↗</span></span></a>`;
    }).join('') : '<p class="news-loading">Nenhuma manchete publicada nas últimas 48 horas neste tema. Experimente outro assunto.</p>';
    list.scrollLeft = 0;
    $$('img[data-news-cover]', list).forEach(image => { image.onerror = () => { image.closest('.news-cover').innerHTML = '<span class="news-cover-empty">Capa indisponível</span>'; }; });
  });
}
function setNewsStatus(message) {
  [$('#news-status'), $('#news-status-page')].forEach(status => { status.textContent = message; });
}
async function fetchNewsPayload(topic, signal, force = false) {
  const path = newsEndpoint(topic, force);
  const endpoints = [path];
  if (['localhost', '127.0.0.1'].includes(location.hostname) && location.port !== LOCAL_SERVER_PORT) endpoints.push(`http://127.0.0.1:${LOCAL_SERVER_PORT}` + path);
  let serverMissing = false;
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, { signal });
      if (response.status === 404 || !response.headers.get('content-type')?.includes('application/json')) { serverMissing = true; continue; }
      const payload = await response.json();
      if (!response.ok || !Array.isArray(payload.articles)) throw new Error('upstream');
      return payload;
    } catch (error) {
      if (signal.aborted || error.message === 'upstream') throw error;
      serverMissing = true;
    }
  }
  const error = new Error('news'); error.serverMissing = serverMissing; throw error;
}
async function loadNews({ force = false } = {}) {
  const topic = Object.hasOwn(NEWS_TOPICS, state.settings.newsTopic) ? state.settings.newsTopic : 'brazil';
  state.settings.newsTopic = topic;
  const cached = state.newsCache[topic];
  const validCache = [2, 3, 4].includes(cached?.version) && cached.items?.length;
  const fresh = cached?.version === 4 && validCache && Date.now() - cached.savedAt < 5 * 60 * 1000;
  // Cancel before an early cache return so an older topic cannot overwrite the selected one.
  newsRequest?.abort();
  newsRequest = null;
  [$('#refresh-news'), $('#refresh-news-page')].forEach(button => { button.disabled = false; });
  if (validCache) { renderNews(cached.items); setNewsStatus(`Salvo em ${formatNewsDate(cached.updatedAt)}`); }
  if (!force && fresh) return;
  const controller = new AbortController(); newsRequest = controller;
  [$('#refresh-news'), $('#refresh-news-page')].forEach(button => { button.disabled = true; });
  const timeout = setTimeout(() => controller.abort(), 10000);
  if (!validCache) renderNews([], { loading: true });
  setNewsStatus(validCache ? 'Atualizando os destaques…' : 'Buscando nos jornais…');
  try {
    const payload = await fetchNewsPayload(topic, controller.signal, force);
    if (newsRequest !== controller) return;
    const items = payload.articles.filter(article => article.title && safeHttp(article.url)).slice(0, 10);
    if (payload.stale) {
      renderNews(items); setNewsStatus(`Sem atualização · conteúdo de ${formatNewsDate(payload.updatedAt)}`); return;
    }
    if (!items.length && validCache) { renderNews(cached.items); setNewsStatus('Sem novas manchetes · última consulta salva'); return; }
    state.newsCache[topic] = { version: 4, savedAt: Date.now(), updatedAt: payload.updatedAt, items };
    save({ localOnly: true }); renderNews(items); setNewsStatus(`Consultado em ${formatNewsDate(payload.updatedAt)}`);
  } catch (error) {
    if (newsRequest !== controller) return;
    if (validCache) { renderNews(cached.items); setNewsStatus(`Sem conexão · salvo em ${formatNewsDate(cached.updatedAt)}`); }
    else { renderNews([], { error: true, serverMissing: error.serverMissing }); setNewsStatus('Atualização indisponível'); }
  } finally { clearTimeout(timeout); if (newsRequest === controller) { newsRequest = null; [$('#refresh-news'), $('#refresh-news-page')].forEach(button => { button.disabled = false; }); } }
}

function renderHistoryPreview() {
  const days = recentDateKeys(7).reverse().map(daySummary);
  const recorded = days.filter(day => day.hasData);
  const average = recorded.length ? Math.round(recorded.reduce((sum, day) => sum + day.percentage, 0) / recorded.length) : null;
  $('#history-preview-copy').textContent = recorded.length
    ? `${recorded.length} de 7 dias com registro · ${average}% de consistência quando você registrou.`
    : 'Registre hábitos, foco ou uma nota para começar a enxergar seu ritmo.';
  $('#history-week-preview').innerHTML = days.map(day => `
    <button class="week-day ${day.hasData ? 'recorded' : ''} ${day.day === DATE_KEY ? 'today' : ''}" data-history-preview-date="${escapeHTML(day.day)}" type="button">
      <span>${escapeHTML(formatHistoryWeekday(day.day))}</span>
      <strong>${day.hasData ? `${day.percentage}%` : '—'}</strong>
      <i style="--day-progress:${day.hasData ? Math.max(day.percentage, 8) : 4}%"></i>
    </button>`).join('');
  $$('[data-history-preview-date]').forEach(button => {
    button.onclick = () => { selectedHistoryDate = button.dataset.historyPreviewDate; setRoute('historico'); renderHistory(); };
  });
}

function renderHistory() {
  const summaries = historyDateKeys().map(daySummary);
  const lastWeek = recentDateKeys(7).map(daySummary);
  const recordedWeek = lastWeek.filter(day => day.hasData);
  const recordedDays = recordedDayKeys().size;
  const average = recordedWeek.length ? Math.round(recordedWeek.reduce((sum, day) => sum + day.percentage, 0) / recordedWeek.length) : null;
  const focus = lastWeek.reduce((sum, day) => sum + day.focus, 0);
  if (!summaries.some(day => day.day === selectedHistoryDate)) selectedHistoryDate = DATE_KEY;
  const selected = daySummary(selectedHistoryDate);
  $('#history-days-count').textContent = recordedDays;
  $('#history-week-average').textContent = average === null ? '—' : `${average}%`;
  $('#history-week-focus').textContent = `${focus} min`;
  renderHistoryChart();
  $('#history-list').innerHTML = summaries.map(day => `
    <button class="history-day ${day.day === selectedHistoryDate ? 'active' : ''} ${day.hasData ? 'recorded' : ''}" type="button" data-history-date="${escapeHTML(day.day)}">
      <span class="history-day-date">${escapeHTML(day.day === DATE_KEY ? 'Hoje' : formatHistoryDate(day.day, { weekday: 'short', day: 'numeric', month: 'short' }))}</span>
      <span class="history-day-meta">${day.hasData ? `${day.completed}/${day.total} hábitos · ${day.focus} min foco` : 'Sem registro'}</span>
      <strong>${day.hasData ? `${day.percentage}%` : '—'}</strong>
    </button>`).join('');
  $$('[data-history-date]').forEach(button => {
    button.onclick = () => { selectedHistoryDate = button.dataset.historyDate; renderHistory(); };
  });
  const journalFields = [
    ['O que fiz', 'did'], ['Conquistas', 'wins'], ['Ajustes', 'improve'], ['Reflexão', 'reflection'], ['Plano seguinte', 'tomorrow']
  ].filter(([, key]) => String(selected.journal[key] || '').trim());
  const checkinFields = [
    selected.checkin.mood && ['Humor', selected.checkin.mood],
    selected.checkin.sleep && ['Sono', selected.checkin.sleep],
    selected.checkin.wake && ['Acordei', selected.checkin.wake],
    selected.checkin.water && ['Água', `${selected.checkin.water} L`]
  ].filter(Boolean);
  $('#history-detail').innerHTML = `
    <div class="history-detail-heading"><div><p class="section-label">DETALHE DO DIA</p><h2>${escapeHTML(selected.day === DATE_KEY ? 'Hoje' : formatHistoryDate(selected.day))}</h2></div><strong>${selected.hasData ? `${selected.percentage}%` : '—'}</strong></div>
    ${selected.hasData ? `<p class="history-detail-summary">${selected.completed} de ${selected.total} hábitos concluídos · ${selected.focus} min de foco.</p>` : '<p class="history-detail-summary">Nenhum registro foi feito neste dia. Tudo bem: consistência começa com o próximo check-in.</p>'}
    <div class="history-habit-grid">${selected.habits.map(habit => `<span class="history-habit ${selected.values[habit.id] ? 'done' : ''}">${selected.values[habit.id] ? '✓' : '–'} ${escapeHTML(habit.title)}</span>`).join('')}</div>
    ${checkinFields.length ? `<div class="history-detail-section"><h3>Check-in</h3><dl>${checkinFields.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl></div>` : ''}
    ${journalFields.length ? `<div class="history-detail-section"><h3>Diário</h3>${journalFields.map(([label, key]) => `<div class="history-note"><strong>${escapeHTML(label)}</strong><p>${escapeHTML(selected.journal[key])}</p></div>`).join('')}</div>` : ''}
    ${selected.day <= DATE_KEY ? `<button class="secondary-button" id="history-edit-day">${selected.day === DATE_KEY ? 'Editar hoje' : 'Completar este dia'} →</button>` : ''}`;
  const editDayButton = $('#history-edit-day');
  if (editDayButton) editDayButton.onclick = () => { setTodayDate(selected.day); setRoute('hoje'); };
}
function renderHistoryChart() {
  const chart = state.settings.historyView === 'chart';
  $('#history-chart-card').hidden = !chart;
  $('#history-list-card').hidden = chart;
  $$('[data-history-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.historyView === (chart ? 'chart' : 'list'))));
  const count = $('#history-chart-period').value === '30' ? 30 : 7;
  const metric = $('#history-chart-metric').value;
  const days = recentDateKeys(count).sort().map(daySummary);
  const maximum = metric === 'focus' ? Math.max(30, ...days.map(day => day.focus)) : 100;
  $('#history-chart-scale').textContent = metric === 'focus' ? `Foco em minutos · máximo da escala: ${maximum} min` : 'Hábitos concluídos · escala de 0 a 100%';
  $('#history-chart').innerHTML = days.map(day => {
    const value = metric === 'focus' ? day.focus : day.percentage;
    const label = day.hasData ? `${value}${metric === 'focus' ? ' min' : '%'}` : 'sem registro';
    return `<button class="history-bar ${day.day === selectedHistoryDate ? 'selected' : ''}" data-chart-day="${day.day}" aria-label="${escapeHTML(formatHistoryDate(day.day))}: ${label}" title="${escapeHTML(formatHistoryDate(day.day))}: ${label}"><span class="bar-value">${day.hasData ? value : '—'}</span><span class="bar-track"><i style="height:${Math.max(2, value / maximum * 100)}%" class="${day.hasData ? '' : 'no-record'}"></i></span><small>${day.day.slice(8)}</small></button>`;
  }).join('');
  $$('[data-chart-day]').forEach(button => button.onclick = () => { selectedHistoryDate = button.dataset.chartDay; renderHistory(); });
}

function renderFinance() {
  const finance = state.finance;
  const { entries, income, expenses } = financeSummary(finance.transactions, financeMonth);
  const card = finance.card;
  const invoice = invoiceForMonth(card, financeMonth);
  const invoiceTotal = invoiceTotalCents(card, financeMonth);
  const paid = card.paidInvoices[financeMonth];
  const monthPayments = Object.entries(card.paidInvoices).flatMap(([month, payment]) => invoicePaymentParts(payment).filter(part => !part.linkedTransactionId && part.date.startsWith(`${financeMonth}-`)).map(part => ({ month, ...part })));
  const paymentsTotal = monthPayments.reduce((sum, payment) => sum + payment.amountCents, 0);
  const accountBalance = accountBalanceCents(finance);
  const cardUsed = cardUsedCents(card);
  $('#finance-account-view').hidden = financeView !== 'account';
  $('#finance-card-view').hidden = financeView !== 'card';
  $('#finance-bills-view').hidden = financeView !== 'bills';
  $$('[data-finance-view]').forEach(button => { const selected = button.dataset.financeView === financeView; button.setAttribute('aria-pressed', String(selected)); button.classList.toggle('active', selected); });
  $('#finance-month-label').textContent = monthLabel(financeMonth);
  $('#finance-income').textContent = formatMoney(income);
  $('#finance-expenses').textContent = formatMoney(expenses + paymentsTotal);
  $('#finance-balance').textContent = accountBalance === null ? '—' : formatMoney(accountBalance);
  $('#finance-balance').classList.toggle('negative', accountBalance !== null && accountBalance < 0);
  $('#finance-balance-hint').textContent = accountBalance === null ? 'Ajuste o saldo uma vez para começar' : 'Estimativa após lançamentos feitos desde o último ajuste';
  $('#finance-current-month').hidden = financeMonth === MONTH_KEY;
  $('#finance-filter').value = financeFilter;
  const pendingBills = billsForMonth(finance, financeMonth).filter(bill => !bill.payment && !bill.skipped);
  const pendingInvoice = Math.max(0, invoiceTotal - (paid?.amountCents || 0));
  const pendingTotal = pendingBills.reduce((total, bill) => total + bill.amountCents, 0) + pendingInvoice;
  const dueSoon = pendingBills.filter(bill => bill.dueDate <= DATE_KEY).length + (pendingInvoice && invoiceDueDate(card, financeMonth) <= DATE_KEY ? 1 : 0);
  const insights = [];
  if (dueSoon) insights.push(`${dueSoon} vencimento(s) até hoje para conferir.`);
  if (income) insights.push(`Entrou ${formatMoney(income)}; saiu ${formatMoney(expenses + paymentsTotal)}${expenses + paymentsTotal > income ? ' — as saídas superam as entradas registradas' : ''}.`);
  else insights.push('Sem entradas registradas; ainda não dá para comparar o mês.');
  if (accountBalance === null) insights.push('Saldo bancário não informado; disponibilidade não pode ser estimada.');
  else if (pendingTotal > accountBalance) insights.push('O previsto a pagar supera o saldo estimado; confira os dados no banco.');
  if (paid && paid.date > invoiceDueDate(card, financeMonth)) insights.push('Fatura registrada após o vencimento: confira se houve juros ou multa no extrato.');
  if (paid && paid.amountCents > invoiceTotal) insights.push(`Pago ${formatMoney(paid.amountCents - invoiceTotal)} além do total da fatura; confira encargos ou lançamento duplicado.`);
  const paidBills = billsForMonth(finance, financeMonth).filter(bill => bill.payment);
  if (paidBills.some(bill => bill.payment.amountCents !== bill.amountCents)) insights.push('Há conta paga com valor diferente do previsto; confira multa, desconto ou correção.');
  if (paidBills.some(bill => bill.payment.date > bill.dueDate)) insights.push('Há conta registrada após o vencimento; confira eventuais encargos.');
  if (card.statements[financeMonth] && invoice.length) {
    const itemized = invoice.reduce((total, part) => total + part.amountCents, 0);
    if (itemized !== invoiceTotal) insights.push(`Compras detalhadas somam ${formatMoney(itemized)}, diferente do total informado da fatura; revise taxas ou lançamentos ausentes.`);
  }
  $('#finance-insight').innerHTML = `<div><span class="section-label">LEITURA DO MÊS</span><strong>${pendingTotal ? `${formatMoney(pendingTotal)} ainda previsto para pagar` : 'Sem pendências cadastradas neste mês'}</strong><p>${escapeHTML(insights.slice(0, 3).join(' '))}</p></div><button type="button" class="text-button" id="finance-insight-open-bills">Ver contas →</button>`;
  $('#finance-insight-open-bills').onclick = () => { financeView = 'bills'; renderFinance(); };
  const accountRows = [...entries, ...monthPayments.map(payment => ({ id: `payment-${payment.month}-${payment.date}`, month: payment.month, date: payment.date, title: `Fatura ${monthLabel(payment.month)}`, type: 'expense', category: 'bills', amountCents: payment.amountCents, payment: true }))];
  const filtered = accountRows.filter(item => financeFilter === 'all' || item.type === financeFilter).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  $('#finance-list').innerHTML = filtered.length ? filtered.map(item => `<div class="finance-row"><div class="finance-row-main"><strong>${escapeHTML(item.title)}</strong><small>${item.payment ? 'Pagamento do cartão' : `${escapeHTML(FINANCE_CATEGORIES[item.type][item.category])} · ${item.method === 'pix' ? 'Pix' : 'Conta'}`} · ${escapeHTML(formatHistoryDate(item.date, { day: '2-digit', month: 'short' }))}</small>${item.documentId ? documentLink(item.documentId) : ''}</div><strong class="finance-amount ${item.type}">${item.type === 'expense' ? '−' : '+'} ${formatMoney(item.amountCents)}</strong>${item.payment ? `<button type="button" class="text-button" data-document-invoice="${escapeHTML(item.month)}">Comprovante</button>` : `<button type="button" class="text-button" data-document-transaction="${escapeHTML(item.id)}">${item.documentId ? 'Trocar arquivo' : 'Anexar'}</button><button type="button" class="text-button" data-finance-edit="${escapeHTML(item.id)}" aria-label="Editar ${escapeHTML(item.title)}">Editar</button>`}</div>`).join('') : `<div class="finance-empty"><h3>${accountRows.length ? 'Nada neste filtro' : 'Comece pela sua conta'}</h3><p>${accountRows.length ? 'Escolha outro tipo para ver os lançamentos.' : 'Ajuste o saldo atual e registre as novas entradas ou saídas. Pix é uma movimentação da conta.'}</p>${accountRows.length ? '' : '<button type="button" class="secondary-button" id="finance-empty-add">+ Registrar lançamento</button>'}</div>`;
  const categories = Object.entries(FINANCE_CATEGORIES.expense).map(([key, label]) => ({ key, label, amount: entries.filter(item => item.type === 'expense' && item.category === key).reduce((sum, item) => sum + item.amountCents, 0) })).filter(item => item.amount).sort((a, b) => b.amount - a.amount);
  $('#finance-categories').innerHTML = categories.length ? categories.map(item => `<div class="finance-category"><div><span>${escapeHTML(item.label)}</span><strong>${formatMoney(item.amount)}</strong></div><div class="progress-track"><span style="width:${progress(item.amount, expenses)}%"></span></div></div>`).join('') : '<p class="finance-category-empty">Os gastos por categoria aparecem quando você registrar uma saída.</p>';
  const limit = state.finance.monthlyLimits[financeMonth] || 0;
  $('#finance-edit-limit').textContent = limit ? 'Editar' : 'Definir';
  $('#finance-limit-track').hidden = !limit;
  $('#finance-limit-copy').textContent = limit ? `${formatMoney(expenses)} de ${formatMoney(limit)} em gastos diretos.` : 'Defina um teto mensal para gastos diretos.';
  $('#finance-limit-progress').style.width = `${progress(expenses, limit)}%`;
  $('#finance-limit-progress').classList.toggle('over-limit', expenses > limit && limit > 0);
  $('#finance-limit-remaining').textContent = limit ? (expenses > limit ? `${formatMoney(expenses - limit)} acima do limite.` : `${formatMoney(limit - expenses)} disponíveis até o limite.`) : '';
  $('#card-invoice-total').textContent = formatMoney(invoiceTotal);
  $('#card-invoice-status').textContent = paid ? `${paid.amountCents >= invoiceTotal ? 'Paga' : 'Parcial'} em ${formatHistoryDate(paid.date, { day: 'numeric', month: 'long' })}` : `Vence ${formatHistoryDate(invoiceDueDate(card, financeMonth), { day: 'numeric', month: 'short' })}`;
  $('#card-used').textContent = card.limitCents || card.purchases.length ? formatMoney(cardUsed) : '—';
  $('#card-available').textContent = card.limitCents ? formatMoney(card.limitCents - cardUsed) : '—';
  $('#card-available').classList.toggle('negative', card.limitCents > 0 && cardUsed > card.limitCents);
  $('#card-limit-hint').textContent = card.limitCents ? `de ${formatMoney(card.limitCents)} de limite total` : 'Configure seu cartão para começar';
  $('#card-invoice-title').textContent = `Fatura de ${monthLabel(financeMonth)}`;
  $('#card-pay-invoice').hidden = !invoiceTotal || Boolean(paid && paid.amountCents >= invoiceTotal);
  $('#card-pay-invoice').textContent = paid ? 'Adicionar pagamento' : 'Registrar pagamento';
  $('#card-statement-detail').innerHTML = invoiceTotal ? `<p>${card.statements[financeMonth] ? 'Total informado pela fatura' : 'Total calculado pelas compras'} · ${formatMoney(invoiceTotal)} · vence ${escapeHTML(formatHistoryDate(invoiceDueDate(card, financeMonth)))}</p>${card.statements[financeMonth]?.note ? `<p>${escapeHTML(card.statements[financeMonth].note)}</p>` : ''}${card.statements[financeMonth]?.documentId ? documentLink(card.statements[financeMonth].documentId) : ''}${paid ? `<p>Total pago ${formatMoney(paid.amountCents)} em ${invoicePaymentParts(paid).length} pagamento(s). ${pendingInvoice ? `Restam ${formatMoney(pendingInvoice)} segundo o total informado.` : 'Sem restante informado.'}</p>${invoicePaymentParts(paid).map(part => `<p>${escapeHTML(formatHistoryDate(part.date))} · ${formatMoney(part.amountCents)}${part.linkedTransactionId ? ' · vinculado à conta' : ''}${part.documentId ? ` · ${documentLink(part.documentId)}` : ''}</p>`).join('')}<button type="button" class="text-button" data-document-invoice="${escapeHTML(financeMonth)}">Anexar comprovante</button><button type="button" class="text-button danger-action" id="card-undo-payment">Desfazer pagamentos</button>` : ''}` : '<p>Você pode informar o total da fatura sem cadastrar cada compra. O valor não é tratado como pago até você confirmar.</p>';
  const undo = $('#card-undo-payment'); if (undo) undo.onclick = undoCardPayment;
  const attach = $('[data-document-invoice]', $('#card-statement-detail')); if (attach) attach.onclick = () => openDocumentDialog({ invoiceMonth: financeMonth });
  $('#card-invoice-list').innerHTML = invoice.length ? invoice.map(part => `<div class="finance-row"><div class="finance-row-main"><strong>${escapeHTML(part.purchase.title)}</strong><small>${escapeHTML(FINANCE_CATEGORIES.expense[part.purchase.category])} · parcela ${part.number}/${part.purchase.installments}</small></div><strong class="finance-amount expense">${formatMoney(part.amountCents)}</strong></div>`).join('') : '<p class="finance-category-empty">Compras detalhadas são opcionais. Você pode registrar só o total da fatura.</p>';
  $('#card-name').textContent = card.name;
  $('#card-dates').textContent = card.limitCents ? `Datas padrão para novas compras: fecha dia ${card.closingDay} · vence dia ${card.dueDay}.` : 'Configurar limite é opcional. Para compras parceladas, informe fechamento e vencimento.';
  const nextMonth = shiftMonth(financeMonth, 1);
  const nextTotal = invoiceTotalCents(card, nextMonth);
  $('#card-next-invoice').textContent = `Próxima fatura (${monthLabel(nextMonth)}): ${formatMoney(nextTotal)}.`;
  $('#card-purchase-list').innerHTML = card.purchases.length ? [...card.purchases].sort((a, b) => b.date.localeCompare(a.date)).map(item => `<div class="finance-row"><div class="finance-row-main"><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(formatHistoryDate(item.date, { day: '2-digit', month: 'short' }))} · ${item.installments}x · 1ª fatura: ${escapeHTML(monthLabel(item.firstInvoiceMonth))}</small></div><strong class="finance-amount expense">${formatMoney(item.amountCents)}</strong><button type="button" class="text-button" data-card-edit="${escapeHTML(item.id)}" aria-label="Editar compra ${escapeHTML(item.title)}">Editar</button></div>`).join('') : '<p class="finance-category-empty">Ainda não há compras registradas.</p>';
  renderBills();
  renderHomeBillReminder();
  filterFinanceRows();
}
function renderBills() {
  const finance = state.finance;
  const bills = billsForMonth(finance, financeMonth).sort((a, b) => Number(Boolean(a.payment || a.skipped)) - Number(Boolean(b.payment || b.skipped)) || a.dueDate.localeCompare(b.dueDate));
  const invoice = invoiceForMonth(finance.card, financeMonth);
  const invoiceTotal = invoiceTotalCents(finance.card, financeMonth);
  const cardPaid = finance.card.paidInvoices[financeMonth];
  const pending = bills.filter(bill => !bill.payment && !bill.skipped);
  const invoicePending = Math.max(0, invoiceTotal - (cardPaid?.amountCents || 0));
  const pendingTotal = pending.reduce((sum, bill) => sum + bill.amountCents, 0) + invoicePending;
  const paidTotal = bills.reduce((sum, bill) => sum + (bill.payment?.amountCents || 0), 0) + (cardPaid?.amountCents || 0);
  const next = [...pending.map(bill => ({ dueDate: bill.dueDate, title: bill.title })), ...(invoicePending ? [{ dueDate: invoiceDueDate(finance.card, financeMonth), title: `Fatura ${finance.card.name}` }] : [])].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  $('#bills-pending-total').textContent = formatMoney(pendingTotal);
  const pendingCount = pending.length + (invoicePending ? 1 : 0);
  $('#bills-pending-count').textContent = pendingCount ? `${pendingCount} ${pendingCount === 1 ? 'conta pendente' : 'contas pendentes'}` : 'Nenhuma conta pendente';
  $('#bills-paid-total').textContent = formatMoney(paidTotal);
  $('#bills-next-due').textContent = next ? formatHistoryDate(next.dueDate, { day: 'numeric', month: 'short' }) : '—';
  $('#bills-next-hint').textContent = next ? next.title : 'Nada pendente neste mês';
  const rows = bills.map(bill => {
    const status = bill.payment ? `Paga em ${formatHistoryDate(bill.payment.date, { day: 'numeric', month: 'short' })}` : bill.skipped ? 'Ignorada neste mês' : bill.dueDate < DATE_KEY ? 'Atrasada' : bill.dueDate === DATE_KEY ? 'Vence hoje' : `Vence ${formatHistoryDate(bill.dueDate, { day: 'numeric', month: 'short' })}`;
    const actions = bill.payment ? `<button type="button" class="text-button" data-bill-undo="${escapeHTML(bill.id)}">Desfazer</button>` : bill.skipped ? `<button type="button" class="text-button" data-bill-unskip="${escapeHTML(bill.id)}">Reativar</button>` : `<button type="button" class="secondary-button" data-bill-pay="${escapeHTML(bill.id)}">Marcar paga</button><button type="button" class="text-button" data-bill-skip="${escapeHTML(bill.id)}">Ignorar mês</button>`;
    return `<div class="bill-row"><div class="bill-row-main"><strong>${escapeHTML(bill.title)}</strong><small class="${!bill.payment && !bill.skipped && bill.dueDate < DATE_KEY ? 'bill-overdue' : ''}">${escapeHTML(status)} · ${bill.recurring ? 'mensal' : 'única'}</small>${bill.documentId ? documentLink(bill.documentId) : ''}${bill.payment?.documentId ? documentLink(bill.payment.documentId) : ''}</div><strong class="finance-amount">${formatMoney(bill.payment?.amountCents || bill.amountCents)}</strong><div class="bill-row-actions">${actions}${bill.payment ? `<button type="button" class="text-button" data-document-transaction="${escapeHTML(bill.payment.id)}">${bill.payment.documentId ? 'Trocar arquivo' : 'Anexar comprovante'}</button>` : ''}<button type="button" class="text-button" data-bill-edit="${escapeHTML(bill.id)}">Editar</button></div></div>`;
  });
  if (invoiceTotal) {
    const dueDate = invoiceDueDate(finance.card, financeMonth);
    rows.push(`<div class="bill-row"><div class="bill-row-main"><strong>Fatura ${escapeHTML(finance.card.name)}</strong><small>${cardPaid ? `${cardPaid.amountCents >= invoiceTotal ? 'Paga' : 'Parcial'} em ${escapeHTML(formatHistoryDate(cardPaid.date, { day: 'numeric', month: 'short' }))}` : dueDate < DATE_KEY ? 'Atrasada' : `Vence ${escapeHTML(formatHistoryDate(dueDate, { day: 'numeric', month: 'short' }))}`} · ${finance.card.statements[financeMonth] ? 'total informado' : 'pelas compras'}</small>${cardPaid?.documentId ? documentLink(cardPaid.documentId) : ''}</div><strong class="finance-amount">${formatMoney(cardPaid ? invoicePending : invoiceTotal)}</strong><div class="bill-row-actions"><button type="button" class="secondary-button" data-bill-card="1">Ver fatura</button></div></div>`);
  }
  $('#bill-list').innerHTML = rows.length ? rows.join('') : '<div class="finance-empty"><h3>Nada a pagar por aqui</h3><p>Cadastre uma conta mensal com valor previsto e vencimento. Ela só vira gasto quando você confirmar o pagamento.</p><button type="button" class="secondary-button" id="bill-empty-add">+ Cadastrar conta</button></div>';
  $$('#bill-list .bill-row').forEach((row, index) => { row.dataset.billState = index < bills.length ? bills[index].payment ? 'paid' : bills[index].skipped ? 'skipped' : 'pending' : invoicePending ? 'pending' : 'paid'; });
}
function renderHomeBillReminder() {
  const bills = [MONTH_KEY, shiftMonth(MONTH_KEY, 1)].flatMap(month => {
    const rows = billsForMonth(state.finance, month).filter(bill => !bill.payment && !bill.skipped).map(bill => ({ ...bill, month }));
    const invoiceTotal = invoiceTotalCents(state.finance.card, month);
    const remaining = Math.max(0, invoiceTotal - (state.finance.card.paidInvoices[month]?.amountCents || 0));
    if (remaining) rows.push({ title: `Fatura ${state.finance.card.name}`, dueDate: invoiceDueDate(state.finance.card, month), amountCents: remaining, month });
    return rows;
  });
  const horizon = new Date(`${DATE_KEY}T12:00:00`); horizon.setDate(horizon.getDate() + 7);
  const soon = bills.filter(bill => bill.dueDate <= horizon.toLocaleDateString('en-CA')).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  $('#home-bill-reminder').hidden = !soon.length;
  if (soon.length) { homeBillMonth = soon[0].month; $('#home-bill-message').textContent = `${soon.length} ${soon.length === 1 ? 'conta' : 'contas'} em atraso ou a vencer nos próximos 7 dias · ${formatMoney(soon.reduce((sum, bill) => sum + bill.amountCents, 0))}`; }
  $('#home-bill-list').innerHTML = soon.slice(0, 3).map(bill => `<div class="home-bill-item"><span>${bill.dueDate < DATE_KEY ? 'Em atraso' : 'Vence ' + formatTaskDate(bill.dueDate)}</span><strong>${escapeHTML(bill.title)}</strong><b>${formatMoney(bill.amountCents)}</b></div>`).join('');
}
function renderCare() {
  const active = state.care.goals.filter(goal => !goal.archived);
  const archived = state.care.goals.filter(goal => goal.archived);
  if (!active.some(goal => goal.id === selectedCareGoalId)) selectedCareGoalId = active[0]?.id || '';
  $('#care-empty').hidden = active.length > 0;
  $('#care-content').hidden = !active.length;
  $('#care-archived').hidden = !archived.length;
  $('#care-archived').innerHTML = archived.length ? `<span class="section-label">ARQUIVADOS</span>${archived.map(goal => `<button type="button" class="secondary-button" data-care-restore="${escapeHTML(goal.id)}">Reativar ${escapeHTML(goal.title)}</button>`).join('')}` : '';
  if (!active.length) return;
  $('#care-goals').innerHTML = active.map(goal => `<button type="button" data-care-goal="${escapeHTML(goal.id)}" aria-pressed="${goal.id === selectedCareGoalId}">${escapeHTML(goal.title)}</button>`).join('');
  const goal = active.find(item => item.id === selectedCareGoalId);
  $('#care-title').textContent = goal.title;
  $('#care-reason').textContent = goal.reason || 'Sua motivação pode ser escrita no seu plano.';
  $('#care-plan').textContent = goal.alternative || 'Escolha uma ação pequena que você possa fazer quando a vontade aparecer.';
  $('#care-alternative').textContent = goal.alternative ? `Sua alternativa: ${goal.alternative}` : 'Respire, beba água ou mude de ambiente. Você também pode estudar ou escrever.';
  $('#care-pause-panel').hidden = !carePauseDeadline;
  updateCarePauseTimer();
  const events = state.care.events.filter(item => item.goalId === goal.id).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const week = new Set(recentDateKeys(7));
  $('#care-urges').textContent = events.filter(item => item.type === 'urge' && week.has(item.date)).length;
  $('#care-episodes').textContent = events.filter(item => item.type === 'episode' && week.has(item.date)).length;
  const lastEpisode = events.find(item => item.type === 'episode');
  $('#care-last-episode').textContent = lastEpisode ? `Última ocorrência: ${formatHistoryDate(lastEpisode.date)}. Você pode retomar agora.` : 'Nenhuma ocorrência registrada. Observe seus padrões no seu ritmo.';
  renderCarePatterns(events.filter(item => week.has(item.date)));
  $('#care-event-list').innerHTML = events.length ? events.map(item => `<div class="care-event"><div><strong>${item.type === 'urge' ? 'Impulso atravessado' : 'Ocorrência'}</strong><small>${escapeHTML(formatHistoryDate(item.date))}${item.trigger ? ` · ${escapeHTML(item.trigger)}` : ''}</small>${item.note ? `<p>${escapeHTML(item.note)}</p>` : ''}</div><button type="button" class="text-button" data-care-event="${escapeHTML(item.id)}" aria-label="Editar registro de ${escapeHTML(formatHistoryDate(item.date))}">Editar</button></div>`).join('') : '<p class="finance-category-empty">Se quiser, registre um impulso ou uma ocorrência para descobrir padrões.</p>';
}
function updateCarePauseTimer() {
  if (!carePauseDeadline) return;
  const seconds = Math.max(0, Math.ceil((carePauseDeadline - Date.now()) / 1000));
  $('#care-pause-timer').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  if (!seconds) { clearInterval(carePauseInterval); carePauseInterval = null; }
}

function renderAll() {
  applyTheme(); renderDate(); renderProfile(); renderCycles(); renderHabits(); renderJournalAndCheckin(); renderPriorities(); renderUpdates(); renderPlanner(); renderKanban(); renderFinance(); renderCare(); renderLearning(); renderVision(); renderNotes(); renderQuote(); renderPreferences(); renderHistoryPreview(); renderHistory(); updateSummary(); renderHomeScene(); renderGuide(); bindFocus(); updateTimerDisplay();
}

function setRoute(route) {
  if (route === 'kanban' || route === 'planejamento') {
    state.settings.taskView = route === 'kanban' ? 'board' : 'list';
    route = 'tarefas'; renderTaskView();
  }
  const view = $(`#${route}`);
  if (!view || !view.classList.contains('view')) return;
  if (route === 'hoje' && state.experience.configured && !state.experience.visitedToday) {
    state.experience.visitedToday = true;
    save(); renderGuide();
  }
  $$('.view').forEach(item => item.classList.toggle('active', item === view));
  $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.route === route));
  $$('.nav-item').forEach(item => {
    if (item.dataset.route === route) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
  });
  if (['notas', 'noticias', 'biblioteca', 'historico', 'visao'].includes(route)) $('#nav-more').open = true;
  renderProfile();
  setMenuOpen(false);
  if (window.location.hash !== `#${route}`) window.location.hash = route;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (!newsRequest && (route === 'noticias' || route === 'inicio' && state.settings.showNews !== false)) loadNews({ force: false });
}

function renderAvatarPicker() {
  const selected = $('#profile-avatar-input').value;
  const legacy = LEGACY_AVATARS.find(item => item.id === selected);
  const choices = legacy ? [...AVATARS, legacy] : AVATARS;
  $('#avatar-picker').innerHTML = choices.map(avatar => `<button type="button" class="avatar-choice" data-avatar="${avatar.id}" aria-pressed="${avatar.id === selected}" aria-label="Escolher ${escapeHTML(avatar.label)}"><img src="${avatarPath(avatar.id)}" alt="" width="88" height="88" /><span>${escapeHTML(avatar.label)}</span></button>`).join('');
  $$('[data-avatar]').forEach(button => button.onclick = () => { $('#profile-avatar-input').value = button.dataset.avatar; renderAvatarPicker(); $$('#avatar-picker button').find(item => item.dataset.avatar === button.dataset.avatar)?.focus(); });
  const upload = $('#choose-profile-photo');
  upload.setAttribute('aria-pressed', String(selected === 'custom'));
  const preview = $('#profile-photo-preview');
  preview.hidden = !profilePhotoDraft;
  if (profilePhotoDraft) preview.src = profilePhotoDraft;
  $('#profile-photo-label').textContent = profilePhotoDraft ? 'Minha foto' : 'Enviar foto';
}
async function readProfilePhoto(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) throw new Error('Escolha uma imagem PNG, JPG ou WebP de até 8 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível preparar esta imagem.');
    const side = Math.min(bitmap.width, bitmap.height);
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
    const data = canvas.toDataURL('image/webp', .78);
    if (!safeAvatarData(data)) throw new Error('Esta imagem ficou grande demais. Escolha outra foto.');
    return data;
  } finally { bitmap.close(); }
}
function renderBannerPicker() {
  const selected = $('#cycle-banner-input').value;
  $('#banner-picker').innerHTML = BANNERS.map(banner => `<button type="button" class="banner-choice" data-banner="${banner.id}" aria-pressed="${banner.id === selected}"><img src="${bannerPath(banner.id)}" alt="" loading="lazy" width="240" height="80" /><span>${banner.label}</span></button>`).join('') + `<button type="button" class="banner-choice no-banner" data-banner="" aria-pressed="${!selected}">Sem cenário / imagem própria</button>`;
  $$('[data-banner]').forEach(button => button.onclick = () => {
    $('#cycle-banner-input').value = button.dataset.banner;
    if (button.dataset.banner) { $('#cycle-image-input').value = ''; $('#cycle-image-file').value = ''; }
    renderBannerPicker();
    $$('#banner-picker button').find(item => item.dataset.banner === button.dataset.banner)?.focus();
  });
}
function openDialog(id) { $(`#${id}`).showModal(); }

function updateFinanceCategories(selected = '') {
  const type = $('#finance-type-input').value === 'income' ? 'income' : 'expense';
  $('#finance-category-input').innerHTML = Object.entries(FINANCE_CATEGORIES[type]).map(([key, label]) => `<option value="${key}">${label}</option>`).join('');
  $('#finance-category-input').value = Object.hasOwn(FINANCE_CATEGORIES[type], selected) ? selected : (type === 'income' ? 'salary' : 'food');
}
function openFinanceEditor(id = '', type = 'expense') {
  const item = state.finance.transactions.find(entry => entry.id === id);
  pendingDocumentId = '';
  $('#finance-form').reset();
  $('#finance-id-input').value = item?.id || '';
  $('#finance-dialog-title').textContent = item ? 'Editar lançamento' : 'Novo lançamento';
  $('#finance-type-input').value = item?.type || type;
  $('#finance-date-input').value = item?.date || (financeMonth === MONTH_KEY ? DATE_KEY : `${financeMonth}-01`);
  $('#finance-title-input').value = item?.title || '';
  $('#finance-amount-input').value = item ? (item.amountCents / 100).toFixed(2).replace('.', ',') : '';
  $('#finance-method-input').value = item?.method || 'account';
  updateFinanceCategories(item?.category);
  $('#finance-delete').hidden = !item;
  openDialog('finance-dialog');
  $('#finance-title-input').focus();
}
function openCardStatementEditor() {
  const statement = state.finance.card.statements[financeMonth];
  $('#card-statement-form').reset();
  $('#card-statement-month').textContent = monthLabel(financeMonth);
  $('#card-statement-amount').value = statement ? (statement.amountCents / 100).toFixed(2).replace('.', ',') : '';
  $('#card-statement-due').value = statement?.dueDate || billDueDate(financeMonth, state.finance.card.dueDay);
  $('#card-statement-note').value = statement?.note || '';
  $('#card-statement-delete').hidden = !statement;
  pendingDocumentId = statement?.documentId || '';
  openDialog('card-statement-dialog'); $('#card-statement-amount').focus();
}
function undoCardPayment() {
  const payment = state.finance.card.paidInvoices[financeMonth];
  if (!payment || !confirm(`Desfazer todos os pagamentos da fatura de ${monthLabel(financeMonth)}? As saídas vinculadas continuarão na conta; as demais deixarão de ser contadas.`)) return;
  const previous = clone(state.finance);
  delete state.finance.card.paidInvoices[financeMonth];
  if (!save()) { state.finance = previous; return; }
  renderFinance(); showToast('Pagamento desfeito.');
}
function openDocumentDialog(target = null) {
  documentTarget = target;
  uploadedDocument = null;
  $('#finance-document-file').value = '';
  $('#finance-document-use').hidden = true;
  $('#finance-document-destination-label').hidden = Boolean(target);
  $('#finance-document-destination').value = 'invoice';
  $('#finance-document-result').innerHTML = target ? '<p>Escolha o comprovante para anexar ao registro. Um arquivo de fatura não confirma pagamento.</p>' : '<p>PDF com texto ou foto legível. PDF digitalizado sem texto ainda precisa de preenchimento manual.</p>';
  openDialog('finance-document-dialog');
}
function documentAnalysisMarkup(file) {
  const analysis = file.analysis || {};
  const evidence = (analysis.evidence || []).slice(0, 6);
  const charges = (analysis.charges || []).filter(item => item.amountCents);
  return `<div class="document-summary"><strong>${escapeHTML(file.name)}</strong><small>${analysis.kind === 'receipt' ? 'Possível comprovante' : analysis.kind === 'invoice' ? 'Possível fatura ou boleto' : 'Tipo não identificado'} · ${file.method === 'ocr-image' ? 'foto lida por OCR' : file.method === 'pdf-text' ? 'texto do PDF' : 'leitura indisponível'}</small><p>${analysis.amountCents ? `Valor encontrado: <b>${formatMoney(analysis.amountCents)}</b>. ` : 'Valor não identificado. '}${analysis.dueDate ? `Vencimento: <b>${escapeHTML(formatHistoryDate(analysis.dueDate))}</b>. ` : ''}${charges.length ? `Possíveis encargos mencionados (${charges.length}): ${charges.slice(0, 2).map(item => formatMoney(item.amountCents)).join(', ')}. Confira cada trecho; valores não são somados automaticamente. ` : ''}</p><p>${analysis.kind !== 'receipt' ? 'Este documento não comprova quitação.' : 'Confira no banco se o pagamento realmente foi concluído.'}</p></div>${evidence.length ? `<details><summary>Trechos encontrados</summary>${evidence.map(item => `<p>${escapeHTML(item.line)}</p>`).join('')}</details>` : ''}<p class="modal-hint">A leitura pode confundir total, mínimo, parcela e encargos. Não lançamos nada automaticamente.</p>`;
}
function bindFinance() {
  $('#finance-add-income').onclick = () => openFinanceEditor('', 'income');
  $('#finance-add-expense').onclick = () => openFinanceEditor('', 'expense');
  $('#finance-add-bill').onclick = () => openBillEditor();
  $('#finance-add-invoice').onclick = () => openCardStatementEditor();
  $('#finance-read-document').onclick = () => openDocumentDialog();
  $$('[data-finance-view]').forEach(button => button.onclick = () => { financeView = button.dataset.financeView; renderFinance(); });
  $('#finance-prev-month').onclick = () => { financeMonth = shiftMonth(financeMonth, -1); renderFinance(); };
  $('#finance-next-month').onclick = () => { financeMonth = shiftMonth(financeMonth, 1); renderFinance(); };
  $('#finance-current-month').onclick = () => { financeMonth = MONTH_KEY; renderFinance(); };
  $('#finance-filter').onchange = event => { financeFilter = event.target.value; renderFinance(); };
  $('#finance-type-input').onchange = () => updateFinanceCategories();
  $('#finance-list').onclick = event => {
    const documentButton = event.target.closest('[data-document-transaction],[data-document-invoice]');
    if (documentButton) { openDocumentDialog(documentButton.dataset.documentTransaction ? { transactionId: documentButton.dataset.documentTransaction } : { invoiceMonth: documentButton.dataset.documentInvoice }); return; }
    const edit = event.target.closest('[data-finance-edit]');
    if (edit) openFinanceEditor(edit.dataset.financeEdit);
    if (event.target.closest('#finance-empty-add')) openFinanceEditor();
  };
  $('#finance-form').onsubmit = event => {
    event.preventDefault();
    const cents = parseMoneyToCents($('#finance-amount-input').value);
    const date = $('#finance-date-input').value;
    if (!cents) { showToast('Informe um valor positivo, como 125,50.'); $('#finance-amount-input').focus(); return; }
    if (!validFinanceDate(date)) { showToast('Escolha uma data válida.'); $('#finance-date-input').focus(); return; }
    const id = $('#finance-id-input').value;
    const existing = state.finance.transactions.find(item => item.id === id);
    const item = normalizeFinanceTransaction({ id: existing?.id || makeId(), date, type: $('#finance-type-input').value, title: $('#finance-title-input').value, category: $('#finance-category-input').value, amountCents: cents, createdAt: existing?.createdAt || new Date().toISOString(), method: $('#finance-method-input').value, billId: existing?.billId, billMonth: existing?.billMonth, billCreated: existing?.billCreated, documentId: existing?.documentId || pendingDocumentId });
    const previous = clone(state.finance);
    if (existing) Object.assign(existing, item); else state.finance.transactions.push(item);
    if (!save()) { state.finance = previous; return; }
    financeMonth = date.slice(0, 7);
    pendingDocumentId = ''; $('#finance-dialog').close(); renderFinance(); showToast(existing ? 'Lançamento atualizado.' : 'Lançamento salvo.');
  };
  $('#finance-delete').onclick = () => {
    const id = $('#finance-id-input').value;
    const item = state.finance.transactions.find(entry => entry.id === id);
    if (!item || !confirm(`Excluir “${item.title}” de ${formatMoney(item.amountCents)}?`)) return;
    const previous = clone(state.finance);
    state.finance.transactions = state.finance.transactions.filter(entry => entry.id !== id);
    if (!save()) { state.finance = previous; return; }
    $('#finance-dialog').close(); renderFinance(); showToast('Lançamento excluído.');
  };
  $('#finance-edit-limit').onclick = () => {
    $('#finance-limit-month').textContent = `Referência para ${monthLabel(financeMonth)}.`;
    const cents = state.finance.monthlyLimits[financeMonth] || 0;
    $('#finance-limit-input').value = cents ? (cents / 100).toFixed(2).replace('.', ',') : '';
    openDialog('finance-limit-dialog'); $('#finance-limit-input').focus();
  };
  $('#finance-limit-form').onsubmit = event => {
    event.preventDefault();
    const value = $('#finance-limit-input').value.trim();
    const cents = value ? parseMoneyToCents(value) : null;
    if (value && !cents) { showToast('Informe um limite positivo ou deixe em branco para remover.'); $('#finance-limit-input').focus(); return; }
    const previous = clone(state.finance);
    if (cents) state.finance.monthlyLimits[financeMonth] = cents; else delete state.finance.monthlyLimits[financeMonth];
    if (!save()) { state.finance = previous; return; }
    $('#finance-limit-dialog').close(); renderFinance(); showToast(cents ? 'Limite atualizado.' : 'Limite removido.');
  };
  $('#finance-set-balance').onclick = () => {
    const cents = accountBalanceCents(state.finance);
    $('#finance-balance-input').value = cents === null ? '' : (cents / 100).toFixed(2).replace('.', ',');
    openDialog('finance-balance-dialog'); $('#finance-balance-input').focus();
  };
  $('#finance-balance-form').onsubmit = event => {
    event.preventDefault();
    const cents = parseSignedMoneyToCents($('#finance-balance-input').value);
    if (cents === null) { showToast('Informe um saldo válido, como 250,00 ou -50,00.'); return; }
    const previous = clone(state.finance);
    state.finance.account = { balanceCents: cents, anchoredAt: new Date().toISOString(), anchoredDay: DATE_KEY };
    if (!save()) { state.finance = previous; return; }
    $('#finance-balance-dialog').close(); renderFinance(); showToast('Saldo ajustado. Novos lançamentos atualizarão a estimativa.');
  };
  $('#card-configure').onclick = () => {
    const card = state.finance.card;
    $('#card-name-input').value = card.name;
    $('#card-limit-input').value = card.limitCents ? (card.limitCents / 100).toFixed(2).replace('.', ',') : '';
    $('#card-closing-input').value = card.closingDay;
    $('#card-due-input').value = card.dueDay;
    openDialog('card-config-dialog'); $('#card-name-input').focus();
  };
  $('#card-config-form').onsubmit = event => {
    event.preventDefault();
    const limitCents = parseMoneyToCents($('#card-limit-input').value);
    const closingDay = Number($('#card-closing-input').value), dueDay = Number($('#card-due-input').value);
    if (!limitCents || !Number.isInteger(closingDay) || !Number.isInteger(dueDay) || closingDay < 1 || dueDay < 1 || closingDay > 28 || dueDay > 28 || closingDay === dueDay) { showToast('Informe limite positivo e dias de fechamento/vencimento diferentes, entre 1 e 28.'); return; }
    const previous = clone(state.finance);
    Object.assign(state.finance.card, { name: $('#card-name-input').value.trim().slice(0, 36) || 'Meu cartão', limitCents, closingDay, dueDay });
    if (!save()) { state.finance = previous; return; }
    $('#card-config-dialog').close(); renderFinance(); showToast('Cartão configurado.');
  };
  $('#card-purchase-list').onclick = event => { const button = event.target.closest('[data-card-edit]'); if (button) openCardPurchaseEditor(button.dataset.cardEdit); };
  ['#card-purchase-date', '#card-purchase-amount', '#card-purchase-installments'].forEach(selector => $(selector).oninput = renderCardPurchasePreview);
  $('#card-purchase-form').onsubmit = event => {
    event.preventDefault();
    const amountCents = parseMoneyToCents($('#card-purchase-amount').value);
    const installments = Number($('#card-purchase-installments').value);
    const date = $('#card-purchase-date').value;
    if (!amountCents || !validFinanceDate(date) || !Number.isInteger(installments) || installments < 1 || installments > 24 || amountCents < installments) { showToast('Confira data, valor total e parcelas (1 a 24). Cada parcela precisa ter ao menos um centavo.'); return; }
    const card = state.finance.card;
    const id = $('#card-purchase-id').value;
    const existing = card.purchases.find(item => item.id === id);
    if (existing && cardPurchaseLocked(card, existing)) { showToast('Desfaça o pagamento da fatura antes de editar esta compra.'); return; }
    const firstMonth = existing && existing.date === date ? existing.firstInvoiceMonth : firstInvoiceMonth(date, card.closingDay, card.dueDay);
    const purchase = normalizeCardPurchase({ id: existing?.id || makeId(), title: $('#card-purchase-name').value, date, category: $('#card-purchase-category').value, amountCents, installments, firstInvoiceMonth: firstMonth });
    if (cardPurchaseLocked(card, purchase)) { showToast('Esta compra entraria em uma fatura já paga. Desfaça o pagamento primeiro.'); return; }
    const previous = clone(state.finance);
    if (existing) Object.assign(existing, purchase); else card.purchases.push(purchase);
    if (!save()) { state.finance = previous; return; }
    financeMonth = firstMonth;
    $('#card-purchase-dialog').close(); renderFinance(); showToast(existing ? 'Compra atualizada.' : 'Compra adicionada ao cartão.');
  };
  $('#card-purchase-delete').onclick = () => {
    const card = state.finance.card;
    const item = card.purchases.find(entry => entry.id === $('#card-purchase-id').value);
    if (!item) return;
    if (cardPurchaseLocked(card, item)) { showToast('Desfaça o pagamento da fatura antes de excluir esta compra.'); return; }
    if (!confirm(`Excluir a compra “${item.title}” e todas as suas parcelas?`)) return;
    const previous = clone(state.finance);
    card.purchases = card.purchases.filter(entry => entry.id !== item.id);
    if (!save()) { state.finance = previous; return; }
    $('#card-purchase-dialog').close(); renderFinance(); showToast('Compra excluída.');
  };
  $('#card-add-purchase').onclick = () => openCardPurchaseEditor();
  $('#card-edit-statement').onclick = () => openCardStatementEditor();
  $('#card-statement-form').onsubmit = event => {
    event.preventDefault();
    const amountCents = parseMoneyToCents($('#card-statement-amount').value), dueDate = $('#card-statement-due').value;
    if (!amountCents || !validFinanceDate(dueDate) || !dueDate.startsWith(financeMonth)) { showToast('Informe total e vencimento válidos para o mês da fatura.'); return; }
    const previous = clone(state.finance);
    state.finance.card.statements[financeMonth] = { amountCents, dueDate, note: $('#card-statement-note').value.trim().slice(0, 200), documentId: pendingDocumentId };
    if (!save()) { state.finance = previous; return; }
    pendingDocumentId = ''; $('#card-statement-dialog').close(); renderFinance(); showToast('Fatura registrada como prevista, não como paga.');
  };
  $('#card-statement-delete').onclick = () => {
    if (!confirm('Remover o total informado? Compras detalhadas e pagamento permanecem.')) return;
    const previous = clone(state.finance);
    delete state.finance.card.statements[financeMonth];
    if (!save()) { state.finance = previous; return; }
    $('#card-statement-dialog').close(); renderFinance();
  };
  $('#card-pay-invoice').onclick = () => {
    const card = state.finance.card;
    const amountCents = invoiceTotalCents(card, financeMonth);
    if (!amountCents) return;
    const payment = card.paidInvoices[financeMonth];
    $('#card-payment-copy').textContent = `${monthLabel(financeMonth)} · total da fatura ${formatMoney(amountCents)}. Informe o valor efetivamente pago.`;
    $('#card-payment-amount').value = ((amountCents - (payment?.amountCents || 0)) / 100).toFixed(2).replace('.', ',');
    $('#card-payment-date').value = DATE_KEY;
    const usedTransactions = new Set(Object.values(card.paidInvoices).flatMap(invoicePaymentParts).map(part => part.linkedTransactionId).filter(Boolean));
    const candidates = state.finance.transactions.filter(item => item.type === 'expense' && !item.billId && item.date <= DATE_KEY && !usedTransactions.has(item.id));
    $('#card-payment-existing').innerHTML = '<option value="">Não, lançar agora</option>' + candidates.map(item => `<option value="${escapeHTML(item.id)}">${escapeHTML(item.title)} · ${formatMoney(item.amountCents)} · ${escapeHTML(formatHistoryDate(item.date))}</option>`).join('');
    $('#card-payment-existing').value = '';
    openDialog('card-payment-dialog');
  };
  $('#card-payment-form').onsubmit = event => {
    event.preventDefault();
    const linkedTransactionId = $('#card-payment-existing').value;
    const linked = state.finance.transactions.find(item => item.id === linkedTransactionId);
    const amountCents = linked ? linked.amountCents : parseMoneyToCents($('#card-payment-amount').value);
    const date = linked ? linked.date : $('#card-payment-date').value;
    if (!amountCents || !validFinanceDate(date) || date > DATE_KEY) { showToast('Confira valor pago e data até hoje.'); return; }
    if (linked && parseMoneyToCents($('#card-payment-amount').value) !== linked.amountCents && !confirm(`A saída existente é de ${formatMoney(linked.amountCents)}. Usar esse valor real para a fatura?`)) return;
    const previous = clone(state.finance);
    const parts = invoicePaymentParts(previous.card.paidInvoices[financeMonth]).map(part => ({ ...part }));
    parts.push({ date, amountCents, paidAt: new Date().toISOString(), linkedTransactionId, documentId: '' });
    state.finance.card.paidInvoices[financeMonth] = { payments: parts, date, amountCents: parts.reduce((sum, part) => sum + part.amountCents, 0), paidAt: parts.at(-1).paidAt, linkedTransactionId, documentId: previous.card.paidInvoices[financeMonth]?.documentId || '' };
    if (!save()) { state.finance = previous; return; }
    $('#card-payment-dialog').close(); renderFinance(); showToast(linked ? 'Pagamento vinculado sem duplicar a saída.' : 'Pagamento registrado. Anexe o comprovante quando tiver.');
  };
  $('#finance-document-file').onchange = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!sharedEndpoint) { showToast('Abra o MindFlow com o servidor local para guardar documentos.'); return; }
    if (file.size > 12 * 1024 * 1024) { showToast('O limite é 12 MB por arquivo.'); return; }
    $('#finance-document-result').textContent = 'Guardando e lendo o arquivo neste PC…';
    $('#finance-document-use').hidden = true;
    try {
      const response = await fetch(sharedEndpoint.replace('/api/state', '/api/documents'), { method: 'POST', headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Document-Name': encodeURIComponent(file.name) }, body: file, signal: AbortSignal.timeout(90000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Falha ao guardar documento.');
      uploadedDocument = result;
      if (!documentTarget && result.analysis.kind === 'receipt') $('#finance-document-destination').value = 'expense';
      const previous = clone(state.finance);
      state.finance.documents.push({ id: result.id, name: result.name, type: result.type, size: result.size, kind: result.analysis.kind, createdAt: new Date().toISOString() });
      if (documentTarget?.transactionId) {
        const transaction = state.finance.transactions.find(item => item.id === documentTarget.transactionId);
        if (transaction) transaction.documentId = result.id;
      } else if (documentTarget?.invoiceMonth) {
        const payment = state.finance.card.paidInvoices[documentTarget.invoiceMonth];
        const statement = state.finance.card.statements[documentTarget.invoiceMonth];
        if (payment) { payment.documentId = result.id; invoicePaymentParts(payment).at(-1).documentId = result.id; }
        else if (statement) statement.documentId = result.id;
      }
      if (!save()) { state.finance = previous; throw new Error('Não foi possível salvar o vínculo no estado. O arquivo permanece na pasta de dados.'); }
      $('#finance-document-result').innerHTML = documentAnalysisMarkup(result);
      $('#finance-document-use').hidden = Boolean(documentTarget);
      renderFinance();
    } catch (error) { $('#finance-document-result').textContent = `Não foi possível concluir: ${error.message}`; }
  };
  $('#finance-document-use').onclick = () => {
    if (!uploadedDocument) return;
    const { analysis } = uploadedDocument;
    const destination = $('#finance-document-destination').value;
    $('#finance-document-dialog').close();
    if (destination === 'invoice') {
      openCardStatementEditor(); pendingDocumentId = uploadedDocument.id;
      if (analysis.amountCents) $('#card-statement-amount').value = (analysis.amountCents / 100).toFixed(2).replace('.', ',');
      if (analysis.dueDate) { financeMonth = analysis.dueDate.slice(0, 7); $('#card-statement-due').value = analysis.dueDate; $('#card-statement-month').textContent = monthLabel(financeMonth); }
    } else if (destination === 'bill') {
      if (analysis.dueDate) financeMonth = analysis.dueDate.slice(0, 7);
      openBillEditor(); pendingDocumentId = uploadedDocument.id;
      $('#bill-title-input').value = uploadedDocument.name.replace(/\.[^.]+$/, '').slice(0, 80);
      if (analysis.amountCents) $('#bill-amount-input').value = (analysis.amountCents / 100).toFixed(2).replace('.', ',');
      if (analysis.dueDate) $('#bill-due-input').value = Number(analysis.dueDate.slice(8));
      $('#bill-repeat-input').value = 'once';
    } else {
      openFinanceEditor('', destination); pendingDocumentId = uploadedDocument.id;
      $('#finance-title-input').value = uploadedDocument.name.replace(/\.[^.]+$/, '').slice(0, 80);
      if (analysis.amountCents) $('#finance-amount-input').value = (analysis.amountCents / 100).toFixed(2).replace('.', ',');
    }
  };
  bindBills();
}
function openBillEditor(id = '') {
  const bill = state.finance.bills.find(item => item.id === id);
  const hasPayments = bill && state.finance.transactions.some(item => item.billId === bill.id);
  $('#bill-form').reset();
  pendingDocumentId = bill?.documentId || '';
  $('#bill-id-input').value = bill?.id || '';
  $('#bill-dialog-title').textContent = bill ? 'Editar conta' : 'Nova conta';
  $('#bill-title-input').value = bill?.title || '';
  $('#bill-amount-input').value = bill ? (bill.amountCents / 100).toFixed(2).replace('.', ',') : '';
  $('#bill-due-input').value = bill?.dueDay || 10;
  $('#bill-category-input').value = bill?.category || 'bills';
  $('#bill-repeat-input').value = bill?.recurring === false ? 'once' : 'monthly';
  $('#bill-repeat-input').disabled = Boolean(hasPayments);
  $('#bill-archive').hidden = !bill || (bill.recurring === false && hasPayments);
  $('#bill-archive').textContent = bill?.endMonth ? 'Reativar repetição' : hasPayments ? 'Encerrar após este mês' : 'Excluir conta';
  $('#bill-archive').classList.toggle('danger-action', !bill?.endMonth);
  openDialog('bill-dialog'); $('#bill-title-input').focus();
}
function openBillPayment(id) {
  const bill = billsForMonth(state.finance, financeMonth).find(item => item.id === id);
  if (!bill || bill.payment || bill.skipped) return;
  selectedBillId = id;
  $('#bill-payment-form').reset();
  $('#bill-payment-title').textContent = `Pagar ${bill.title}`;
  $('#bill-payment-copy').textContent = `${monthLabel(financeMonth)} · previsto ${formatMoney(bill.amountCents)} · vence dia ${bill.dueDay}.`;
  $('#bill-paid-amount').value = (bill.amountCents / 100).toFixed(2).replace('.', ',');
  $('#bill-paid-date').value = DATE_KEY;
  const candidates = state.finance.transactions.filter(item => item.type === 'expense' && !item.billId && item.date <= DATE_KEY && item.date.startsWith(`${financeMonth}-`));
  $('#bill-existing-input').innerHTML = '<option value="">Não, registrar pagamento agora</option>' + candidates.map(item => `<option value="${escapeHTML(item.id)}">${escapeHTML(item.title)} · ${escapeHTML(formatHistoryDate(item.date, { day: 'numeric', month: 'short' }))} · ${formatMoney(item.amountCents)}</option>`).join('');
  $('#bill-payment-fields').hidden = false;
  openDialog('bill-payment-dialog');
}
function bindBills() {
  $('#home-open-bills').onclick = () => { financeView = 'bills'; financeMonth = homeBillMonth; setRoute('financas'); renderFinance(); };
  $('#bill-list').onclick = event => {
    const documentButton = event.target.closest('[data-document-transaction]');
    if (documentButton) { openDocumentDialog({ transactionId: documentButton.dataset.documentTransaction }); return; }
    if (event.target.closest('#bill-empty-add')) { openBillEditor(); return; }
    if (event.target.closest('[data-bill-card]')) { financeView = 'card'; renderFinance(); return; }
    const button = event.target.closest('[data-bill-edit],[data-bill-pay],[data-bill-skip],[data-bill-unskip],[data-bill-undo]');
    if (!button) return;
    const id = button.dataset.billEdit || button.dataset.billPay || button.dataset.billSkip || button.dataset.billUnskip || button.dataset.billUndo;
    if (button.dataset.billEdit) { openBillEditor(id); return; }
    if (button.dataset.billPay) { openBillPayment(id); return; }
    const previous = clone(state.finance);
    const key = `${id}:${financeMonth}`;
    if (button.dataset.billSkip) state.finance.skippedBills[key] = true;
    if (button.dataset.billUnskip) delete state.finance.skippedBills[key];
    if (button.dataset.billUndo) {
      const payment = state.finance.transactions.find(item => item.billId === id && item.billMonth === financeMonth);
      if (!payment || !confirm(payment.billCreated ? 'Desfazer o pagamento e retirar a saída da conta?' : 'Desvincular esta conta? O gasto lançado manualmente continuará na conta.')) return;
      if (payment.billCreated) state.finance.transactions = state.finance.transactions.filter(item => item.id !== payment.id);
      else { payment.billId = ''; payment.billMonth = ''; }
    }
    if (!save()) { state.finance = previous; return; }
    renderFinance(); renderHomeBillReminder(); showToast(button.dataset.billSkip ? 'Conta ignorada neste mês.' : button.dataset.billUnskip ? 'Conta reativada.' : 'Pagamento desfeito.');
  };
  $('#bill-form').onsubmit = event => {
    event.preventDefault();
    const amountCents = parseMoneyToCents($('#bill-amount-input').value), dueDay = Number($('#bill-due-input').value);
    if (!amountCents || !Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) { showToast('Confira o valor previsto e o dia de vencimento (1 a 31).'); return; }
    const existing = state.finance.bills.find(item => item.id === $('#bill-id-input').value);
    const hasPayments = existing && state.finance.transactions.some(item => item.billId === existing.id);
    const bill = normalizeBill({ id: existing?.id || makeId(), title: $('#bill-title-input').value, amountCents, dueDay, category: $('#bill-category-input').value, documentId: pendingDocumentId,
      startMonth: existing?.startMonth || financeMonth, endMonth: existing?.endMonth || '', recurring: hasPayments ? existing.recurring : $('#bill-repeat-input').value === 'monthly' });
    if (!bill) { showToast('Não foi possível salvar esta conta.'); return; }
    const previous = clone(state.finance);
    if (existing) Object.assign(existing, bill); else state.finance.bills.push(bill);
    if (!save()) { state.finance = previous; return; }
    pendingDocumentId = ''; $('#bill-dialog').close(); renderFinance(); renderHomeBillReminder(); showToast(existing ? 'Conta atualizada.' : 'Conta adicionada.');
  };
  $('#bill-archive').onclick = () => {
    const bill = state.finance.bills.find(item => item.id === $('#bill-id-input').value);
    if (!bill) return;
    const hasPayments = state.finance.transactions.some(item => item.billId === bill.id);
    if (!bill.endMonth && !confirm(hasPayments ? `Encerrar “${bill.title}” após ${monthLabel(financeMonth)}? Os pagamentos anteriores permanecem.` : `Excluir “${bill.title}”?`)) return;
    const previous = clone(state.finance);
    if (bill.endMonth) bill.endMonth = '';
    else if (hasPayments) bill.endMonth = financeMonth >= bill.startMonth ? financeMonth : bill.startMonth;
    else { state.finance.bills = state.finance.bills.filter(item => item.id !== bill.id); Object.keys(state.finance.skippedBills).filter(key => key.startsWith(`${bill.id}:`)).forEach(key => delete state.finance.skippedBills[key]); }
    if (!save()) { state.finance = previous; return; }
    $('#bill-dialog').close(); renderFinance(); renderHomeBillReminder(); showToast(previous.bills.find(item => item.id === bill.id)?.endMonth ? 'Repetição reativada.' : hasPayments ? 'Repetição encerrada.' : 'Conta excluída.');
  };
  $('#bill-existing-input').onchange = () => { $('#bill-payment-fields').hidden = Boolean($('#bill-existing-input').value); };
  $('#bill-payment-form').onsubmit = event => {
    event.preventDefault();
    const bill = billsForMonth(state.finance, financeMonth).find(item => item.id === selectedBillId);
    if (!bill || bill.payment || bill.skipped) return;
    const previous = clone(state.finance);
    const existingId = $('#bill-existing-input').value;
    if (existingId) {
      const transaction = state.finance.transactions.find(item => item.id === existingId && item.type === 'expense' && !item.billId && item.date <= DATE_KEY && item.date.startsWith(`${financeMonth}-`));
      if (!transaction) { showToast('Este gasto não está mais disponível para vincular.'); return; }
      if (transaction.amountCents !== bill.amountCents && !confirm(`O gasto selecionado é de ${formatMoney(transaction.amountCents)}, mas a conta prevista é de ${formatMoney(bill.amountCents)}. Vincular mesmo assim?`)) return;
      transaction.billId = bill.id; transaction.billMonth = financeMonth; transaction.billCreated = false;
    } else {
      const amountCents = parseMoneyToCents($('#bill-paid-amount').value), date = $('#bill-paid-date').value;
      if (!amountCents || !validFinanceDate(date) || date > DATE_KEY) { showToast('Informe valor pago e uma data válida até hoje.'); return; }
      state.finance.transactions.push(normalizeFinanceTransaction({ id: makeId(), date, type: 'expense', title: bill.title, category: bill.category, amountCents, method: $('#bill-paid-method').value, createdAt: new Date().toISOString(), billId: bill.id, billMonth: financeMonth, billCreated: true }));
    }
    delete state.finance.skippedBills[`${bill.id}:${financeMonth}`];
    if (!save()) { state.finance = previous; return; }
    $('#bill-payment-dialog').close(); renderFinance(); renderHomeBillReminder(); showToast('Pagamento registrado sem duplicar o gasto.');
  };
}
function openCardPurchaseEditor(id = '') {
  const card = state.finance.card;
  if (!card.limitCents) { $('#card-configure').click(); showToast('Configure seu cartão antes de registrar uma compra.'); return; }
  const item = card.purchases.find(entry => entry.id === id);
  $('#card-purchase-form').reset();
  $('#card-purchase-id').value = item?.id || '';
  $('#card-purchase-title').textContent = item ? 'Editar compra' : 'Nova compra';
  $('#card-purchase-name').value = item?.title || '';
  $('#card-purchase-date').value = item?.date || DATE_KEY;
  $('#card-purchase-category').value = item?.category || 'food';
  $('#card-purchase-amount').value = item ? (item.amountCents / 100).toFixed(2).replace('.', ',') : '';
  $('#card-purchase-installments').value = item?.installments || 1;
  $('#card-purchase-delete').hidden = !item;
  renderCardPurchasePreview();
  openDialog('card-purchase-dialog'); $('#card-purchase-name').focus();
}
function renderCardPurchasePreview() {
  const date = $('#card-purchase-date').value;
  const amountCents = parseMoneyToCents($('#card-purchase-amount').value);
  const installments = Number($('#card-purchase-installments').value);
  const existing = state.finance.card.purchases.find(item => item.id === $('#card-purchase-id').value);
  if (!validFinanceDate(date) || !amountCents || !Number.isInteger(installments) || installments < 1 || installments > 24 || amountCents < installments) { $('#card-purchase-preview').textContent = 'Informe o total já com eventuais juros e taxas. Até 24 parcelas, com ao menos um centavo por parcela.'; return; }
  const firstMonth = existing && existing.date === date ? existing.firstInvoiceMonth : firstInvoiceMonth(date, state.finance.card.closingDay, state.finance.card.dueDay);
  const first = purchaseInstallments({ amountCents, installments, firstInvoiceMonth: firstMonth })[0];
  $('#card-purchase-preview').textContent = `${installments}x; primeira parcela de ${formatMoney(first.amountCents)} na fatura de ${monthLabel(firstMonth)}. Centavos restantes entram na primeira parcela.`;
}
function openCareGoalEditor(id = '') {
  const goal = state.care.goals.find(item => item.id === id);
  $('#care-goal-form').reset();
  $('#care-goal-id').value = goal?.id || '';
  $('#care-goal-dialog-title').textContent = goal ? 'Editar meu plano' : 'Novo objetivo';
  $('#care-goal-title').value = goal?.title || '';
  $('#care-goal-reason').value = goal?.reason || '';
  $('#care-goal-alternative').value = goal?.alternative || '';
  $('#care-goal-archive').hidden = !goal;
  openDialog('care-goal-dialog'); $('#care-goal-title').focus();
}
function openCareEventEditor(type = 'episode', id = '') {
  const item = state.care.events.find(event => event.id === id);
  if (!selectedCareGoalId) return;
  $('#care-event-form').reset();
  $('#care-event-id').value = item?.id || '';
  $('#care-event-type').value = item?.type || type;
  $('#care-event-dialog-title').textContent = (item?.type || type) === 'urge' ? 'Impulso atravessado' : 'Registrar ocorrência';
  $('#care-event-date').value = item?.date || DATE_KEY;
  $('#care-event-trigger').value = item?.trigger || '';
  $('#care-event-note').value = item?.note || '';
  $('#care-event-delete').hidden = !item;
  openDialog('care-event-dialog');
}
function bindCare() {
  $('#care-new-goal').onclick = () => openCareGoalEditor();
  $('#care-empty-add').onclick = () => openCareGoalEditor();
  $('#care-edit-goal').onclick = () => openCareGoalEditor(selectedCareGoalId);
  $('#care-goals').onclick = event => { const button = event.target.closest('[data-care-goal]'); if (!button) return; selectedCareGoalId = button.dataset.careGoal; carePauseDeadline = 0; renderCare(); };
  $('#care-archived').onclick = event => {
    const button = event.target.closest('[data-care-restore]'); if (!button) return;
    const goal = state.care.goals.find(item => item.id === button.dataset.careRestore); if (!goal) return;
    const previous = clone(state.care); goal.archived = false; selectedCareGoalId = goal.id;
    if (!save()) { state.care = previous; return; }
    renderCare(); showToast('Objetivo reativado.');
  };
  $('#care-goal-form').onsubmit = event => {
    event.preventDefault();
    const title = $('#care-goal-title').value.trim(); if (!title) return;
    const existing = state.care.goals.find(item => item.id === $('#care-goal-id').value);
    const previous = clone(state.care);
    const next = { id: existing?.id || makeId(), title: title.slice(0, 60), reason: $('#care-goal-reason').value.trim().slice(0, 220), alternative: $('#care-goal-alternative').value.trim().slice(0, 160), createdAt: existing?.createdAt || new Date().toISOString(), archived: false };
    if (existing) Object.assign(existing, next); else state.care.goals.push(next);
    if (!save()) { state.care = previous; return; }
    selectedCareGoalId = next.id;
    $('#care-goal-dialog').close(); renderCare(); showToast(existing ? 'Plano atualizado.' : 'Objetivo criado.');
  };
  $('#care-goal-archive').onclick = () => {
    const goal = state.care.goals.find(item => item.id === $('#care-goal-id').value);
    if (!goal || !confirm(`Arquivar “${goal.title}”? Os registros serão preservados.`)) return;
    const previous = clone(state.care); goal.archived = true; selectedCareGoalId = ''; carePauseDeadline = 0;
    if (!save()) { state.care = previous; return; }
    $('#care-goal-dialog').close(); renderCare(); showToast('Objetivo arquivado. Você pode reativá-lo depois.');
  };
  $('#care-pause').onclick = () => {
    carePauseDeadline = Date.now() + 5 * 60 * 1000;
    clearInterval(carePauseInterval); carePauseInterval = setInterval(updateCarePauseTimer, 1000);
    renderCare(); $('#care-pause-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  $('#care-open-studies').onclick = () => setRoute('biblioteca');
  $('#care-open-notes').onclick = () => setRoute('notas');
  $('#care-urge-done').onclick = () => openCareEventEditor('urge');
  $('#care-log-episode').onclick = () => openCareEventEditor('episode');
  $('#care-event-list').onclick = event => { const button = event.target.closest('[data-care-event]'); if (button) openCareEventEditor('episode', button.dataset.careEvent); };
  $('#care-event-form').onsubmit = event => {
    event.preventDefault();
    const date = $('#care-event-date').value;
    if (!validFinanceDate(date) || date > DATE_KEY) { showToast('Escolha uma data válida, até hoje.'); return; }
    const existing = state.care.events.find(item => item.id === $('#care-event-id').value);
    const previous = clone(state.care);
    const next = { id: existing?.id || makeId(), goalId: existing?.goalId || selectedCareGoalId, date, type: $('#care-event-type').value === 'urge' ? 'urge' : 'episode', trigger: $('#care-event-trigger').value.trim().slice(0, 120), note: $('#care-event-note').value.trim().slice(0, 240), createdAt: existing?.createdAt || new Date().toISOString() };
    if (existing) Object.assign(existing, next); else state.care.events.push(next);
    if (!save()) { state.care = previous; return; }
    $('#care-event-dialog').close(); carePauseDeadline = 0; clearInterval(carePauseInterval); renderCare(); showToast(next.type === 'urge' ? 'Impulso registrado. Um passo de cada vez.' : 'Registro salvo. Você pode recomeçar agora.');
  };
  $('#care-event-delete').onclick = () => {
    const id = $('#care-event-id').value;
    if (!id || !confirm('Excluir este registro?')) return;
    const previous = clone(state.care); state.care.events = state.care.events.filter(item => item.id !== id);
    if (!save()) { state.care = previous; return; }
    $('#care-event-dialog').close(); renderCare(); showToast('Registro excluído.');
  };
}

function setMenuOpen(open) {
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  $('.sidebar').classList.toggle('open', open && mobile);
  $('.sidebar').inert = mobile && !open;
  $('.main-content').inert = mobile && open;
  $('#menu-backdrop').hidden = !mobile || !open;
  $('#menu-toggle').setAttribute('aria-expanded', String(mobile && open));
  if (mobile && open) $('#menu-close').focus();
}

function bindDialogs() {
  const taskDialog = $('#task-dialog'); const learningDialog = $('#learning-dialog'); const updateDialog = $('#update-dialog'); const captureDialog = $('#capture-dialog'); const habitDialog = $('#habit-dialog'); const profileDialog = $('#profile-dialog'); const cycleDialog = $('#cycle-dialog'); const noteDialog = $('#note-dialog');
  $$('[data-close]').forEach(button => button.onclick = () => button.closest('dialog').close());
  $('#open-task-form').onclick = () => openTaskEditor();
  $('#task-form').onsubmit = event => {
    event.preventDefault();
    const id = $('#task-id-input').value;
    const existing = state.tasks.find(task => task.id === id);
    const title = $('#task-title-input').value.trim();
    if (!title) { $('#task-title-input').focus(); return; }
    const status = $('#task-status-input').value;
    if (status === 'doing' && state.tasks.filter(task => task.status === 'doing' && task.id !== id).length >= WIP_LIMIT) { showToast('Finalize uma das duas tarefas em andamento antes de iniciar outra.'); return; }
    const task = normalizeTask({ id: id || makeId(), title, area: $('#task-area-input').value, priority: $('#task-priority-input').value, status, date: $('#task-date-input').value, note: $('#task-note-input').value.trim(), description: $('#task-description-input').value.trim() });
    if (existing) Object.assign(existing, task); else state.tasks.unshift(task);
    if (!save()) return;
    if (!existing) { $('#task-search').value = ''; $('#task-filter').value = 'all'; $('#task-period').value = 'all'; $('#task-show-done').checked = true; }
    taskDialog.close(); renderAll(); showToast(existing ? 'Tarefa atualizada.' : 'Tarefa criada.');
  };
  $('#delete-task').onclick = () => {
    const id = $('#task-id-input').value;
    const task = state.tasks.find(item => item.id === id);
    if (!task || !confirm(`Excluir a tarefa “${task.title}”?`)) return;
    state.tasks = state.tasks.filter(item => item.id !== id);
    if (!save()) return;
    taskDialog.close(); renderAll(); showToast('Tarefa excluída.');
  };
  $('#open-learning-form').onclick = () => openLearningEditor();
  $('#learning-form').onsubmit = event => {
    event.preventDefault();
    const id = $('#learning-id-input').value;
    const existing = state.learning.find(item => item.id === id);
    const total = Number($('#learning-total-input').value), current = Number($('#learning-current-input').value);
    if (!Number.isFinite(total) || !Number.isFinite(current) || total < 1 || current < 0 || current > total) { showToast('Informe o total e um progresso entre zero e esse total.'); return; }
    const item = normalizeLearningItem({ id: id || makeId(), title: $('#learning-title-input').value, type: $('#learning-type-input').value, category: $('#learning-category-input').value, author: $('#learning-author-input').value, description: $('#learning-description-input').value, color: $('#learning-color-input').value, unit: $('#learning-unit-input').value, url: $('#learning-url-input').value, total, current, updatedAt: new Date().toISOString() });
    if (existing) Object.assign(existing, item); else state.learning.unshift(item);
    if (!save()) return;
    activeLibrary = 'all'; activeLearningCategory = 'all'; learningStatus = 'all'; learningSearch = ''; $('#learning-search').value = ''; $('#learning-status-filter').value = 'all';
    learningDialog.close(); renderLearning(); updateSummary(); showToast('Estudo salvo.');
  };
  $('#learning-delete').onclick = () => {
    const id = $('#learning-id-input').value;
    if (!id || !confirm('Excluir este estudo da biblioteca?')) return;
    state.learning = state.learning.filter(item => item.id !== id);
    if (!save()) return;
    learningDialog.close(); renderLearning(); updateSummary();
  };
  $('#learning-progress-form').onsubmit = event => {
    event.preventDefault();
    const item = state.learning.find(entry => entry.id === $('#progress-item-id').value);
    const total = Number($('#progress-total').value), current = Number($('#progress-current').value);
    if (!item || !Number.isFinite(total) || !Number.isFinite(current) || total < 1 || current < 0 || current > total) { showToast('O progresso deve estar entre zero e o total.'); return; }
    item.total = total; item.current = current; item.updatedAt = new Date().toISOString();
    if (!save()) return;
    $('#learning-progress-dialog').close(); renderLearning(); updateSummary(); showToast(current === total ? 'Estudo concluído. Mais um passo no seu repertório.' : 'Progresso registrado.');
  };
  $('#progress-complete').onclick = () => { $('#progress-current').value = $('#progress-total').value; $('#learning-progress-form').requestSubmit(); };
  const openUpdate = () => { $('#update-form').reset(); openDialog('update-dialog'); $('#update-text-input').focus(); };
  [$('#add-update'), $('#add-update-home')].filter(Boolean).forEach(button => { button.onclick = openUpdate; });
  $('#update-form').onsubmit = event => {
    event.preventDefault();
    state.updates.unshift({ id: makeId(), text: $('#update-text-input').value.trim(), date: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()) });
    save(); updateDialog.close(); renderUpdates(); showToast('Atualização registrada.');
  };
  $('#open-capture').onclick = () => { $('#capture-form').reset(); openDialog('capture-dialog'); $('#capture-input').focus(); };
  $('#capture-form').onsubmit = event => {
    event.preventDefault();
    state.tasks.unshift({ id: makeId(), title: $('#capture-input').value.trim(), area: 'personal', priority: 'low', status: 'backlog', date: '', note: '' });
    save(); captureDialog.close(); renderAll(); showToast('Capturado em A fazer.');
  };
  $('#open-habit-manager').onclick = () => {
    const cycle = cycleForDay(DATE_KEY);
    if (!cycle) { openCycleEditor(); showToast('Crie o mês atual para organizar os hábitos de hoje.'); return; }
    state.activeCycleId = cycle.id; renderHabitManager(); openDialog('habit-dialog');
  };
  $('#add-habit-form').onsubmit = event => {
    event.preventDefault();
    const title = $('#new-habit-title').value.trim(); if (!title) return;
    const cycle = activeCycle();
    const habit = { id: makeId(), title, cue: $('#new-habit-cue').value.trim(), active: true, cycleId: cycle?.id || '' };
    state.habitDefinitions.push(habit);
    if (cycle && !cycle.habitIds.includes(habit.id)) cycle.habitIds.push(habit.id);
    save(); $('#add-habit-form').reset(); renderHabitManager(); renderHabits(); updateSummary(); showToast('Novo hábito adicionado.');
    $(`[data-habit-row="${CSS.escape(habit.id)}"]`)?.scrollIntoView({ block: 'nearest', behavior: state.settings.reducedMotion ? 'instant' : 'smooth' });
    $('#new-habit-title').focus();
  };
  habitDialog.addEventListener('close', () => { renderAll(); });
  $('#open-cycle-form').onclick = () => openCycleEditor();
  ['#cycle-image-input', '#cycle-image-file'].forEach(selector => $(selector).onchange = () => { $('#cycle-banner-input').value = ''; renderBannerPicker(); });
  $('#cycle-form').onsubmit = async event => {
    event.preventDefault();
    const id = $('#cycle-id-input').value;
    const existing = state.cycles.find(cycle => cycle.id === id);
    const month = $('#cycle-month-input').value;
    const duplicate = state.cycles.find(cycle => cycle.month === month && cycle.id !== id);
    if (duplicate) { showToast('Já existe um ciclo para este mês. Edite o cartão existente.'); return; }
    let image = $('#cycle-image-input').value.trim() || existing?.image || '';
    const file = $('#cycle-image-file').files[0];
    if (file) {
      try { image = await resizeImageFile(file); }
      catch { showToast('Não foi possível processar esta imagem.'); return; }
    }
    const cycle = normalizeCycle({
      ...existing,
      id: existing?.id || makeId(),
      month,
      name: $('#cycle-name-input').value.trim(),
      description: $('#cycle-description-input').value.trim(),
      goals: $('#cycle-goals-input').value,
      image: $('#cycle-banner-input').value ? '' : image,
      banner: $('#cycle-banner-input').value,
      accent: $('#cycle-accent-input').value,
      habitIds: existing?.habitIds || []
    });
    if (existing) Object.assign(existing, cycle);
    else {
      if ($('#copy-cycle-habits').checked) {
        const copies = habitsForCycle(activeCycle()?.id).map(habit => ({ ...habit, id: makeId(), cycleId: cycle.id }));
        state.habitDefinitions.push(...copies);
        cycle.habitIds = copies.map(habit => habit.id);
      }
      state.cycles.push(cycle);
    }
    state.activeCycleId = cycle.id;
    if (!save()) return;
    $('#cycle-search').value = '';
    cycleDialog.close(); renderAll(); showToast(existing ? 'Ciclo atualizado.' : 'Novo ciclo criado. Agora escolha os hábitos do mês.');
  };
  $('#open-note-form').onclick = () => openNoteEditor();
  $('#note-form').onsubmit = event => {
    event.preventDefault();
    const id = $('#note-id-input').value;
    const existing = state.notes.find(note => note.id === id);
    const note = normalizeNote({
      ...existing,
      id: existing?.id || makeId(),
      title: $('#note-title-input').value,
      category: $('#note-category-input').value,
      body: $('#note-body-input').value,
      pinned: $('#note-pinned-input').checked,
      updatedAt: new Date().toISOString()
    });
    if (existing) Object.assign(existing, note); else state.notes.unshift(note);
    save(); noteDialog.close(); renderNotes(); showToast(existing ? 'Nota atualizada.' : 'Nota criada.');
  };
  const openProfile = () => {
    const configured = Boolean(profileName());
    $('#profile-dialog-kicker').textContent = configured ? 'SEU PERFIL LOCAL' : 'BEM-VINDO';
    $('#profile-dialog-title').textContent = configured ? 'Como quer ser chamado?' : `Bem-vindo ao ${APP_NAME}`;
    $('#profile-dialog-copy').textContent = configured ? 'Escolha um personagem ou sua própria foto. Tudo fica neste PC.' : 'Escolha um apelido e um avatar. Sem conta, sem senha.';
    $('#profile-name-input').value = profileName();
    $('#profile-avatar-input').value = state.profile.avatar || 'frieren';
    profilePhotoDraft = safeAvatarData(state.profile.photo);
    $('#profile-photo-input').value = '';
    renderAvatarPicker();
    $('#profile-cancel').hidden = !configured;
    $('#profile-submit').textContent = configured ? 'Salvar perfil' : 'Entrar no meu espaço';
    if (!profileDialog.open) profileDialog.showModal();
    setTimeout(() => $('#profile-name-input').focus(), 0);
  };
  $('#profile-button').onclick = openProfile;
  $('#edit-profile-home').onclick = openProfile;
  $('#choose-profile-photo').onclick = () => $('#profile-photo-input').click();
  $('#profile-photo-input').onchange = async event => {
    try {
      profilePhotoDraft = await readProfilePhoto(event.target.files?.[0]);
      $('#profile-avatar-input').value = 'custom';
      renderAvatarPicker();
      $('#choose-profile-photo').focus();
    } catch (error) { showToast(error.message || 'Não foi possível abrir esta foto.'); }
  };
  $('#profile-cancel').onclick = () => profileDialog.close();
  profileDialog.addEventListener('cancel', event => { if (!profileName()) event.preventDefault(); });
  $('#profile-form').onsubmit = event => {
    event.preventDefault();
    const newProfile = !profileName();
    const name = $('#profile-name-input').value.trim().replace(/\s+/g, ' ');
    if (!name) { $('#profile-name-input').focus(); return; }
    state.profile.name = name.slice(0, 48);
    state.profile.avatar = $('#profile-avatar-input').value;
    state.profile.photo = profilePhotoDraft;
    if (!save()) return;
    profileDialog.close(); renderAll(); showToast(`Tudo certo, ${state.profile.name}.`);
    if (newProfile && !state.experience.configured) openWelcomeStudio();
  };
  if (!profileName()) openProfile();
}

function bindStorage() {
  $('#export-data').onclick = exportCurrentState;
  $('#data-export').onclick = exportCurrentState;
  $('#data-export-full').onclick = async () => {
    if (!sharedEndpoint) { showToast('Abra pelo app ou servidor local para baixar os arquivos anexados.'); return; }
    try {
      await flushSharedState();
      const start = Date.now();
      while (sharedSaving && Date.now() - start < 10000) await new Promise(resolve => setTimeout(resolve, 100));
      if (sharedPending || sharedConflict || sharedSaving) throw new Error('Há alterações aguardando sincronização. Resolva-as antes de baixar o ZIP.');
      const response = await fetch(sharedEndpoint.replace('/api/state', '/api/backup.zip'), { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error('Backup indisponível; copie a pasta de dados manualmente.');
      const blob = await response.blob(), url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = `mindflow-completo-${DATE_KEY}.zip`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      showToast('Backup completo baixado. Guarde-o em local privado.');
    } catch (error) { showToast(error.message); }
  };
  $('#import-data').onchange = event => {
    const file = event.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = load => {
      try {
        const incoming = JSON.parse(load.target.result);
        const imported = incoming?.state && typeof incoming.state === 'object' ? incoming.state : incoming;
        if (!imported || typeof imported !== 'object' || Array.isArray(imported) || !['profile', 'habits', 'tasks', 'cycles', 'finance', 'notes', 'care'].some(key => Object.hasOwn(imported, key))) throw new Error('invalid');
        if (meaningfulData(state) && !confirm('Importar este backup substituirá os dados atuais. Baixe uma cópia antes de continuar. Deseja prosseguir?')) return;
        const previous = state;
        state = normalizeState(imported);
        if (!save()) { state = previous; return; }
        renderAll(); loadNews({ force: false }); showToast('Backup importado com sucesso.');
      } catch { showToast('Não foi possível importar este arquivo de backup.'); }
    };
    reader.readAsText(file); event.target.value = '';
  };
}

function bindApp() {
  $$('[data-route]').forEach(button => button.addEventListener('click', event => { event.preventDefault(); setRoute(button.dataset.route); }));
  $('#menu-toggle').onclick = () => setMenuOpen(true);
  const closeMenu = () => { setMenuOpen(false); $('#menu-toggle').focus(); };
  $('#menu-close').onclick = closeMenu;
  $('#menu-backdrop').onclick = closeMenu;
  window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenuOpen(false));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('.sidebar').classList.contains('open')) closeMenu(); });
  setMenuOpen(false);
  $('#theme-toggle').onclick = () => { state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
  $('#reset-habits').onclick = () => {
    if (!completedHabitCount(selectedTodayDate)) return;
    if (!confirm(`Limpar as marcações de ${selectedTodayDate === DATE_KEY ? 'hoje' : formatHistoryDate(selectedTodayDate)}?`)) return;
    const values = { ...todayHabits(selectedTodayDate) }; activeHabits(selectedTodayDate).forEach(habit => { values[habit.id] = false; });
    state.habits[selectedTodayDate] = values; save(); renderHabits(); renderHistoryPreview(); renderHistory(); updateSummary(); showToast('Marcações deste dia foram limpas.');
  };
  $('#today-prev-day').onclick = () => setTodayDate(shiftDay(selectedTodayDate, -1));
  $('#today-next-day').onclick = () => setTodayDate(shiftDay(selectedTodayDate, 1));
  $('#today-back-now').onclick = () => setTodayDate(DATE_KEY);
  $('#today-date-input').onchange = event => { if (!setTodayDate(event.target.value)) { event.target.value = selectedTodayDate; showToast('Escolha hoje ou um dia anterior.'); } };
  $('#today-start-focus').onclick = () => { const task = getNextTask(); if (task) { state.focusTask = task.title; save(); } setRoute('foco'); $('#timer-start').focus(); };
  $('#today-cycle-strip [data-route]').addEventListener('click', () => {
    const cycle = cycleForDay(selectedTodayDate);
    if (cycle) { state.activeCycleId = cycle.id; selectedCycleDay = selectedTodayDate; save(); renderCycles(); }
  });
  ['#task-filter', '#task-period', '#task-show-done'].forEach(selector => $(selector).onchange = () => { renderPlanner(); renderKanban(); });
  $$('[data-task-view]').forEach(button => button.onclick = () => { state.settings.taskView = button.dataset.taskView; save(); renderTaskView(); });
  $$('.library-tab').forEach(tab => tab.onclick = () => { activeLibrary = tab.dataset.library; activeLearningCategory = 'all'; renderLearning(); });
  $('#learning-category-filter').onchange = event => { activeLearningCategory = event.target.value; renderLearning(); };
  $('#learning-search').oninput = event => { learningSearch = event.target.value.trim().toLocaleLowerCase('pt-BR'); renderLearning(); };
  $('#learning-status-filter').onchange = event => { learningStatus = event.target.value; renderLearning(); };
  $$('[data-history-view]').forEach(button => button.onclick = () => { state.settings.historyView = button.dataset.historyView; save(); renderHistory(); });
  ['#history-chart-period', '#history-chart-metric'].forEach(selector => $(selector).onchange = renderHistoryChart);
  const setTopic = topic => {
    state.settings.newsTopic = topic;
    [$('#news-topic'), $('#news-topic-page')].filter(Boolean).forEach(select => { select.value = topic; });
    save(); loadNews({ force: false });
  };
  [$('#news-topic'), $('#news-topic-page')].filter(Boolean).forEach(select => { select.value = state.settings.newsTopic || 'brazil'; select.onchange = event => setTopic(event.target.value); });
  [$('#refresh-news'), $('#refresh-news-page')].filter(Boolean).forEach(button => { button.onclick = () => loadNews({ force: true }); });
  $('#notes-search').oninput = event => { notesSearch = event.target.value; renderNotes(); };
  $('#notes-category-filter').onchange = event => { notesCategory = event.target.value; renderNotes(); };
  const updatePreference = (key, value) => { state.settings[key] = value; save(); applyTheme(); renderPreferences(); };
  $$('button[data-accent]').forEach(button => button.onclick = () => updatePreference('accent', button.dataset.accent));
  $$('button[data-density]').forEach(button => button.onclick = () => updatePreference('density', button.dataset.density));
  $$('button[data-font-scale]').forEach(button => button.onclick = () => updatePreference('fontScale', button.dataset.fontScale));
  $('#toggle-home-news').onchange = event => updatePreference('showNews', event.target.checked);
  $('#toggle-home-scene').onchange = event => updatePreference('showHomeScene', event.target.checked);
  $('#toggle-reduced-motion').onchange = event => updatePreference('reducedMotion', event.target.checked);
  $('#toggle-home-studies').onchange = event => updatePreference('showHomeStudies', event.target.checked);
  $$('[data-preference]').forEach(select => select.onchange = event => updatePreference(select.dataset.preference, event.target.value));
  $('#next-quote').onclick = () => { state.settings.quoteOffset = Number(state.settings.quoteOffset || 0) + 1; save(); renderQuote(); };
  bindDialogs(); bindFinance(); bindCare(); bindStorage(); bindSyncConflict(); bindDesktopUpdates(); bindUX(); bindExperience();
  const routeFromHash = () => {
    const route = window.location.hash.slice(1);
    if (/^[a-z]+$/.test(route)) setRoute(route);
  };
  window.addEventListener('hashchange', routeFromHash);
  routeFromHash();
  if (!window.location.hash) setRoute(state.settings.startPage || 'inicio');
}

function bindDesktopUpdates() {
  const api = window.mindflowDesktop;
  $('#open-whats-new').onclick = () => openWhatsNew(APP_VERSION);
  if (!api) { $('#app-version').textContent = `MindFlow ${APP_VERSION}`; $('#app-update-message').textContent = 'Você está usando o navegador. No app Windows, as próximas versões são baixadas automaticamente.'; $('#app-update-check').hidden = true; return; }
  let bannerDismissed = false;
  const render = value => {
    $('#app-version').textContent = `MindFlow ${value.version}`;
    $('#app-update-message').textContent = value.message;
    $('#app-update-check').disabled = ['checking', 'downloading', 'unavailable', 'ready'].includes(value.status);
    $('#app-update-install').hidden = value.status !== 'ready';
    $('#update-banner').hidden = value.status !== 'ready' || bannerDismissed;
  };
  api.onUpdate(render); api.getUpdate().then(render);
  $('#app-update-check').onclick = () => api.checkUpdates().then(render);
  const install = async () => {
    if (timerRunning) { showToast('Pause ou conclua seu foco antes de reiniciar.'); return; }
    await flushSharedState();
    if (sharedPending || sharedSaving || sharedConflict) { showToast('Aguarde seus dados serem salvos antes de reiniciar.'); return; }
    if (!await api.installUpdate()) showToast('A atualização ainda não está pronta para instalar.');
  };
  $('#app-update-install').onclick = install;
  $('#update-banner-install').onclick = install;
  $('#update-banner-dismiss').onclick = () => { bannerDismissed = true; $('#update-banner').hidden = true; showToast('Tudo bem. A atualização será aplicada na próxima vez que você abrir o app.'); };
}

function openWhatsNew(version) {
  const notes = RELEASE_NOTES[version];
  if (!notes) return false;
  $('#whats-new-kicker').textContent = `NOVIDADES · VERSÃO ${version}`;
  $('#whats-new-title').textContent = notes.title;
  $('#whats-new-intro').textContent = notes.intro;
  $('#whats-new-list').replaceChildren(...notes.items.map(text => { const item = document.createElement('li'); item.textContent = text; return item; }));
  const dialog = $('#whats-new-dialog');
  if (!dialog.open) dialog.showModal();
  return true;
}

// Decides whether this launch should present the release notes. New people skip them: the welcome flow already explains the app.
function whatsNewDecision(settings, experience, name, version = APP_VERSION) {
  if (settings?.lastSeenVersion === version) return 'none';
  if (!experience?.configured || !String(name || '').trim()) return 'mark';
  return RELEASE_NOTES[version] ? 'show' : 'mark';
}

function presentWhatsNew() {
  const decision = whatsNewDecision(state.settings, state.experience, profileName());
  if (decision === 'none' || document.querySelector('dialog[open]')) return;
  state.settings.lastSeenVersion = APP_VERSION;
  save();
  if (decision === 'show') openWhatsNew(APP_VERSION);
}

initializeSharedState().catch(() => setSyncStatus('Dados salvos neste navegador')).finally(() => {
  renderAll(); bindApp(); loadNews({ force: false });
  $('.app-shell').inert = false; $('.app-shell').setAttribute('aria-busy', 'false'); $('#app-loading').hidden = true;
  setTimeout(presentWhatsNew, 700);
});
// Keep a tab left open overnight on the correct day without losing unsaved form input.
function refreshCalendarDay() {
  const day = new Date().toLocaleDateString('en-CA');
  if (day === DATE_KEY || document.querySelector('dialog[open]') || document.activeElement?.matches('input, textarea, select')) return;
  const wasCurrentFinanceMonth = financeMonth === MONTH_KEY;
  const wasViewingToday = selectedTodayDate === DATE_KEY;
  DATE_KEY = day; MONTH_KEY = day.slice(0, 7); selectedHistoryDate = day;
  if (wasViewingToday) selectedTodayDate = day;
  if (wasCurrentFinanceMonth) financeMonth = MONTH_KEY;
  renderAll(); loadNews({ force: false });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshCalendarDay(); });
setInterval(refreshCalendarDay, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshSharedState(); });
setInterval(refreshSharedState, 15000);
function refreshVisibleNews(force = false) {
  if (document.hidden) return;
  const route = $('.view.active')?.id;
  if (!newsRequest && (route === 'noticias' || route === 'inicio' && state.settings.showNews !== false)) loadNews({ force });
}

// UX helpers: derived views only. Existing records and storage keys stay unchanged.
function matchesSearch(text, query = '') {
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  return normalize(text).includes(normalize(query).trim());
}
function syncRecoveryDecision(local, remote, marker, revision, pending) {
  const stable = value => {
    if (Array.isArray(value)) return value.map(stable);
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(key => key !== 'newsCache').map(key => [key, stable(value[key])]));
    return value;
  };
  if (JSON.stringify(stable(local)) === JSON.stringify(stable(remote))) return 'shared';
  if (pending && marker && marker === revision) return 'local';
  return !marker || pending ? 'ask' : 'shared';
}
function actionableTasks(tasks = state.tasks, day = DATE_KEY) {
  const rank = task => task.status === 'doing' ? 0 : task.date && task.date < day ? 1 : task.status === 'next' ? 2 : 3;
  return tasks.filter(task => task.status !== 'done' && (task.status === 'doing' || task.status === 'next' || task.date && task.date <= day))
    .sort((a, b) => rank(a) - rank(b) || (a.date || '9999').localeCompare(b.date || '9999') || Number(b.priority === 'high') - Number(a.priority === 'high'));
}
function weekOverview(summaries) {
  const recorded = summaries.filter(day => day.hasData);
  const possible = recorded.reduce((sum, day) => sum + day.total, 0);
  return { days: recorded.length, focus: summaries.reduce((sum, day) => sum + day.focus, 0), percentage: possible ? Math.round(recorded.reduce((sum, day) => sum + day.completed, 0) / possible * 100) : null };
}
function renderDailyOverview() {
  const target = $('#home-overview'); if (!target) return;
  const pending = actionableTasks();
  const overdue = pending.filter(task => task.date && task.date < DATE_KEY).length;
  const cards = [
    ['tarefas', 'Tarefas para agora', pending.length, overdue ? `${overdue} com prazo passado` : 'Hoje, próximas e em andamento'],
    ['hoje', 'Hábitos de hoje', `${completedHabitCount()}/${activeHabits().length}`, 'Seu progresso, no seu ritmo'],
    ['foco', 'Foco de hoje', `${state.focusMinutes[DATE_KEY] || 0} min`, 'Sessões concluídas'],
    ['biblioteca', 'Estudos em aberto', state.learning.filter(item => !item.total || item.current < item.total).length, 'Retome de onde parou']
  ];
  target.innerHTML = cards.map(([route, label, value, hint]) => `<button class="overview-tile" data-overview-route="${route}"><span>${label}</span><strong>${value}</strong><small>${hint} →</small></button>`).join('');
  $$('[data-overview-route]').forEach(button => button.onclick = () => {
    if (button.dataset.overviewRoute === 'tarefas') { $('#task-period').value = 'actionable'; $('#task-search').value = ''; $('#task-filter').value = 'all'; $('#task-show-done').checked = false; renderPlanner(); renderKanban(); }
    setRoute(button.dataset.overviewRoute);
  });
  const week = weekOverview(recentDateKeys(7).map(daySummary));
  $('#home-week-insight').textContent = week.days ? `${week.days} de 7 dias com registros · ${week.focus} min de foco.${week.percentage === null ? '' : ` ${week.percentage}% dos hábitos nos dias registrados.`} Dias sem registro não contam como falha.` : 'Seus registros vão formar este resumo. Comece por um hábito ou uma sessão de foco; não é preciso preencher tudo.';
  renderTodayTasks();
}
function renderTodayTasks() {
  const list = $('#today-task-list'); if (!list) return;
  const reviewing = selectedTodayDate !== DATE_KEY;
  const tasks = reviewing
    ? state.tasks.filter(task => task.date === selectedTodayDate).sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done'))
    : actionableTasks();
  $('#today-tasks-title').textContent = reviewing ? `Tarefas de ${formatHistoryDate(selectedTodayDate, { day: 'numeric', month: 'short' })}` : 'Tarefas para hoje';
  list.innerHTML = tasks.length ? tasks.slice(0, 5).map(task => `<div class="daily-task-row ${task.status === 'done' ? 'done' : ''}"><input type="checkbox" aria-label="Concluir ${escapeHTML(task.title)}" data-today-done="${escapeHTML(task.id)}" ${task.status === 'done' ? 'checked' : ''}><button class="task-title-button" data-today-edit="${escapeHTML(task.id)}">${escapeHTML(task.title)}<small>${STATUS[task.status]} · ${task.date ? (task.date < DATE_KEY && !reviewing ? 'Prazo passou: ' : '') + formatTaskDate(task.date) : 'Sem data'}</small></button></div>`).join('') + (tasks.length > 5 ? `<p class="support-note">Mais ${tasks.length - 5} tarefas no quadro completo.</p>` : '') : `<p class="updates-empty">Nada planejado para este dia. ${reviewing ? 'Se lembrar de algo, ainda dá para registrar.' : 'Coloque só o que merece atenção.'}</p>`;
  $$('[data-today-done]').forEach(input => input.onchange = () => moveTask(input.dataset.todayDone, input.checked ? 'done' : 'next'));
  $$('[data-today-edit]').forEach(button => button.onclick = () => openTaskEditor(state.tasks.find(task => task.id === button.dataset.todayEdit)));
}
function showUndo(message, undo) {
  showToast(message); clearTimeout(showToast.timeout);
  const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Desfazer';
  button.onclick = () => { undo(); showToast('Alteração desfeita.'); };
  $('#toast').append(button);
  showToast.timeout = setTimeout(() => $('#toast').classList.remove('show'), 12000);
}
function studyProgressValue(item, value) {
  const number = Number(value);
  if (!Number.isFinite(number) || !item.total) return null;
  const step = item.unit === 'hours' ? 10 : 1;
  return Math.min(item.total, Math.max(0, Math.round(number * step) / step));
}
function bindStudySliders() {
  $$('[data-learning-progress]').forEach(button => {
    const item = state.learning.find(entry => entry.id === button.dataset.learningProgress);
    if (!item?.total) return;
    const card = button.closest('.learning-card'), footer = $('footer', card);
    footer.className = 'study-progress-control';
    footer.innerHTML = `<label>Até onde você chegou?<input type="range" min="0" max="${item.total}" step="${item.unit === 'hours' ? '0.1' : '1'}" value="${item.current}" aria-label="Progresso de ${escapeHTML(item.title)}"></label><output></output><small>Arraste ou use as setas do teclado. Solte para salvar.</small>`;
    const range = $('input', footer), output = $('output', footer);
    const preview = () => {
      const value = studyProgressValue(item, range.value);
      output.textContent = `${value} / ${item.total} ${learningUnit(item)} · ${progress(value, item.total)}%`;
      range.setAttribute('aria-valuetext', output.textContent);
      range.style.setProperty('--study-progress', `${progress(value, item.total)}%`);
    };
    preview(); range.oninput = preview;
    range.onchange = () => {
      const previous = item.current, next = studyProgressValue(item, range.value);
      if (next === null || next === previous) return;
      item.current = next; item.updatedAt = new Date().toISOString();
      if (!save()) { item.current = previous; range.value = previous; preview(); return; }
      card.classList.toggle('is-complete', next === item.total);
      $('.learning-card-bottom > span', card).textContent = `${next}/${item.total} ${learningUnit(item)}`;
      button.textContent = next === item.total ? '✓ Concluído · ajustar' : 'Ajustar valor exato';
      $('#learning-summary').textContent = `${state.learning.length} itens · ${state.learning.filter(entry => entry.total > 0 && entry.current >= entry.total).length} concluídos`;
      renderHomeStudies(); updateSummary();
      showUndo(next === item.total ? 'Estudo concluído.' : 'Progresso salvo.', () => {
        const current = state.learning.find(entry => entry.id === item.id);
        if (!current || current.current !== next) return;
        current.current = Math.min(previous, current.total); current.updatedAt = new Date().toISOString(); save(); renderLearning(); updateSummary();
      });
    };
    button.textContent = item.current === item.total ? '✓ Concluído · ajustar' : 'Ajustar valor exato';
  });
}
function filterCycleCards() {
  const query = $('#cycle-search')?.value || '';
  $$('#cycles-grid .cycle-card').forEach(card => { card.hidden = !matchesSearch(card.textContent, query); });
}
function filterFinanceRows() {
  const query = $('#finance-search')?.value || '';
  const status = financeView === 'bills' ? $('#bill-status-filter')?.value || 'all' : 'all';
  const lists = financeView === 'account' ? ['#finance-list'] : financeView === 'bills' ? ['#bill-list'] : ['#card-invoice-list', '#card-purchase-list'];
  let visible = 0, total = 0;
  lists.forEach(selector => $$(`${selector} .finance-row, ${selector} .bill-row`).forEach(row => {
    row.hidden = !matchesSearch(row.textContent, query) || status !== 'all' && row.dataset.billState !== status; total++; if (!row.hidden) visible++;
  }));
  if ($('#finance-search-status')) $('#finance-search-status').textContent = query || status !== 'all' ? `${visible} de ${total} registros encontrados nesta aba. Os totais continuam completos.` : '';
}
function renderCarePatterns(events) {
  let target = $('#care-patterns');
  if (!target) { target = document.createElement('p'); target.id = 'care-patterns'; target.className = 'support-note'; $('#care-last-episode').after(target); }
  const counts = new Map();
  events.forEach(event => { const trigger = event.trigger.trim(); if (trigger) counts.set(trigger, (counts.get(trigger) || 0) + 1); });
  const top = [...counts].sort((a, b) => b[1] - a[1])[0];
  target.textContent = top ? `Gatilho mais registrado nesta semana: ${top[0]} (${top[1]} ${top[1] === 1 ? 'registro' : 'registros'}). É uma observação dos seus relatos, não um diagnóstico.` : 'Ao registrar um gatilho, você começa a reconhecer situações que merecem atenção. Preencher é opcional.';
}
function bindUX() {
  const toolbar = (route, title, ids) => {
    const bar = document.createElement('div'); bar.className = 'context-toolbar'; bar.setAttribute('aria-label', `Ações de ${title}`);
    const text = document.createElement('strong'); text.textContent = title; bar.append(text);
    const actions = document.createElement('div'); actions.className = 'inline-actions';
    ids.forEach(id => { const button = $(`#${id}`); if (button) actions.append(button); });
    bar.append(actions); $(`#${route}`).prepend(bar); return actions;
  };
  const months = toolbar('ciclos', 'Meus meses', ['open-cycle-form']);
  const edit = document.createElement('button'); edit.className = 'secondary-button'; edit.textContent = 'Editar mês aberto'; edit.onclick = () => openCycleEditor(activeCycle()); months.prepend(edit);
  toolbar('tarefas', 'Minhas tarefas', ['open-task-form']);
  toolbar('biblioteca', 'Meus estudos', ['open-learning-form']);
  toolbar('notas', 'Meu caderno', ['open-note-form']);
  toolbar('autocuidado', 'Meu cuidado', ['care-new-goal']);
  toolbar('noticias', 'Notícias', ['refresh-news-page']);
  $('#habits-pending-only').onchange = renderHabits;
  $('#task-search').oninput = () => { renderPlanner(); renderKanban(); };
  const actionable = document.createElement('option'); actionable.value = 'actionable'; actionable.textContent = 'Para agora'; $('#task-period').append(actionable);
  $('#cycle-search').oninput = filterCycleCards;
  $('#finance-search').oninput = filterFinanceRows;
  const billFilter = document.createElement('select'); billFilter.id = 'bill-status-filter'; billFilter.setAttribute('aria-label', 'Filtrar situação das contas');
  billFilter.innerHTML = '<option value="all">Todas as contas</option><option value="pending">A pagar</option><option value="paid">Pagas</option><option value="skipped">Ignoradas</option>';
  billFilter.onchange = filterFinanceRows; $('#finance-bills-view .section-heading').append(billFilter);
  $('#home-start-focus').onclick = () => $('#today-start-focus').click();
  $('#today-add-task').onclick = () => { openTaskEditor(); $('#task-date-input').value = selectedTodayDate; $('#task-status-input').value = 'next'; };
  $('#focus-next-break').onclick = () => prepareFocusSession(5, 'break');
  $('#focus-next-work').onclick = () => prepareFocusSession(25, 'focus');
  // Retain the source of truth for duration when re-rendering after edits elsewhere.
  $$('.focus-presets button').forEach(button => button.onclick = () => prepareFocusSession(Number(button.dataset.minutes), button.dataset.minutes === '5' ? 'break' : 'focus'));
  ['progress-current', 'progress-total', 'learning-current-input', 'learning-total-input'].forEach(id => { $(`#${id}`).step = 'any'; });
  $('#notes-search').setAttribute('aria-label', 'Buscar notas');
  const skip = document.createElement('a'); skip.href = '#main-content'; skip.className = 'skip-link'; skip.textContent = 'Pular para o conteúdo';
  skip.onclick = event => { event.preventDefault(); $('#main-content').focus(); }; document.body.prepend(skip);
  const backlogTitle = $$('.column-head h3').find(heading => heading.textContent === 'Backlog');
  if (backlogTitle) backlogTitle.textContent = 'A fazer';
  $('#task-status-input option[value="backlog"]').textContent = 'A fazer';
  $('#capture-dialog .modal-hint').textContent = 'Vai para A fazer. Você decide a prioridade depois.';
  $('.wip').textContent = 'Até 2';
  const pause = document.createElement('button'); pause.type = 'button'; pause.className = 'text-button'; pause.textContent = 'Encerrar pausa';
  pause.onclick = () => { carePauseDeadline = 0; clearInterval(carePauseInterval); renderCare(); $('#care-pause').focus(); };
  $('#care-pause-panel .care-actions').append(pause);
  $('#care-open-notes').onclick = () => { setRoute('notas'); openNoteEditor(); };
  setupQuickNavigation();
}
function prepareFocusSession(minutes, mode) {
  if (timerRunning) { showToast('Pause a sessão antes de mudar sua duração.'); return; }
  if (timerSeconds > 0 && timerSeconds < timerPreset * 60 && !confirm('Substituir a sessão pausada? O tempo parcial não será registrado.')) return;
  $('#focus-duration').value = minutes; $('#focus-kind').value = mode;
  if (mode === 'focus') { state.settings.focusDuration = minutes; save(); }
  dispatchFocus({ action: 'configure', minutes, mode });
}
const QUICK_ACTIONS = [
  { id: 'new-task', label: 'Nova tarefa', detail: 'Criar com data, prioridade e próxima ação', keywords: 'criar adicionar tarefa todo' },
  { id: 'capture', label: 'Capturar ideia', detail: 'Vai direto para A fazer', keywords: 'anotar rapido lembrete inbox' },
  { id: 'habits', label: 'Editar e reordenar hábitos', detail: 'Hábitos do mês atual', keywords: 'habito ordem arrastar arquivar' },
  { id: 'focus', label: 'Começar um bloco de foco', detail: 'Inicia o timer com a duração escolhida', keywords: 'pomodoro timer concentrar' },
  { id: 'new-note', label: 'Nova nota', detail: 'Abrir o caderno', keywords: 'escrever caderno ideia' },
  { id: 'expense', label: 'Registrar gasto', detail: 'Conta ou Pix', keywords: 'financas despesa saida dinheiro pix pagar' },
  { id: 'income', label: 'Registrar entrada', detail: 'Pagamento ou extra', keywords: 'financas salario receita dinheiro' },
  { id: 'theme', label: 'Alternar modo claro/escuro', detail: 'Aparência', keywords: 'tema escuro claro dark light' },
  { id: 'backup', label: 'Baixar backup JSON', detail: 'Seus dados', keywords: 'exportar copia seguranca dados' }
];

// Pure lookup so it can be tested without a DOM; pages come from the sidebar.
function quickSearchResults(query = '', data = state, pages = []) {
  const text = String(query || '').trim();
  const results = [];
  const add = (type, items, limit) => items.slice(0, limit).forEach(item => results.push({ type, ...item }));
  add('action', QUICK_ACTIONS.filter(action => !text || matchesSearch(`${action.label} ${action.keywords}`, text)).map(({ id, label, detail }) => ({ id, label, detail })), text ? 4 : 3);
  add('page', pages.filter(page => !text || matchesSearch(`${page.label} ${page.id}`, text)).map(page => ({ id: page.id, label: page.label, detail: 'Página' })), 13);
  if (text.length < 2) return results;
  const tasks = (data.tasks || []).filter(task => matchesSearch(`${task.title} ${task.note} ${task.description}`, text))
    .sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done'));
  add('task', tasks.map(task => ({ id: task.id, label: task.title, detail: `Tarefa · ${STATUS[task.status] || 'A fazer'}${task.date ? ` · ${formatTaskDate(task.date)}` : ''}` })), 5);
  add('note', (data.notes || []).filter(note => matchesSearch(`${note.title} ${note.body} ${note.category}`, text)).map(note => ({ id: note.id, label: note.title, detail: `Nota · ${note.category}` })), 4);
  add('study', (data.learning || []).filter(item => matchesSearch(`${item.title} ${item.author} ${item.category}`, text)).map(item => ({ id: item.id, label: item.title, detail: `${item.type === 'course' ? 'Curso' : 'Leitura'} · ${progress(item.current, item.total)}%` })), 4);
  const cycle = data === state ? cycleForDay(DATE_KEY) : null;
  const habits = (data.habitDefinitions || []).filter(habit => habit.active !== false && (!cycle || habit.cycleId === cycle.id) && matchesSearch(`${habit.title} ${habit.cue}`, text));
  add('habit', habits.map(habit => ({ id: habit.id, label: habit.title, detail: `Hábito${habit.cue ? ` · ${habit.cue}` : ''}` })), 4);
  return results;
}

function runQuickResult(result) {
  const focusTitle = () => { $('#page-title').tabIndex = -1; $('#page-title').focus({ preventScroll: true }); };
  if (result.type === 'page') { setRoute(result.id); focusTitle(); return; }
  if (result.type === 'task') { const task = state.tasks.find(item => item.id === result.id); setRoute('tarefas'); if (task) openTaskEditor(task); return; }
  if (result.type === 'note') { const note = state.notes.find(item => item.id === result.id); setRoute('notas'); if (note) openNoteEditor(note); return; }
  if (result.type === 'study') { const item = state.learning.find(entry => entry.id === result.id); setRoute('biblioteca'); if (item) openLearningEditor(item); return; }
  if (result.type === 'habit') { setTodayDate(DATE_KEY); setRoute('hoje'); return; }
  switch (result.id) {
    case 'new-task': openTaskEditor(); break;
    case 'capture': $('#open-capture').click(); break;
    case 'habits': setTodayDate(DATE_KEY); setRoute('hoje'); $('#open-habit-manager').click(); break;
    case 'focus': setRoute('foco'); if (!timerRunning && timerSeconds > 0) setTimerRunning(true); $('#timer-start').focus(); break;
    case 'new-note': setRoute('notas'); openNoteEditor(); break;
    case 'expense': setRoute('financas'); openFinanceEditor('', 'expense'); break;
    case 'income': setRoute('financas'); openFinanceEditor('', 'income'); break;
    case 'theme': $('#theme-toggle').click(); break;
    case 'backup': exportCurrentState(); break;
  }
}

function setupQuickNavigation() {
  const button = document.createElement('button'); button.className = 'secondary-button quick-nav-button'; button.id = 'open-quick-nav'; button.innerHTML = 'Buscar… <kbd>Ctrl K</kbd>'; button.title = 'Buscar páginas, tarefas, notas, estudos e ações (Ctrl+K)';
  $('.topbar-actions').prepend(button);
  const dialog = document.createElement('dialog'); dialog.className = 'modal quick-nav'; dialog.setAttribute('aria-label', 'Busca rápida');
  dialog.innerHTML = '<form method="dialog" class="quick-nav-header"><label>Buscar no MindFlow<input type="search" id="quick-nav-search" placeholder="Página, tarefa, nota, estudo ou ação…" autocomplete="off"></label><button class="icon-button" aria-label="Fechar busca">×</button></form><div id="quick-nav-results" role="list"></div><p class="support-note">↑ ↓ para escolher · Enter para abrir · Esc para fechar</p>';
  document.body.append(dialog);
  const input = $('#quick-nav-search');
  const groups = { action: 'Ações rápidas', page: 'Páginas', task: 'Tarefas', note: 'Notas', study: 'Estudos', habit: 'Hábitos de hoje' };
  const render = () => {
    const pages = $$('.nav-item').map(item => ({ id: item.dataset.route, label: item.textContent.trim() }));
    const results = quickSearchResults(input.value, state, pages);
    const target = $('#quick-nav-results');
    target.replaceChildren();
    let group = '';
    results.forEach(result => {
      if (result.type !== group) {
        group = result.type;
        const heading = document.createElement('p'); heading.className = 'quick-nav-group'; heading.textContent = groups[group]; target.append(heading);
      }
      const item = document.createElement('button'); item.type = 'button'; item.className = 'quick-nav-result'; item.setAttribute('role', 'listitem');
      const label = document.createElement('strong'); label.textContent = result.label;
      const detail = document.createElement('small'); detail.textContent = result.detail;
      item.append(label, detail);
      item.onclick = () => { dialog.close(); runQuickResult(result); };
      target.append(item);
    });
    if (!results.length) target.textContent = 'Nada encontrado. Tente outra palavra.';
  };
  button.onclick = () => { input.value = ''; render(); dialog.showModal(); input.focus(); };
  input.oninput = render;
  input.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); $('#quick-nav-results button')?.click(); } };
  dialog.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const stops = [input, ...$$('#quick-nav-results button')];
    const index = stops.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    stops[Math.max(0, Math.min(stops.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
  document.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) { event.preventDefault(); button.click(); } });
}
setInterval(() => refreshVisibleNews(true), 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => refreshVisibleNews(false));
