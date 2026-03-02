// Notifications Service - Supabase Implementation
// Business logic for push notifications, alerts, and in-app messaging
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type NotificationType = 'ORDER' | 'PAYMENT' | 'SHIPPING' | 'SYSTEM' | 'MARKETING' | 'SUPPORT';
export type NotificationChannel = 'PUSH' | 'SMS' | 'EMAIL' | 'IN_APP';

export interface NotificationFilters {
  userId?: string;
  customerId?: string;
  type?: NotificationType;
  channel?: NotificationChannel;
  read?: boolean;
  page?: number;
  limit?: number;
}

// ==================== User Notifications (Admin) ====================

export async function getUserNotifications(
  userId: string,
  options: { unreadOnly?: boolean; limit?: number } = {}
) {
  const { unreadOnly = false, limit = 20 } = options;

  let query = supabaseAdmin
    .from('user_notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (unreadOnly) {
    query = query.is('read_at', null);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getUnreadCount(userId: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('user_notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .is('read_at', null);

  if (error) throw error;
  return count || 0;
}

export async function createUserNotification(data: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  metadata?: any;
}) {
  const { data: notification, error } = await supabaseAdmin
    .from('user_notifications')
    .insert({
      user_id: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link,
      metadata: data.metadata,
    })
    .select()
    .single();

  if (error) throw error;
  return notification;
}

export async function markNotificationAsRead(notificationId: string) {
  const { error } = await supabaseAdmin
    .from('user_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId);

  if (error) throw error;
}

export async function markAllNotificationsAsRead(userId: string) {
  const { error } = await supabaseAdmin
    .from('user_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .is('read_at', null);

  if (error) throw error;
}

export async function deleteNotification(notificationId: string) {
  const { error } = await supabaseAdmin
    .from('user_notifications')
    .delete()
    .eq('id', notificationId);

  if (error) throw error;
}

// ==================== Customer Notifications ====================

export async function getCustomerNotifications(
  customerId: string,
  options: { unreadOnly?: boolean; limit?: number } = {}
) {
  const { unreadOnly = false, limit = 20 } = options;

  let query = supabaseAdmin
    .from('customer_notifications')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (unreadOnly) {
    query = query.is('read_at', null);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function createCustomerNotification(data: {
  customerId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  orderId?: string;
}) {
  const { data: notification, error } = await supabaseAdmin
    .from('customer_notifications')
    .insert({
      customer_id: data.customerId,
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link,
      order_id: data.orderId,
    })
    .select()
    .single();

  if (error) throw error;
  return notification;
}

export async function markCustomerNotificationAsRead(notificationId: string) {
  const { error } = await supabaseAdmin
    .from('customer_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId);

  if (error) throw error;
}

// ==================== Push Subscriptions ====================

export async function savePushSubscription(data: {
  userId?: string;
  customerId?: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string;
}) {
  // Remove existing subscription with same endpoint
  await supabaseAdmin
    .from('push_subscriptions')
    .delete()
    .eq('endpoint', data.endpoint);

  const { data: subscription, error } = await supabaseAdmin
    .from('push_subscriptions')
    .insert({
      user_id: data.userId,
      customer_id: data.customerId,
      endpoint: data.endpoint,
      p256dh_key: data.keys.p256dh,
      auth_key: data.keys.auth,
      user_agent: data.userAgent,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return subscription;
}

export async function removePushSubscription(endpoint: string) {
  const { error } = await supabaseAdmin
    .from('push_subscriptions')
    .delete()
    .eq('endpoint', endpoint);

  if (error) throw error;
}

export async function getUserPushSubscriptions(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('push_subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true);

  if (error) throw error;
  return data;
}

export async function getCustomerPushSubscriptions(customerId: string) {
  const { data, error } = await supabaseAdmin
    .from('push_subscriptions')
    .select('*')
    .eq('customer_id', customerId)
    .eq('is_active', true);

  if (error) throw error;
  return data;
}

// ==================== Notification Triggers ====================

// Order status notifications
export async function notifyOrderStatusChange(
  orderId: string,
  customerId: string,
  newStatus: string,
  orderNumber: string
) {
  const statusMessages: Record<string, { title: string; message: string }> = {
    CONFIRMED: {
      title: 'Order Confirmed',
      message: `Your order #${orderNumber} has been confirmed`,
    },
    PROCESSING: {
      title: 'Order Processing',
      message: `Your order #${orderNumber} is being prepared`,
    },
    SHIPPED: {
      title: 'Order Shipped',
      message: `Your order #${orderNumber} has been shipped`,
    },
    OUT_FOR_DELIVERY: {
      title: 'Out for Delivery',
      message: `Your order #${orderNumber} is out for delivery`,
    },
    DELIVERED: {
      title: 'Order Delivered',
      message: `Your order #${orderNumber} has been delivered`,
    },
    CANCELLED: {
      title: 'Order Cancelled',
      message: `Your order #${orderNumber} has been cancelled`,
    },
  };

  const notification = statusMessages[newStatus];
  if (!notification) return;

  await createCustomerNotification({
    customerId,
    type: 'ORDER',
    title: notification.title,
    message: notification.message,
    link: `/orders/${orderId}`,
    orderId,
  });
}

// Payment notifications
export async function notifyPaymentReceived(
  customerId: string,
  orderId: string,
  orderNumber: string,
  amount: number
) {
  await createCustomerNotification({
    customerId,
    type: 'PAYMENT',
    title: 'Payment Received',
    message: `Payment of ৳${amount.toLocaleString()} received for order #${orderNumber}`,
    link: `/orders/${orderId}`,
    orderId,
  });
}

// Admin notifications
export async function notifyNewOrder(userIds: string[], orderNumber: string, amount: number) {
  for (const userId of userIds) {
    await createUserNotification({
      userId,
      type: 'ORDER',
      title: 'New Order',
      message: `New order #${orderNumber} - ৳${amount.toLocaleString()}`,
      link: `/admin/orders`,
    });
  }
}

export async function notifyLowStock(userIds: string[], productName: string, quantity: number) {
  for (const userId of userIds) {
    await createUserNotification({
      userId,
      type: 'SYSTEM',
      title: 'Low Stock Alert',
      message: `${productName} is low on stock (${quantity} remaining)`,
      link: `/admin/inventory`,
    });
  }
}

export async function notifyNewSupportTicket(userIds: string[], ticketNumber: string) {
  for (const userId of userIds) {
    await createUserNotification({
      userId,
      type: 'SUPPORT',
      title: 'New Support Ticket',
      message: `New support ticket #${ticketNumber}`,
      link: `/admin/support`,
    });
  }
}

// ==================== Bulk Notifications ====================

export async function sendBulkCustomerNotification(data: {
  customerIds: string[];
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}) {
  const notifications = data.customerIds.map(customerId => ({
    customer_id: customerId,
    type: data.type,
    title: data.title,
    message: data.message,
    link: data.link,
  }));

  const { error } = await supabaseAdmin
    .from('customer_notifications')
    .insert(notifications);

  if (error) throw error;

  return { sent: notifications.length };
}

export async function sendMarketingNotification(
  segmentFilter: { tags?: string[]; minOrders?: number; inactive_days?: number },
  notification: { title: string; message: string; link?: string }
) {
  // Build customer query based on segment
  let query = supabaseAdmin.from('customers').select('id').eq('status', 'ACTIVE');

  if (segmentFilter.minOrders) {
    query = query.gte('total_orders', segmentFilter.minOrders);
  }

  if (segmentFilter.inactive_days) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - segmentFilter.inactive_days);
    query = query.lt('last_order_at', cutoffDate.toISOString());
  }

  const { data: customers } = await query;
  if (!customers || customers.length === 0) {
    return { sent: 0 };
  }

  return sendBulkCustomerNotification({
    customerIds: customers.map((c: { id: string }) => c.id),
    type: 'MARKETING',
    title: notification.title,
    message: notification.message,
    link: notification.link,
  });
}

// ==================== Notification Settings ====================

export async function getNotificationSettings(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('notification_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;

  // Return defaults if no settings exist
  return data || {
    email_orders: true,
    email_payments: true,
    email_inventory: true,
    push_orders: true,
    push_support: true,
    sound_enabled: true,
  };
}

export async function updateNotificationSettings(
  userId: string,
  settings: Partial<{
    email_orders: boolean;
    email_payments: boolean;
    email_inventory: boolean;
    push_orders: boolean;
    push_support: boolean;
    sound_enabled: boolean;
  }>
) {
  const { data: existing } = await supabaseAdmin
    .from('notification_settings')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (existing) {
    const { error } = await supabaseAdmin
      .from('notification_settings')
      .update(settings)
      .eq('user_id', userId);

    if (error) throw error;
  } else {
    const { error } = await supabaseAdmin
      .from('notification_settings')
      .insert({
        user_id: userId,
        ...settings,
      });

    if (error) throw error;
  }
}

// ==================== Notification History ====================

export async function getNotificationHistory(filters: NotificationFilters = {}) {
  const { userId, customerId, type, channel, read, page = 1, limit = 50 } = filters;

  let query = supabaseAdmin
    .from('notification_logs')
    .select('*', { count: 'exact' });

  if (userId) query = query.eq('user_id', userId);
  if (customerId) query = query.eq('customer_id', customerId);
  if (type) query = query.eq('type', type);
  if (channel) query = query.eq('channel', channel);
  if (read !== undefined) {
    if (read) {
      query = query.not('read_at', 'is', null);
    } else {
      query = query.is('read_at', null);
    }
  }

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}
