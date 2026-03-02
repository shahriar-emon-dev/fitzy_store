// Support Service - Supabase Implementation
// Business logic for customer support tickets
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface TicketFilters {
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: string;
  assigneeId?: string;
  customerId?: string;
  orderId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

// ==================== Tickets ====================

export async function getTickets(filters: TicketFilters = {}) {
  const {
    search,
    status,
    priority,
    category,
    assigneeId,
    customerId,
    orderId,
    dateFrom,
    dateTo,
    page = 1,
    limit = 20,
  } = filters;

  let query = supabaseAdmin
    .from('support_tickets')
    .select(`
      *,
      customer:customers(id, name, phone, email),
      assignee:users(id, name, email),
      order:orders(id, order_number),
      messages:support_messages(count)
    `, { count: 'exact' });

  // Apply filters
  if (search) {
    query = query.or(`number.ilike.%${search}%,subject.ilike.%${search}%`);
  }
  if (status) query = query.eq('status', status);
  if (priority) query = query.eq('priority', priority);
  if (category) query = query.eq('category', category);
  if (assigneeId) query = query.eq('assigned_to', assigneeId);
  if (customerId) query = query.eq('customer_id', customerId);
  if (orderId) query = query.eq('order_id', orderId);
  if (dateFrom) query = query.gte('created_at', dateFrom);
  if (dateTo) query = query.lte('created_at', dateTo);

  // Pagination
  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function getTicketById(ticketId: string) {
  const { data, error } = await supabaseAdmin
    .from('support_tickets')
    .select(`
      *,
      customer:customers(id, name, phone, email),
      assignee:users(id, name, email, avatar),
      order:orders(id, order_number, total_amount, status),
      messages:support_messages(
        *,
        sender:users(id, name, avatar)
      )
    `)
    .eq('id', ticketId)
    .single();

  if (error) throw error;
  return data;
}

export async function createTicket(data: {
  customerId?: string;
  orderId?: string;
  category: string;
  subject: string;
  description: string;
  priority?: TicketPriority;
  attachments?: string[];
}) {
  // Generate ticket number
  const ticketNumber = `TKT${Date.now().toString(36).toUpperCase()}`;

  const { data: ticket, error } = await supabaseAdmin
    .from('support_tickets')
    .insert({
      number: ticketNumber,
      customer_id: data.customerId,
      order_id: data.orderId,
      category: data.category,
      subject: data.subject,
      description: data.description,
      priority: data.priority || 'MEDIUM',
      status: 'OPEN',
      attachments: data.attachments,
    })
    .select()
    .single();

  if (error) throw error;
  return ticket;
}

export async function updateTicket(
  ticketId: string,
  data: {
    status?: TicketStatus;
    priority?: TicketPriority;
    category?: string;
    subject?: string;
    assignedTo?: string | null;
  }
) {
  const updateData: any = {};
  if (data.status) {
    updateData.status = data.status;
    if (data.status === 'RESOLVED' || data.status === 'CLOSED') {
      updateData.resolved_at = new Date().toISOString();
    }
  }
  if (data.priority) updateData.priority = data.priority;
  if (data.category) updateData.category = data.category;
  if (data.subject) updateData.subject = data.subject;
  if (data.assignedTo !== undefined) updateData.assigned_to = data.assignedTo;

  const { data: ticket, error } = await supabaseAdmin
    .from('support_tickets')
    .update(updateData)
    .eq('id', ticketId)
    .select()
    .single();

  if (error) throw error;
  return ticket;
}

export async function assignTicket(ticketId: string, assigneeId: string) {
  return updateTicket(ticketId, {
    assignedTo: assigneeId,
    status: 'IN_PROGRESS',
  });
}

export async function closeTicket(ticketId: string, resolution?: string) {
  const { data: ticket, error } = await supabaseAdmin
    .from('support_tickets')
    .update({
      status: 'CLOSED',
      resolved_at: new Date().toISOString(),
      internal_notes: resolution ? `Resolution: ${resolution}` : undefined,
    })
    .eq('id', ticketId)
    .select()
    .single();

  if (error) throw error;
  return ticket;
}

// ==================== Ticket Messages ====================

export async function getTicketMessages(ticketId: string) {
  const { data, error } = await supabaseAdmin
    .from('support_messages')
    .select(`
      *,
      sender:users(id, name, avatar)
    `)
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function addTicketMessage(
  ticketId: string,
  senderId: string | null,
  message: string,
  isInternal: boolean = false,
  attachments?: string[]
) {
  const { data: newMessage, error } = await supabaseAdmin
    .from('support_messages')
    .insert({
      ticket_id: ticketId,
      sender_id: senderId,
      message,
      is_internal: isInternal,
      attachments,
    })
    .select(`
      *,
      sender:users(id, name, avatar)
    `)
    .single();

  if (error) throw error;

  // Update ticket status if customer replied
  if (!senderId && !isInternal) {
    await supabaseAdmin
      .from('support_tickets')
      .update({ status: 'OPEN' })
      .eq('id', ticketId);
  }

  return newMessage;
}

// ==================== Canned Responses ====================

export async function getCannedResponses(category?: string) {
  let query = supabaseAdmin
    .from('canned_responses')
    .select('*')
    .eq('is_active', true)
    .order('title', { ascending: true });

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function createCannedResponse(data: {
  title: string;
  content: string;
  category?: string;
}) {
  const { data: response, error } = await supabaseAdmin
    .from('canned_responses')
    .insert({
      title: data.title,
      content: data.content,
      category: data.category,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return response;
}

// ==================== Support Metrics ====================

export async function getSupportMetrics(dateFrom?: string, dateTo?: string) {
  const now = new Date();
  const startDate = dateFrom || new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endDate = dateTo || now.toISOString();

  // Get ticket counts by status
  const { data: statusCounts } = await supabaseAdmin
    .from('support_tickets')
    .select('status')
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  const byStatus = (statusCounts || []).reduce((acc: any, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  // Get priority distribution
  const { data: priorityCounts } = await supabaseAdmin
    .from('support_tickets')
    .select('priority')
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  const byPriority = (priorityCounts || []).reduce((acc: any, t) => {
    acc[t.priority] = (acc[t.priority] || 0) + 1;
    return acc;
  }, {});

  // Get category distribution
  const { data: categoryCounts } = await supabaseAdmin
    .from('support_tickets')
    .select('category')
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  const byCategory = (categoryCounts || []).reduce((acc: any, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {});

  // Calculate average resolution time
  const { data: resolvedTickets } = await supabaseAdmin
    .from('support_tickets')
    .select('created_at, resolved_at')
    .not('resolved_at', 'is', null)
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  let avgResolutionMinutes = 0;
  if (resolvedTickets && resolvedTickets.length > 0) {
    const totalMinutes = resolvedTickets.reduce((sum, t) => {
      const created = new Date(t.created_at).getTime();
      const resolved = new Date(t.resolved_at!).getTime();
      return sum + (resolved - created) / (1000 * 60);
    }, 0);
    avgResolutionMinutes = Math.round(totalMinutes / resolvedTickets.length);
  }

  return {
    total: statusCounts?.length || 0,
    byStatus,
    byPriority,
    byCategory,
    avgResolutionMinutes,
    avgResolutionHours: Math.round(avgResolutionMinutes / 60),
  };
}
