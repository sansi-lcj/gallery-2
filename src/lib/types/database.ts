// Database types for Gallery 2.0 Supabase schema
// This file contains TypeScript interfaces that match the database schema

export interface Database {
  public: {
    Tables: {
      authors: {
        Row: Author;
        Insert: AuthorInsert;
        Update: AuthorUpdate;
      };
      collections: {
        Row: Collection;
        Insert: CollectionInsert;
        Update: CollectionUpdate;
      };
      leads: {
        Row: Lead;
        Insert: LeadInsert;
        Update: LeadUpdate;
      };
      admin_users: {
        Row: AdminUser;
        Insert: AdminUserInsert;
        Update: AdminUserUpdate;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: { user_uuid: string };
        Returns: boolean;
      };
      has_permission: {
        Args: { user_uuid: string; permission_key: string };
        Returns: boolean;
      };
    };
    Enums: {
      lead_type: 'directed' | 'global';
      lead_source_page: 'work' | 'author' | 'global_fab';
      lead_status: 'submitted' | 'assigned' | 'contacted' | 'closed';
    };
  };
}

// Author types
export interface Author {
  id: string;
  user_id: string | null;
  avatar: string | null;
  name: string;
  bio: string | null;
  location: {
    country?: string;
    state?: string;
  };
  site: string | null;
  social: {
    x?: string;
    instagram?: string;
    linkedin?: string;
  };
  badges: string[];
  services: string[];
  contact_enabled: boolean;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthorInsert {
  id?: string;
  user_id?: string | null;
  avatar?: string | null;
  name: string;
  bio?: string | null;
  location?: {
    country?: string;
    state?: string;
  };
  site?: string | null;
  social?: {
    x?: string;
    instagram?: string;
    linkedin?: string;
  };
  badges?: string[];
  services?: string[];
  contact_enabled?: boolean;
  verified?: boolean;
}

export interface AuthorUpdate {
  user_id?: string | null;
  avatar?: string | null;
  name?: string;
  bio?: string | null;
  location?: {
    country?: string;
    state?: string;
  };
  site?: string | null;
  social?: {
    x?: string;
    instagram?: string;
    linkedin?: string;
  };
  badges?: string[];
  services?: string[];
  contact_enabled?: boolean;
  verified?: boolean;
}

// Collection types
export interface Collection {
  id: string;
  author_id: string;
  name: string;
  description: string | null;
  work_ids: string[];
  is_pinned: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CollectionInsert {
  id?: string;
  author_id: string;
  name: string;
  description?: string | null;
  work_ids?: string[];
  is_pinned?: boolean;
  sort_order?: number;
}

export interface CollectionUpdate {
  author_id?: string;
  name?: string;
  description?: string | null;
  work_ids?: string[];
  is_pinned?: boolean;
  sort_order?: number;
}

// Lead types
export interface LeadFormData {
  name: string;
  email: string;
  company?: string;
  country?: string;
  state?: string;
  category?: string;
  budgetRange?: string;
  message: string;
}

export interface Lead {
  id: string;
  type: 'directed' | 'global';
  source_page: 'work' | 'author' | 'global_fab';
  work_id: string | null;
  author_id: string | null;
  form_data: LeadFormData;
  status: 'submitted' | 'assigned' | 'contacted' | 'closed';
  assigned_to: string | null;
  wechat_notified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LeadInsert {
  id?: string;
  type: 'directed' | 'global';
  source_page: 'work' | 'author' | 'global_fab';
  work_id?: string | null;
  author_id?: string | null;
  form_data: LeadFormData;
  status?: 'submitted' | 'assigned' | 'contacted' | 'closed';
  assigned_to?: string | null;
  wechat_notified?: boolean;
}

export interface LeadUpdate {
  type?: 'directed' | 'global';
  source_page?: 'work' | 'author' | 'global_fab';
  work_id?: string | null;
  author_id?: string | null;
  form_data?: LeadFormData;
  status?: 'submitted' | 'assigned' | 'contacted' | 'closed';
  assigned_to?: string | null;
  wechat_notified?: boolean;
}

// Admin User types
export interface AdminUserPermissions {
  works: boolean;
  authors: boolean;
  leads: boolean;
}

export interface AdminUser {
  id: string;
  user_id: string;
  name: string;
  role: string;
  wechat_webhook_url: string | null;
  permissions: AdminUserPermissions;
  created_at: string;
  updated_at: string;
}

export interface AdminUserInsert {
  id?: string;
  user_id: string;
  name: string;
  role?: string;
  wechat_webhook_url?: string | null;
  permissions?: AdminUserPermissions;
}

export interface AdminUserUpdate {
  user_id?: string;
  name?: string;
  role?: string;
  wechat_webhook_url?: string | null;
  permissions?: AdminUserPermissions;
}

// Utility types for joins and extended data
export interface AuthorWithCollections extends Author {
  collections: Collection[];
}

export interface LeadWithAuthor extends Lead {
  author?: Author;
}

export interface CollectionWithAuthor extends Collection {
  author: Author;
}

// WeChat Work notification types
export interface WeChatWorkNotificationPayload {
  leadId: string;
  action: 'new_lead' | 'status_change';
  webhookUrl: string;
  leadData: Lead;
  oldStatus?: string;
  newStatus?: string;
}

// Database function return types
export type IsAdminFunction = Database['public']['Functions']['is_admin'];
export type HasPermissionFunction = Database['public']['Functions']['has_permission'];