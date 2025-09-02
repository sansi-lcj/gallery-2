/**
 * Supabase API service functions
 * Handles user-generated content and lead management
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { createClient } from '@supabase/supabase-js';
import { API_CONFIG } from '../config';
import type {
  Author,
  Collection,
  Lead,
  LeadFormData,
  AdminUser,
} from '../../types/models';
import type {
  AuthorsResponse,
  AuthorDetailResponse,
  CollectionsResponse,
  LeadsResponse,
  FormSubmissionResponse,
} from '../../types/api';

// Initialize Supabase client
const supabase = createClient(
  API_CONFIG.SUPABASE_URL,
  API_CONFIG.SUPABASE_ANON_KEY
);

// Authors service for Supabase data
export const supabaseAuthorsService = {
  /**
   * Fetch authors from Supabase
   * Requirement 2.1: Author profile display
   */
  async getAuthors(page = 1, limit = 20): Promise<AuthorsResponse> {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from('authors')
      .select('*, collections(*)', { count: 'exact' })
      .range(from, to)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch authors: ${error.message}`);
    }

    return {
      success: true,
      data: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        hasMore: (count || 0) > to + 1,
      },
    };
  },

  /**
   * Fetch author by ID with collections
   * Requirement 2.1: Author detail page
   */
  async getAuthorById(id: string): Promise<AuthorDetailResponse> {
    const { data, error } = await supabase
      .from('authors')
      .select('*, collections(*)')
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(`Failed to fetch author: ${error.message}`);
    }

    return {
      success: true,
      data: data as Author,
    };
  },

  /**
   * Create or update author profile
   * Requirement 2.1: Author management
   */
  async upsertAuthor(author: Partial<Author>): Promise<AuthorDetailResponse> {
    const { data, error } = await supabase
      .from('authors')
      .upsert(author)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save author: ${error.message}`);
    }

    return {
      success: true,
      data: data as Author,
    };
  },
};

// Collections service
export const supabaseCollectionsService = {
  /**
   * Fetch collections for an author
   * Requirement 2.1: Author collections display
   */
  async getAuthorCollections(authorId: string): Promise<CollectionsResponse> {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('author_id', authorId)
      .order('is_pinned', { ascending: false })
      .order('sort_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch collections: ${error.message}`);
    }

    return {
      success: true,
      data: data || [],
    };
  },

  /**
   * Create or update collection
   * Requirement 2.1: Collection management
   */
  async upsertCollection(collection: Partial<Collection>): Promise<Collection> {
    const { data, error } = await supabase
      .from('collections')
      .upsert(collection)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save collection: ${error.message}`);
    }

    return data as Collection;
  },

  /**
   * Delete collection
   * Requirement 2.1: Collection management
   */
  async deleteCollection(id: string): Promise<void> {
    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete collection: ${error.message}`);
    }
  },
};

// Leads service
export const supabaseLeadsService = {
  /**
   * Submit contact form and create lead
   * Requirements: 1.1, 2.1 - Contact form functionality
   */
  async submitLead(leadData: {
    type: 'directed' | 'global';
    sourcePage: 'work' | 'author' | 'global_fab';
    workId?: string;
    authorId?: string;
    form: LeadFormData;
  }): Promise<FormSubmissionResponse> {
    const { data, error } = await supabase
      .from('leads')
      .insert({
        type: leadData.type,
        source_page: leadData.sourcePage,
        work_id: leadData.workId,
        author_id: leadData.authorId,
        form: leadData.form,
        status: 'submitted',
        wechat_notified: false,
      })
      .select()
      .single();

    if (error) {
      return {
        success: false,
        message: 'Failed to submit contact form',
        error: error.message,
      };
    }

    return {
      success: true,
      leadId: data.id,
      message: 'Contact form submitted successfully',
    };
  },

  /**
   * Fetch leads with filtering and pagination
   * Requirement: Admin lead management
   */
  async getLeads(
    page = 1,
    limit = 20,
    filters?: {
      status?: Lead['status'];
      type?: Lead['type'];
      assignedTo?: string;
      dateFrom?: string;
      dateTo?: string;
    }
  ): Promise<LeadsResponse> {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('leads')
      .select('*', { count: 'exact' })
      .range(from, to)
      .order('created_at', { ascending: false });

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.type) {
      query = query.eq('type', filters.type);
    }
    if (filters?.assignedTo) {
      query = query.eq('assigned_to', filters.assignedTo);
    }
    if (filters?.dateFrom) {
      query = query.gte('created_at', filters.dateFrom);
    }
    if (filters?.dateTo) {
      query = query.lte('created_at', filters.dateTo);
    }

    const { data, error, count } = await query;

    if (error) {
      throw new Error(`Failed to fetch leads: ${error.message}`);
    }

    return {
      success: true,
      data: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        hasMore: (count || 0) > to + 1,
      },
    };
  },

  /**
   * Update lead status
   * Requirement: Lead management
   */
  async updateLeadStatus(id: string, status: Lead['status'], assignedTo?: string): Promise<void> {
    const updateData: any = { status, updated_at: new Date().toISOString() };
    if (assignedTo) {
      updateData.assigned_to = assignedTo;
    }

    const { error } = await supabase
      .from('leads')
      .update(updateData)
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to update lead status: ${error.message}`);
    }
  },
};

// Admin service
export const supabaseAdminService = {
  /**
   * Fetch admin users
   * Requirement: Admin management
   */
  async getAdminUsers(): Promise<AdminUser[]> {
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch admin users: ${error.message}`);
    }

    return data || [];
  },

  /**
   * Create or update admin user
   * Requirement: Admin management
   */
  async upsertAdminUser(adminUser: Partial<AdminUser>): Promise<AdminUser> {
    const { data, error } = await supabase
      .from('admin_users')
      .upsert(adminUser)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save admin user: ${error.message}`);
    }

    return data as AdminUser;
  },
};

// Real-time subscriptions service
export const supabaseRealtimeService = {
  /**
   * Subscribe to new leads for real-time notifications
   * Requirement: Real-time lead notifications
   */
  subscribeToNewLeads(callback: (lead: Lead) => void) {
    return supabase
      .channel('leads')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'leads' },
        (payload) => callback(payload.new as Lead)
      )
      .subscribe();
  },

  /**
   * Subscribe to lead status updates
   * Requirement: Real-time lead status updates
   */
  subscribeToLeadUpdates(callback: (lead: Lead) => void) {
    return supabase
      .channel('lead_updates')
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'leads' },
        (payload) => callback(payload.new as Lead)
      )
      .subscribe();
  },

  /**
   * Unsubscribe from real-time updates
   */
  unsubscribe(subscription: any) {
    return supabase.removeChannel(subscription);
  },
};

// Export all Supabase services
export const supabaseServices = {
  authors: supabaseAuthorsService,
  collections: supabaseCollectionsService,
  leads: supabaseLeadsService,
  admin: supabaseAdminService,
  realtime: supabaseRealtimeService,
};

// Export Supabase client for direct use if needed
export { supabase };