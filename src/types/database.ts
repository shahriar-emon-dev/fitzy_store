// Supabase Database Types
// This file contains TypeScript types for the Supabase database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      // Users & Auth
      users: {
        Row: {
          id: string;
          email: string | null;
          phone: string | null;
          name: string;
          password: string | null;
          avatar_url: string | null;
          status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
          is_admin: boolean;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          email?: string | null;
          phone?: string | null;
          name: string;
          password?: string | null;
          avatar_url?: string | null;
          status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
          is_admin?: boolean;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          email?: string | null;
          phone?: string | null;
          name?: string;
          password?: string | null;
          avatar_url?: string | null;
          status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
          is_admin?: boolean;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
      };

      roles: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          permissions: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          permissions?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          permissions?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      user_roles: {
        Row: {
          id: string;
          user_id: string;
          role_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          role_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          role_id?: string;
          created_at?: string;
        };
      };

      sessions: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          ip_address: string | null;
          user_agent: string | null;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          token: string;
          ip_address?: string | null;
          user_agent?: string | null;
          expires_at: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          token?: string;
          ip_address?: string | null;
          user_agent?: string | null;
          expires_at?: string;
          created_at?: string;
        };
      };

      // Customers
      customers: {
        Row: {
          id: string;
          auth_user_id: string | null;
          name: string;
          phone: string;
          email: string | null;
          address: string | null;
          tags: string[] | null;
          status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
          risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'BLACKLISTED';
          total_spent: number;
          order_count: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          auth_user_id?: string | null;
          name: string;
          phone: string;
          email?: string | null;
          address?: string | null;
          tags?: string[] | null;
          status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
          risk_level?: 'LOW' | 'MEDIUM' | 'HIGH' | 'BLACKLISTED';
          total_spent?: number;
          order_count?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          auth_user_id?: string | null;
          name?: string;
          phone?: string;
          email?: string | null;
          address?: string | null;
          tags?: string[] | null;
          status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
          risk_level?: 'LOW' | 'MEDIUM' | 'HIGH' | 'BLACKLISTED';
          total_spent?: number;
          order_count?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
      };

      customer_addresses: {
        Row: {
          id: string;
          customer_id: string;
          label: string | null;
          name: string;
          phone: string;
          address: string;
          area: string;
          city: string;
          zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
          postal_code: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          label?: string | null;
          name: string;
          phone: string;
          address: string;
          area: string;
          city: string;
          zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
          postal_code?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          label?: string | null;
          name?: string;
          phone?: string;
          address?: string;
          area?: string;
          city?: string;
          zone?: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
          postal_code?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      customer_tags: {
        Row: {
          id: string;
          customer_id: string;
          tag: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          tag: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          tag?: string;
          created_at?: string;
        };
      };

      customer_notes: {
        Row: {
          id: string;
          customer_id: string;
          note: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          note: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          note?: string;
          created_by?: string | null;
          created_at?: string;
        };
      };

      // Products
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          sku: string | null;
          description: string | null;
          short_description: string | null;
          category_id: string | null;
          brand_id: string | null;
          cost_price: number;
          selling_price: number;
          compare_at_price: number | null;
          status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
          is_featured: boolean;
          meta_title: string | null;
          meta_description: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          sku?: string | null;
          description?: string | null;
          short_description?: string | null;
          category_id?: string | null;
          brand_id?: string | null;
          cost_price: number;
          selling_price: number;
          compare_at_price?: number | null;
          status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
          is_featured?: boolean;
          meta_title?: string | null;
          meta_description?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          sku?: string | null;
          description?: string | null;
          short_description?: string | null;
          category_id?: string | null;
          brand_id?: string | null;
          cost_price?: number;
          selling_price?: number;
          compare_at_price?: number | null;
          status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
          is_featured?: boolean;
          meta_title?: string | null;
          meta_description?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
      };

      product_variants: {
        Row: {
          id: string;
          product_id: string;
          name: string;
          sku: string | null;
          cost_price: number;
          selling_price: number;
          compare_at_price: number | null;
          weight: number | null;
          barcode: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          name: string;
          sku?: string | null;
          cost_price: number;
          selling_price: number;
          compare_at_price?: number | null;
          weight?: number | null;
          barcode?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          name?: string;
          sku?: string | null;
          cost_price?: number;
          selling_price?: number;
          compare_at_price?: number | null;
          weight?: number | null;
          barcode?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          alt: string | null;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          alt?: string | null;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          url?: string;
          alt?: string | null;
          position?: number;
          created_at?: string;
        };
      };

      product_attributes: {
        Row: {
          id: string;
          product_id: string;
          name: string;
          value: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          name: string;
          value: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          name?: string;
          value?: string;
          created_at?: string;
        };
      };

      // Categories & Brands
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          parent_id: string | null;
          image_url: string | null;
          position: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          parent_id?: string | null;
          image_url?: string | null;
          position?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          parent_id?: string | null;
          image_url?: string | null;
          position?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      brands: {
        Row: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          logo_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          logo_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      collections: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Orders
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_id: string | null;
          guest_name: string | null;
          guest_phone: string | null;
          guest_email: string | null;
          status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RTO' | 'REFUNDED';
          subtotal: number;
          discount: number;
          shipping_cost: number;
          tax: number;
          total: number;
          paid_amount: number;
          payment_status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
          payment_method: string | null;
          customer_note: string | null;
          admin_note: string | null;
          is_flagged: boolean;
          flag_reason: string | null;
          source: 'STOREFRONT' | 'POS' | 'ADMIN' | 'FACEBOOK' | 'MESSENGER';
          coupon_code: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          order_number: string;
          customer_id?: string | null;
          guest_name?: string | null;
          guest_phone?: string | null;
          guest_email?: string | null;
          status?: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RTO' | 'REFUNDED';
          subtotal: number;
          discount?: number;
          shipping_cost?: number;
          tax?: number;
          total: number;
          paid_amount?: number;
          payment_status?: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
          payment_method?: string | null;
          customer_note?: string | null;
          admin_note?: string | null;
          is_flagged?: boolean;
          flag_reason?: string | null;
          source?: 'STOREFRONT' | 'POS' | 'ADMIN' | 'FACEBOOK' | 'MESSENGER';
          coupon_code?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          order_number?: string;
          customer_id?: string | null;
          guest_name?: string | null;
          guest_phone?: string | null;
          guest_email?: string | null;
          status?: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RTO' | 'REFUNDED';
          subtotal?: number;
          discount?: number;
          shipping_cost?: number;
          tax?: number;
          total?: number;
          paid_amount?: number;
          payment_status?: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
          payment_method?: string | null;
          customer_note?: string | null;
          admin_note?: string | null;
          is_flagged?: boolean;
          flag_reason?: string | null;
          source?: 'STOREFRONT' | 'POS' | 'ADMIN' | 'FACEBOOK' | 'MESSENGER';
          coupon_code?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
      };

      order_items: {
        Row: {
          id: string;
          order_id: string;
          variant_id: string;
          product_name: string;
          variant_name: string;
          sku: string | null;
          quantity: number;
          unit_price: number;
          cost_price: number;
          discount: number;
          total: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          variant_id: string;
          product_name: string;
          variant_name: string;
          sku?: string | null;
          quantity: number;
          unit_price: number;
          cost_price: number;
          discount?: number;
          total: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          variant_id?: string;
          product_name?: string;
          variant_name?: string;
          sku?: string | null;
          quantity?: number;
          unit_price?: number;
          cost_price?: number;
          discount?: number;
          total?: number;
          created_at?: string;
        };
      };

      order_addresses: {
        Row: {
          id: string;
          order_id: string;
          name: string;
          phone: string;
          address: string;
          area: string;
          city: string;
          zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
          postal_code: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          name: string;
          phone: string;
          address: string;
          area: string;
          city: string;
          zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
          postal_code?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          name?: string;
          phone?: string;
          address?: string;
          area?: string;
          city?: string;
          zone?: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
          postal_code?: string | null;
          created_at?: string;
        };
      };

      order_timeline: {
        Row: {
          id: string;
          order_id: string;
          status: string;
          note: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          status: string;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          status?: string;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };

      // Inventory
      warehouses: {
        Row: {
          id: string;
          name: string;
          address: string | null;
          is_default: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          address?: string | null;
          is_default?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          address?: string | null;
          is_default?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      stock_items: {
        Row: {
          id: string;
          variant_id: string;
          warehouse_id: string;
          quantity: number;
          reserved_qty: number;
          low_stock_threshold: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          variant_id: string;
          warehouse_id: string;
          quantity?: number;
          reserved_qty?: number;
          low_stock_threshold?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          variant_id?: string;
          warehouse_id?: string;
          quantity?: number;
          reserved_qty?: number;
          low_stock_threshold?: number;
          created_at?: string;
          updated_at?: string;
        };
      };

      stock_ledger_entries: {
        Row: {
          id: string;
          variant_id: string;
          warehouse_id: string;
          type: 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'RETURN' | 'DAMAGE';
          quantity: number;
          reference: string | null;
          reference_id: string | null;
          note: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          variant_id: string;
          warehouse_id: string;
          type: 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'RETURN' | 'DAMAGE';
          quantity: number;
          reference?: string | null;
          reference_id?: string | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          variant_id?: string;
          warehouse_id?: string;
          type?: 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'RETURN' | 'DAMAGE';
          quantity?: number;
          reference?: string | null;
          reference_id?: string | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };

      // Cart & Wishlist
      carts: {
        Row: {
          id: string;
          customer_id: string | null;
          session_id: string | null;
          items: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_id?: string | null;
          session_id?: string | null;
          items?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string | null;
          session_id?: string | null;
          items?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };

      cart_items: {
        Row: {
          id: string;
          cart_id: string;
          variant_id: string;
          quantity: number;
          unit_price: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cart_id: string;
          variant_id: string;
          quantity: number;
          unit_price: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cart_id?: string;
          variant_id?: string;
          quantity?: number;
          unit_price?: number;
          created_at?: string;
          updated_at?: string;
        };
      };

      wishlists: {
        Row: {
          id: string;
          customer_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          product_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          product_id?: string;
          created_at?: string;
        };
      };

      // Payments
      payments: {
        Row: {
          id: string;
          order_id: string;
          method: string;
          amount: number;
          transaction_id: string | null;
          status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
          gateway_response: Json | null;
          note: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          method: string;
          amount: number;
          transaction_id?: string | null;
          status?: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
          gateway_response?: Json | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          method?: string;
          amount?: number;
          transaction_id?: string | null;
          status?: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
          gateway_response?: Json | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Shipments
      shipments: {
        Row: {
          id: string;
          order_id: string;
          courier: string;
          tracking_number: string | null;
          consignment_id: string | null;
          status: string;
          estimated_delivery: string | null;
          shipped_at: string | null;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          courier: string;
          tracking_number?: string | null;
          consignment_id?: string | null;
          status?: string;
          estimated_delivery?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          courier?: string;
          tracking_number?: string | null;
          consignment_id?: string | null;
          status?: string;
          estimated_delivery?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Support Tickets
      support_tickets: {
        Row: {
          id: string;
          ticket_number: string;
          customer_id: string | null;
          order_id: string | null;
          type: 'ORDER_ISSUE' | 'PRODUCT_INQUIRY' | 'RETURN_REQUEST' | 'COMPLAINT' | 'GENERAL';
          subject: string;
          status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
          priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
          assigned_to: string | null;
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          ticket_number: string;
          customer_id?: string | null;
          order_id?: string | null;
          type: 'ORDER_ISSUE' | 'PRODUCT_INQUIRY' | 'RETURN_REQUEST' | 'COMPLAINT' | 'GENERAL';
          subject: string;
          status?: 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
          priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
          assigned_to?: string | null;
          resolved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          ticket_number?: string;
          customer_id?: string | null;
          order_id?: string | null;
          type?: 'ORDER_ISSUE' | 'PRODUCT_INQUIRY' | 'RETURN_REQUEST' | 'COMPLAINT' | 'GENERAL';
          subject?: string;
          status?: 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
          priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
          assigned_to?: string | null;
          resolved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      ticket_messages: {
        Row: {
          id: string;
          ticket_id: string;
          sender_id: string | null;
          sender_type: 'CUSTOMER' | 'AGENT' | 'SYSTEM';
          message: string;
          attachments: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          sender_id?: string | null;
          sender_type: 'CUSTOMER' | 'AGENT' | 'SYSTEM';
          message: string;
          attachments?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          sender_id?: string | null;
          sender_type?: 'CUSTOMER' | 'AGENT' | 'SYSTEM';
          message?: string;
          attachments?: Json | null;
          created_at?: string;
        };
      };

      // Marketing
      coupons: {
        Row: {
          id: string;
          code: string;
          type: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
          value: number;
          min_order_amount: number | null;
          max_discount: number | null;
          usage_limit: number | null;
          used_count: number;
          starts_at: string;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          type: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
          value: number;
          min_order_amount?: number | null;
          max_discount?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          starts_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          type?: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
          value?: number;
          min_order_amount?: number | null;
          max_discount?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          starts_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      flash_sales: {
        Row: {
          id: string;
          name: string;
          starts_at: string;
          ends_at: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          starts_at: string;
          ends_at: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          starts_at?: string;
          ends_at?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      banners: {
        Row: {
          id: string;
          title: string;
          image_url: string;
          link_url: string | null;
          position: string;
          is_active: boolean;
          starts_at: string | null;
          ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          image_url: string;
          link_url?: string | null;
          position: string;
          is_active?: boolean;
          starts_at?: string | null;
          ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          image_url?: string;
          link_url?: string | null;
          position?: string;
          is_active?: boolean;
          starts_at?: string | null;
          ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Fraud Prevention
      blacklist: {
        Row: {
          id: string;
          type: 'PHONE' | 'EMAIL' | 'IP' | 'CUSTOMER_ID';
          value: string;
          reason: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: 'PHONE' | 'EMAIL' | 'IP' | 'CUSTOMER_ID';
          value: string;
          reason?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: 'PHONE' | 'EMAIL' | 'IP' | 'CUSTOMER_ID';
          value?: string;
          reason?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };

      fraud_rules: {
        Row: {
          id: string;
          name: string;
          conditions: Json;
          action: 'FLAG' | 'BLOCK' | 'REQUIRE_PREPAYMENT';
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          conditions: Json;
          action: 'FLAG' | 'BLOCK' | 'REQUIRE_PREPAYMENT';
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          conditions?: Json;
          action?: 'FLAG' | 'BLOCK' | 'REQUIRE_PREPAYMENT';
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      fraud_review_queue: {
        Row: {
          id: string;
          order_id: string;
          rule_id: string | null;
          risk_score: number;
          status: 'PENDING' | 'APPROVED' | 'REJECTED';
          reviewed_by: string | null;
          reviewed_at: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          rule_id?: string | null;
          risk_score: number;
          status?: 'PENDING' | 'APPROVED' | 'REJECTED';
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          rule_id?: string | null;
          risk_score?: number;
          status?: 'PENDING' | 'APPROVED' | 'REJECTED';
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };

      // Content/CMS
      pages: {
        Row: {
          id: string;
          title: string;
          slug: string;
          content: string | null;
          meta_title: string | null;
          meta_description: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          content?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          content?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      blog_posts: {
        Row: {
          id: string;
          title: string;
          slug: string;
          excerpt: string | null;
          content: string | null;
          featured_image: string | null;
          author_id: string | null;
          is_published: boolean;
          published_at: string | null;
          meta_title: string | null;
          meta_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          excerpt?: string | null;
          content?: string | null;
          featured_image?: string | null;
          author_id?: string | null;
          is_published?: boolean;
          published_at?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          excerpt?: string | null;
          content?: string | null;
          featured_image?: string | null;
          author_id?: string | null;
          is_published?: boolean;
          published_at?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      menus: {
        Row: {
          id: string;
          name: string;
          location: string;
          items: Json;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          location: string;
          items?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          location?: string;
          items?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      faqs: {
        Row: {
          id: string;
          question: string;
          answer: string;
          category: string | null;
          position: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          answer: string;
          category?: string | null;
          position?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          question?: string;
          answer?: string;
          category?: string | null;
          position?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Finance
      accounts: {
        Row: {
          id: string;
          name: string;
          type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
          code: string | null;
          balance: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
          code?: string | null;
          balance?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
          code?: string | null;
          balance?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      transactions: {
        Row: {
          id: string;
          account_id: string;
          type: 'DEBIT' | 'CREDIT';
          amount: number;
          description: string | null;
          reference: string | null;
          reference_id: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          type: 'DEBIT' | 'CREDIT';
          amount: number;
          description?: string | null;
          reference?: string | null;
          reference_id?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          account_id?: string;
          type?: 'DEBIT' | 'CREDIT';
          amount?: number;
          description?: string | null;
          reference?: string | null;
          reference_id?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };

      expenses: {
        Row: {
          id: string;
          category: string;
          amount: number;
          description: string | null;
          date: string;
          receipt_url: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category: string;
          amount: number;
          description?: string | null;
          date: string;
          receipt_url?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category?: string;
          amount?: number;
          description?: string | null;
          date?: string;
          receipt_url?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      // POS
      pos_registers: {
        Row: {
          id: string;
          name: string;
          location: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          location?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          location?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      pos_sessions: {
        Row: {
          id: string;
          register_id: string;
          user_id: string;
          opening_balance: number;
          closing_balance: number | null;
          status: 'OPEN' | 'CLOSED';
          opened_at: string;
          closed_at: string | null;
        };
        Insert: {
          id?: string;
          register_id: string;
          user_id: string;
          opening_balance: number;
          closing_balance?: number | null;
          status?: 'OPEN' | 'CLOSED';
          opened_at?: string;
          closed_at?: string | null;
        };
        Update: {
          id?: string;
          register_id?: string;
          user_id?: string;
          opening_balance?: number;
          closing_balance?: number | null;
          status?: 'OPEN' | 'CLOSED';
          opened_at?: string;
          closed_at?: string | null;
        };
      };

      // Notifications
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          endpoint?: string;
          p256dh?: string;
          auth?: string;
          created_at?: string;
        };
      };

      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          data: Json | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          data?: Json | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string;
          data?: Json | null;
          is_read?: boolean;
          created_at?: string;
        };
      };

      // Messaging
      conversations: {
        Row: {
          id: string;
          type: 'DIRECT' | 'GROUP' | 'SUPPORT';
          title: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type: 'DIRECT' | 'GROUP' | 'SUPPORT';
          title?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          type?: 'DIRECT' | 'GROUP' | 'SUPPORT';
          title?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      conversation_participants: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          joined_at: string;
          left_at: string | null;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          user_id: string;
          joined_at?: string;
          left_at?: string | null;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          user_id?: string;
          joined_at?: string;
          left_at?: string | null;
        };
      };

      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          attachments: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          attachments?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          content?: string;
          attachments?: Json | null;
          created_at?: string;
        };
      };

      // Audit Log
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          old_data: Json | null;
          new_data: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          old_data?: Json | null;
          new_data?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          old_data?: Json | null;
          new_data?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };

      // Settings
      settings: {
        Row: {
          id: string;
          key: string;
          value: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          value?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Reports
      scheduled_reports: {
        Row: {
          id: string;
          name: string;
          type: string;
          config: Json;
          schedule: string;
          recipients: string[];
          is_active: boolean;
          last_run_at: string | null;
          next_run_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: string;
          config?: Json;
          schedule: string;
          recipients?: string[];
          is_active?: boolean;
          last_run_at?: string | null;
          next_run_at?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: string;
          config?: Json;
          schedule?: string;
          recipients?: string[];
          is_active?: boolean;
          last_run_at?: string | null;
          next_run_at?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      report_exports: {
        Row: {
          id: string;
          report_type: string;
          format: 'CSV' | 'XLSX' | 'PDF';
          status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
          file_url: string | null;
          error: string | null;
          created_by: string | null;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          report_type: string;
          format: 'CSV' | 'XLSX' | 'PDF';
          status?: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
          file_url?: string | null;
          error?: string | null;
          created_by?: string | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          report_type?: string;
          format?: 'CSV' | 'XLSX' | 'PDF';
          status?: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
          file_url?: string | null;
          error?: string | null;
          created_by?: string | null;
          created_at?: string;
          completed_at?: string | null;
        };
      };

      // Abandoned Carts
      abandoned_carts: {
        Row: {
          id: string;
          cart_id: string;
          customer_id: string | null;
          email: string | null;
          phone: string | null;
          items: Json;
          total: number;
          recovery_email_sent: boolean;
          recovered: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cart_id: string;
          customer_id?: string | null;
          email?: string | null;
          phone?: string | null;
          items?: Json;
          total?: number;
          recovery_email_sent?: boolean;
          recovered?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cart_id?: string;
          customer_id?: string | null;
          email?: string | null;
          phone?: string | null;
          items?: Json;
          total?: number;
          recovery_email_sent?: boolean;
          recovered?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Canned Responses
      canned_responses: {
        Row: {
          id: string;
          title: string;
          content: string;
          category: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          category?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          content?: string;
          category?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
      customer_status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
      risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'BLACKLISTED';
      shipping_zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
      product_status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
      order_status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RTO' | 'REFUNDED';
      payment_status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
      order_source: 'STOREFRONT' | 'POS' | 'ADMIN' | 'FACEBOOK' | 'MESSENGER';
      stock_movement_type: 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'RETURN' | 'DAMAGE';
      ticket_type: 'ORDER_ISSUE' | 'PRODUCT_INQUIRY' | 'RETURN_REQUEST' | 'COMPLAINT' | 'GENERAL';
      ticket_status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
      ticket_priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
      coupon_type: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
      blacklist_type: 'PHONE' | 'EMAIL' | 'IP' | 'CUSTOMER_ID';
      fraud_action: 'FLAG' | 'BLOCK' | 'REQUIRE_PREPAYMENT';
      fraud_review_status: 'PENDING' | 'APPROVED' | 'REJECTED';
      account_type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
      transaction_type: 'DEBIT' | 'CREDIT';
      conversation_type: 'DIRECT' | 'GROUP' | 'SUPPORT';
      sender_type: 'CUSTOMER' | 'AGENT' | 'SYSTEM';
      export_format: 'CSV' | 'XLSX' | 'PDF';
      export_status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
      payment_type: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
      pos_session_status: 'OPEN' | 'CLOSED';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
