// Database client utilities for Gallery 2.0
// This file provides typed database operations using the Supabase client

import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

// Create typed Supabase client
export const createTypedSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey);
};

// Server-side client with service role key
export const createServerSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase server environment variables');
  }

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

// Type-safe database operations
export class DatabaseService {
  private supabase: ReturnType<typeof createTypedSupabaseClient>;

  constructor(client?: ReturnType<typeof createTypedSupabaseClient>) {
    this.supabase = client || createTypedSupabaseClient();
  }

  // Author operations
  async getAuthors() {
    return this.supabase
      .from('authors')
      .select('*')
      .eq('verified', true)
      .order('created_at', { ascending: false });
  }

  async getAuthorById(id: string) {
    return this.supabase
      .from('authors')
      .select(`
        *,
        collections (*)
      `)
      .eq('id', id)
      .single();
  }

  async createAuthor(author: Database['public']['Tables']['authors']['Insert']) {
    return this.supabase
      .from('authors')
      .insert(author)
      .select()
      .single();
  }

  async updateAuthor(id: string, updates: Database['public']['Tables']['authors']['Update']) {
    return this.supabase
      .from('authors')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
  }

  // Collection operations
  async getCollectionsByAuthor(authorId: string) {
    return this.supabase
      .from('collections')
      .select('*')
      .eq('author_id', authorId)
      .order('is_pinned', { ascending: false })
      .order('sort_order', { ascending: true });
  }

  async createCollection(collection: Database['public']['Tables']['collections']['Insert']) {
    return this.supabase
      .from('collections')
      .insert(collection)
      .select()
      .single();
  }

  async updateCollection(id: string, updates: Database['public']['Tables']['collections']['Update']) {
    return this.supabase
      .from('collections')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
  }

  async deleteCollection(id: string) {
    return this.supabase
      .from('collections')
      .delete()
      .eq('id', id);
  }

  // Lead operations
  async getLeads(filters?: {
    status?: Database['public']['Tables']['leads']['Row']['status'];
    type?: Database['public']['Tables']['leads']['Row']['type'];
    authorId?: string;
    assignedTo?: string;
  }) {
    let query = this.supabase
      .from('leads')
      .select(`
        *,
        author:authors(*)
      `)
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.type) {
      query = query.eq('type', filters.type);
    }
    if (filters?.authorId) {
      query = query.eq('author_id', filters.authorId);
    }
    if (filters?.assignedTo) {
      query = query.eq('assigned_to', filters.assignedTo);
    }

    return query;
  }

  async getLeadById(id: string) {
    return this.supabase
      .from('leads')
      .select(`
        *,
        author:authors(*)
      `)
      .eq('id', id)
      .single();
  }

  async createLead(lead: Database['public']['Tables']['leads']['Insert']) {
    return this.supabase
      .from('leads')
      .insert(lead)
      .select()
      .single();
  }

  async updateLeadStatus(
    id: string, 
    status: Database['public']['Tables']['leads']['Row']['status'],
    assignedTo?: string
  ) {
    const updates: Database['public']['Tables']['leads']['Update'] = { status };
    if (assignedTo !== undefined) {
      updates.assigned_to = assignedTo;
    }

    return this.supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
  }

  // Admin operations
  async getAdminUsers() {
    return this.supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: false });
  }

  async createAdminUser(adminUser: Database['public']['Tables']['admin_users']['Insert']) {
    return this.supabase
      .from('admin_users')
      .insert(adminUser)
      .select()
      .single();
  }

  async updateAdminUser(id: string, updates: Database['public']['Tables']['admin_users']['Update']) {
    return this.supabase
      .from('admin_users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
  }

  // Utility functions
  async isUserAdmin(userId: string): Promise<boolean> {
    const { data } = await this.supabase.rpc('is_admin', { user_uuid: userId });
    return data || false;
  }

  async hasPermission(userId: string, permission: string): Promise<boolean> {
    const { data } = await this.supabase.rpc('has_permission', { 
      user_uuid: userId, 
      permission_key: permission 
    });
    return data || false;
  }

  // Health check
  async healthCheck() {
    try {
      const { data, error } = await this.supabase
        .from('authors')
        .select('count')
        .limit(1);
      
      return { healthy: !error, error: error?.message };
    } catch (error) {
      return { 
        healthy: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// Export singleton instance factory
export const getDatabase = () => new DatabaseService();