// Messaging Service - Supabase Implementation
// Business logic for real-time messaging using Supabase Realtime
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';
import { getSupabase } from '@/lib/supabase/client';

export type MessageType = 'TEXT' | 'IMAGE' | 'FILE' | 'ORDER' | 'SYSTEM';
export type ConversationStatus = 'ACTIVE' | 'ARCHIVED' | 'BLOCKED';

export interface ConversationFilters {
  status?: ConversationStatus;
  customerId?: string;
  assigneeId?: string;
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}

// ==================== Conversations ====================

export async function getConversations(filters: ConversationFilters = {}) {
  const {
    status,
    customerId,
    assigneeId,
    unreadOnly,
    page = 1,
    limit = 20,
  } = filters;

  let query = supabaseAdmin
    .from('conversations')
    .select(`
      *,
      customer:customers(id, name, phone, email, avatar),
      assignee:users(id, name, email, avatar),
      messages:messages(count)
    `, { count: 'exact' });

  // Apply filters
  if (status) query = query.eq('status', status);
  if (customerId) query = query.eq('customer_id', customerId);
  if (assigneeId) query = query.eq('assigned_to', assigneeId);
  if (unreadOnly) query = query.gt('unread_count', 0);

  // Pagination
  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('last_message_at', { ascending: false, nullsFirst: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function getConversationById(conversationId: string) {
  const { data, error } = await supabaseAdmin
    .from('conversations')
    .select(`
      *,
      customer:customers(id, name, phone, email, avatar),
      assignee:users(id, name, email, avatar)
    `)
    .eq('id', conversationId)
    .single();

  if (error) throw error;
  return data;
}

export async function getOrCreateConversation(customerId: string) {
  // Check for existing active conversation
  const { data: existing } = await supabaseAdmin
    .from('conversations')
    .select('*')
    .eq('customer_id', customerId)
    .eq('status', 'ACTIVE')
    .single();

  if (existing) return existing;

  // Create new conversation
  const { data: conversation, error } = await supabaseAdmin
    .from('conversations')
    .insert({
      customer_id: customerId,
      status: 'ACTIVE',
      unread_count: 0,
    })
    .select()
    .single();

  if (error) throw error;
  return conversation;
}

export async function assignConversation(conversationId: string, assigneeId: string) {
  const { data, error } = await supabaseAdmin
    .from('conversations')
    .update({
      assigned_to: assigneeId,
    })
    .eq('id', conversationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function archiveConversation(conversationId: string) {
  const { data, error } = await supabaseAdmin
    .from('conversations')
    .update({
      status: 'ARCHIVED',
    })
    .eq('id', conversationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function blockConversation(conversationId: string) {
  const { data, error } = await supabaseAdmin
    .from('conversations')
    .update({
      status: 'BLOCKED',
    })
    .eq('id', conversationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function markConversationAsRead(conversationId: string) {
  const { error } = await supabaseAdmin
    .from('conversations')
    .update({
      unread_count: 0,
    })
    .eq('id', conversationId);

  if (error) throw error;

  // Mark all messages as read
  await supabaseAdmin
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .is('read_at', null);
}

// ==================== Messages ====================

export async function getMessages(
  conversationId: string,
  options: { page?: number; limit?: number } = {}
) {
  const { page = 1, limit = 50 } = options;
  const { from, to } = buildPaginationRange(page, limit);

  const { data, error, count } = await supabaseAdmin
    .from('messages')
    .select(`
      *,
      sender:users(id, name, avatar)
    `, { count: 'exact' })
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  // Reverse to show oldest first
  const messages = (data || []).reverse();
  return createPaginatedResponse(messages, count || 0, page, limit);
}

export async function sendMessage(data: {
  conversationId: string;
  senderId?: string;
  type?: MessageType;
  content: string;
  metadata?: any;
}) {
  const { data: message, error } = await supabaseAdmin
    .from('messages')
    .insert({
      conversation_id: data.conversationId,
      sender_id: data.senderId,
      type: data.type || 'TEXT',
      content: data.content,
      metadata: data.metadata,
    })
    .select(`
      *,
      sender:users(id, name, avatar)
    `)
    .single();

  if (error) throw error;

  // Update conversation last message
  await supabaseAdmin
    .from('conversations')
    .update({
      last_message: data.content.substring(0, 100),
      last_message_at: new Date().toISOString(),
      unread_count: supabaseAdmin.rpc('increment_unread_count', {
        conv_id: data.conversationId,
      }),
    })
    .eq('id', data.conversationId);

  return message;
}

export async function sendSystemMessage(conversationId: string, content: string, metadata?: any) {
  return sendMessage({
    conversationId,
    type: 'SYSTEM',
    content,
    metadata,
  });
}

export async function sendOrderMessage(
  conversationId: string,
  orderId: string,
  content: string
) {
  return sendMessage({
    conversationId,
    type: 'ORDER',
    content,
    metadata: { order_id: orderId },
  });
}

// ==================== Real-time Subscriptions ====================

export function subscribeToConversation(
  conversationId: string,
  onMessage: (message: any) => void
) {
  const supabase = getSupabase();

  const channel = supabase
    .channel(`conversation:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        onMessage(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToConversationList(
  onUpdate: (conversation: any) => void
) {
  const supabase = getSupabase();

  const channel = supabase
    .channel('conversations')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'conversations',
      },
      (payload) => {
        onUpdate(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ==================== Quick Replies ====================

export async function getQuickReplies() {
  const { data, error } = await supabaseAdmin
    .from('quick_replies')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data;
}

export async function createQuickReply(data: {
  title: string;
  content: string;
  shortcut?: string;
}) {
  const { data: reply, error } = await supabaseAdmin
    .from('quick_replies')
    .insert({
      title: data.title,
      content: data.content,
      shortcut: data.shortcut,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return reply;
}

// ==================== Message Templates ====================

export async function getMessageTemplates(category?: string) {
  let query = supabaseAdmin
    .from('message_templates')
    .select('*')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function renderMessageTemplate(
  templateId: string,
  variables: Record<string, string>
): Promise<string> {
  const { data: template } = await supabaseAdmin
    .from('message_templates')
    .select('content')
    .eq('id', templateId)
    .single();

  if (!template) throw new Error('Template not found');

  let content = template.content;
  for (const [key, value] of Object.entries(variables)) {
    content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }

  return content;
}

// ==================== Messaging Stats ====================

export async function getMessagingStats(dateFrom?: string, dateTo?: string) {
  const now = new Date();
  const startDate = dateFrom || new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endDate = dateTo || now.toISOString();

  // Total conversations
  const { count: totalConversations } = await supabaseAdmin
    .from('conversations')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  // Active conversations
  const { count: activeConversations } = await supabaseAdmin
    .from('conversations')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ACTIVE');

  // Total messages
  const { count: totalMessages } = await supabaseAdmin
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  // Unread count
  const { data: unreadData } = await supabaseAdmin
    .from('conversations')
    .select('unread_count')
    .gt('unread_count', 0);

  const totalUnread = (unreadData || []).reduce((sum: number, c: { unread_count: number }) => sum + c.unread_count, 0);

  return {
    totalConversations: totalConversations || 0,
    activeConversations: activeConversations || 0,
    totalMessages: totalMessages || 0,
    totalUnread,
  };
}
