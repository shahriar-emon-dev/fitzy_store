// Finance Service - Supabase Implementation
// Business logic for financial management, accounting, and reports
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type TransactionType = 'INCOME' | 'EXPENSE' | 'REFUND' | 'ADJUSTMENT';
export type EntryStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface TransactionFilters {
  search?: string;
  type?: TransactionType;
  status?: EntryStatus;
  accountId?: string;
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

// ==================== Accounts ====================

export async function getAccounts() {
  const { data, error } = await supabaseAdmin
    .from('accounts')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAccountById(accountId: string) {
  const { data, error } = await supabaseAdmin
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (error) throw error;
  return data;
}

export async function createAccount(data: {
  name: string;
  type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE';
  code?: string;
  description?: string;
  openingBalance?: number;
}) {
  const { data: account, error } = await supabaseAdmin
    .from('accounts')
    .insert({
      name: data.name,
      type: data.type,
      code: data.code,
      description: data.description,
      balance: data.openingBalance || 0,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return account;
}

export async function updateAccountBalance(accountId: string, amount: number) {
  const { error } = await supabaseAdmin.rpc('update_account_balance', {
    account_id: accountId,
    amount,
  });

  if (error) throw error;
}

// ==================== Transactions ====================

export async function getTransactions(filters: TransactionFilters = {}) {
  const {
    search,
    type,
    status,
    accountId,
    categoryId,
    dateFrom,
    dateTo,
    page = 1,
    limit = 20,
  } = filters;

  let query = supabaseAdmin
    .from('financial_transactions')
    .select(`
      *,
      account:accounts(id, name, code),
      category:expense_categories(id, name),
      approved_by:users(id, name)
    `, { count: 'exact' });

  if (search) {
    query = query.or(`reference.ilike.%${search}%,description.ilike.%${search}%`);
  }
  if (type) query = query.eq('type', type);
  if (status) query = query.eq('status', status);
  if (accountId) query = query.eq('account_id', accountId);
  if (categoryId) query = query.eq('category_id', categoryId);
  if (dateFrom) query = query.gte('transaction_date', dateFrom);
  if (dateTo) query = query.lte('transaction_date', dateTo);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('transaction_date', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function createTransaction(data: {
  type: TransactionType;
  accountId: string;
  amount: number;
  description: string;
  reference?: string;
  categoryId?: string;
  transactionDate?: string;
  attachments?: string[];
  orderId?: string;
}) {
  const reference = data.reference || `TXN${Date.now().toString(36).toUpperCase()}`;

  const { data: transaction, error } = await supabaseAdmin
    .from('financial_transactions')
    .insert({
      type: data.type,
      account_id: data.accountId,
      amount: data.amount,
      description: data.description,
      reference,
      category_id: data.categoryId,
      transaction_date: data.transactionDate || new Date().toISOString(),
      attachments: data.attachments,
      order_id: data.orderId,
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) throw error;
  return transaction;
}

export async function approveTransaction(transactionId: string, approverId: string) {
  // Get transaction
  const { data: transaction } = await supabaseAdmin
    .from('financial_transactions')
    .select('*')
    .eq('id', transactionId)
    .single();

  if (!transaction) throw new Error('Transaction not found');

  // Update status
  const { data: updated, error } = await supabaseAdmin
    .from('financial_transactions')
    .update({
      status: 'APPROVED',
      approved_by: approverId,
      approved_at: new Date().toISOString(),
    })
    .eq('id', transactionId)
    .select()
    .single();

  if (error) throw error;

  // Update account balance
  const multiplier = transaction.type === 'INCOME' ? 1 : -1;
  await updateAccountBalance(transaction.account_id, transaction.amount * multiplier);

  return updated;
}

export async function rejectTransaction(transactionId: string, reason: string) {
  const { data: transaction, error } = await supabaseAdmin
    .from('financial_transactions')
    .update({
      status: 'REJECTED',
      notes: reason,
    })
    .eq('id', transactionId)
    .select()
    .single();

  if (error) throw error;
  return transaction;
}

// ==================== Expense Categories ====================

export async function getExpenseCategories() {
  const { data, error } = await supabaseAdmin
    .from('expense_categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function createExpenseCategory(data: { name: string; description?: string }) {
  const { data: category, error } = await supabaseAdmin
    .from('expense_categories')
    .insert({
      name: data.name,
      description: data.description,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return category;
}

// ==================== Income Entries ====================

export async function recordIncomeFromOrder(
  orderId: string,
  amount: number,
  accountId: string
) {
  return createTransaction({
    type: 'INCOME',
    accountId,
    amount,
    description: `Order payment received`,
    orderId,
  });
}

export async function recordRefund(
  orderId: string,
  amount: number,
  accountId: string,
  reason: string
) {
  return createTransaction({
    type: 'REFUND',
    accountId,
    amount,
    description: `Refund: ${reason}`,
    orderId,
  });
}

// ==================== Expenses ====================

export async function recordExpense(data: {
  accountId: string;
  categoryId: string;
  amount: number;
  description: string;
  transactionDate?: string;
  attachments?: string[];
  vendorName?: string;
  invoiceNumber?: string;
}) {
  return createTransaction({
    type: 'EXPENSE',
    accountId: data.accountId,
    categoryId: data.categoryId,
    amount: data.amount,
    description: data.description,
    reference: data.invoiceNumber,
    transactionDate: data.transactionDate,
    attachments: data.attachments,
  });
}

// ==================== Financial Reports ====================

export async function getProfitLossReport(startDate: string, endDate: string) {
  // Get income
  const { data: incomeData } = await supabaseAdmin
    .from('financial_transactions')
    .select('amount')
    .eq('type', 'INCOME')
    .eq('status', 'APPROVED')
    .gte('transaction_date', startDate)
    .lte('transaction_date', endDate);

  const totalIncome = (incomeData || []).reduce((sum: number, t: { amount: number }) => sum + t.amount, 0);

  // Get expenses by category
  const { data: expenseData } = await supabaseAdmin
    .from('financial_transactions')
    .select(`
      amount,
      category:expense_categories(name)
    `)
    .eq('type', 'EXPENSE')
    .eq('status', 'APPROVED')
    .gte('transaction_date', startDate)
    .lte('transaction_date', endDate);

  const expensesByCategory: Record<string, number> = {};
  let totalExpenses = 0;

  (expenseData || []).forEach((t: { amount: number; category: { name: string } | null }) => {
    const categoryName = (t.category as any)?.name || 'Uncategorized';
    expensesByCategory[categoryName] = (expensesByCategory[categoryName] || 0) + t.amount;
    totalExpenses += t.amount;
  });

  // Get refunds
  const { data: refundData } = await supabaseAdmin
    .from('financial_transactions')
    .select('amount')
    .eq('type', 'REFUND')
    .eq('status', 'APPROVED')
    .gte('transaction_date', startDate)
    .lte('transaction_date', endDate);

  const totalRefunds = (refundData || []).reduce((sum: number, t: { amount: number }) => sum + t.amount, 0);

  const netIncome = totalIncome - totalRefunds;
  const netProfit = netIncome - totalExpenses;

  return {
    period: { startDate, endDate },
    income: {
      gross: totalIncome,
      refunds: totalRefunds,
      net: netIncome,
    },
    expenses: {
      total: totalExpenses,
      byCategory: expensesByCategory,
    },
    netProfit,
    profitMargin: netIncome > 0 ? (netProfit / netIncome) * 100 : 0,
  };
}

export async function getCashFlowReport(startDate: string, endDate: string) {
  // Get all approved transactions grouped by date
  const { data: transactions } = await supabaseAdmin
    .from('financial_transactions')
    .select('type, amount, transaction_date')
    .eq('status', 'APPROVED')
    .gte('transaction_date', startDate)
    .lte('transaction_date', endDate)
    .order('transaction_date', { ascending: true });

  // Group by date
  const dailyCashFlow: Record<string, { inflow: number; outflow: number; net: number }> = {};

  (transactions || []).forEach((t: { type: string; amount: number; transaction_date: string }) => {
    const date = t.transaction_date.split('T')[0];
    if (!dailyCashFlow[date]) {
      dailyCashFlow[date] = { inflow: 0, outflow: 0, net: 0 };
    }

    if (t.type === 'INCOME') {
      dailyCashFlow[date].inflow += t.amount;
      dailyCashFlow[date].net += t.amount;
    } else {
      dailyCashFlow[date].outflow += t.amount;
      dailyCashFlow[date].net -= t.amount;
    }
  });

  // Calculate totals
  let totalInflow = 0;
  let totalOutflow = 0;

  Object.values(dailyCashFlow).forEach(day => {
    totalInflow += day.inflow;
    totalOutflow += day.outflow;
  });

  return {
    period: { startDate, endDate },
    daily: dailyCashFlow,
    summary: {
      totalInflow,
      totalOutflow,
      netCashFlow: totalInflow - totalOutflow,
    },
  };
}

export async function getAccountBalances() {
  const { data, error } = await supabaseAdmin
    .from('accounts')
    .select('id, name, type, balance')
    .eq('is_active', true)
    .order('type', { ascending: true });

  if (error) throw error;

  // Group by type
  const byType: Record<string, { accounts: any[]; total: number }> = {};

  (data || []).forEach((account: { id: string; name: string; type: string; balance: number }) => {
    if (!byType[account.type]) {
      byType[account.type] = { accounts: [], total: 0 };
    }
    byType[account.type].accounts.push(account);
    byType[account.type].total += account.balance;
  });

  return byType;
}

// ==================== Reconciliation ====================

export async function getPendingReconciliations() {
  const { data, error } = await supabaseAdmin
    .from('financial_transactions')
    .select(`
      *,
      account:accounts(id, name)
    `)
    .eq('status', 'PENDING')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function reconcileTransaction(
  transactionId: string,
  bankReference: string,
  approverId: string
) {
  const { data, error } = await supabaseAdmin
    .from('financial_transactions')
    .update({
      bank_reference: bankReference,
      reconciled_at: new Date().toISOString(),
    })
    .eq('id', transactionId)
    .select()
    .single();

  if (error) throw error;

  // Also approve if pending
  if (data.status === 'PENDING') {
    return approveTransaction(transactionId, approverId);
  }

  return data;
}

// ==================== Finance Dashboard ====================

export async function getFinanceDashboard() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  // This month's P&L
  const monthlyPL = await getProfitLossReport(
    startOfMonth.toISOString(),
    now.toISOString()
  );

  // YTD P&L
  const yearlyPL = await getProfitLossReport(
    startOfYear.toISOString(),
    now.toISOString()
  );

  // Account balances
  const balances = await getAccountBalances();

  // Pending approvals
  const { count: pendingCount } = await supabaseAdmin
    .from('financial_transactions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'PENDING');

  return {
    monthly: monthlyPL,
    yearly: yearlyPL,
    balances,
    pendingApprovals: pendingCount || 0,
  };
}
