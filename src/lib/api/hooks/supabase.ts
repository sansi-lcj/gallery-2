/**
 * React Query hooks for Supabase API
 * Client-side caching and state management for user-generated content
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabaseServices } from '../services/supabase';
import { CACHE_KEYS, CACHE_TIMES } from '../config';
import type { Author, Collection, Lead, LeadFormData } from '../../types/models';

// Authors hooks
export const useAuthors = (page = 1, limit = 20) => {
  return useQuery({
    queryKey: CACHE_KEYS.AUTHORS({ page, limit }),
    queryFn: () => supabaseServices.authors.getAuthors(page, limit),
    staleTime: CACHE_TIMES.AUTHORS,
    select: (data) => ({
      authors: data.success ? data.data : [],
      pagination: data.success ? data.pagination : null,
    }),
  });
};

export const useAuthorDetail = (authorId: string) => {
  return useQuery({
    queryKey: CACHE_KEYS.AUTHOR_DETAIL(authorId),
    queryFn: () => supabaseServices.authors.getAuthorById(authorId),
    staleTime: CACHE_TIMES.AUTHORS,
    select: (data) => data.success ? data.data : null,
    enabled: !!authorId,
  });
};

export const useUpsertAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (author: Partial<Author>) => supabaseServices.authors.upsertAuthor(author),
    onSuccess: (data) => {
      if (data.success && data.data) {
        // Update author detail cache
        queryClient.setQueryData(
          CACHE_KEYS.AUTHOR_DETAIL(data.data.id),
          data
        );

        // Invalidate authors list
        queryClient.invalidateQueries({ queryKey: ['authors'] });
      }
    },
  });
};

export const useUpdateAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (author: Partial<Author> & { id: string }) => supabaseServices.authors.upsertAuthor(author),
    onSuccess: (data) => {
      if (data.success && data.data) {
        // Update author detail cache
        queryClient.setQueryData(
          CACHE_KEYS.AUTHOR_DETAIL(data.data.id),
          data
        );

        // Invalidate authors list
        queryClient.invalidateQueries({ queryKey: ['authors'] });
      }
    },
  });
};

// Collections hooks
export const useAuthorCollections = (authorId: string) => {
  return useQuery({
    queryKey: CACHE_KEYS.AUTHOR_COLLECTIONS(authorId),
    queryFn: () => supabaseServices.collections.getAuthorCollections(authorId),
    staleTime: CACHE_TIMES.AUTHORS,
    select: (data) => data.success ? data.data : [],
    enabled: !!authorId,
  });
};

export const useUpsertCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (collection: Partial<Collection>) => 
      supabaseServices.collections.upsertCollection(collection),
    onSuccess: (data, variables) => {
      if (variables.authorId) {
        // Invalidate author collections
        queryClient.invalidateQueries({ 
          queryKey: CACHE_KEYS.AUTHOR_COLLECTIONS(variables.authorId) 
        });

        // Invalidate author detail to refresh collections
        queryClient.invalidateQueries({ 
          queryKey: CACHE_KEYS.AUTHOR_DETAIL(variables.authorId) 
        });
      }
    },
  });
};

export const useDeleteCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => supabaseServices.collections.deleteCollection(id),
    onSuccess: (_, collectionId) => {
      // Invalidate all collections queries
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
  });
};

// Leads hooks
export const useLeads = (
  page = 1,
  limit = 20,
  filters?: {
    status?: Lead['status'];
    type?: Lead['type'];
    assignedTo?: string;
    dateFrom?: string;
    dateTo?: string;
  }
) => {
  return useQuery({
    queryKey: CACHE_KEYS.LEADS({ page, limit, ...filters }),
    queryFn: () => supabaseServices.leads.getLeads(page, limit, filters),
    staleTime: CACHE_TIMES.LEADS,
    select: (data) => ({
      leads: data.success ? data.data : [],
      pagination: data.success ? data.pagination : null,
    }),
  });
};

export const useSubmitLead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (leadData: {
      type: 'directed' | 'global';
      sourcePage: 'work' | 'author' | 'global_fab';
      workId?: string;
      authorId?: string;
      form: LeadFormData;
    }) => supabaseServices.leads.submitLead(leadData),
    onSuccess: () => {
      // Invalidate leads queries to show new submission
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
};

export const useUpdateLeadStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      id, 
      status, 
      assignedTo 
    }: { 
      id: string; 
      status: Lead['status']; 
      assignedTo?: string; 
    }) => supabaseServices.leads.updateLeadStatus(id, status, assignedTo),
    onSuccess: () => {
      // Invalidate leads queries to reflect status update
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
};

export const useUpdateLead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lead: Partial<Lead> & { id: string }) => {
      // For now, we'll use the updateLeadStatus function for basic updates
      // In a full implementation, this would be a more comprehensive update function
      return supabaseServices.leads.updateLeadStatus(lead.id, lead.status!, lead.assignedTo);
    },
    onSuccess: () => {
      // Invalidate leads queries to reflect updates
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
};

// Admin hooks
export const useAdminUsers = () => {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => supabaseServices.admin.getAdminUsers(),
    staleTime: CACHE_TIMES.LEADS, // Use same cache time as leads
  });
};

export const useUpsertAdminUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (adminUser: Partial<any>) => supabaseServices.admin.upsertAdminUser(adminUser),
    onSuccess: () => {
      // Invalidate admin users query
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
};

// Real-time hooks
export const useRealtimeLeads = (callback: (lead: Lead) => void) => {
  return useQuery({
    queryKey: ['realtime', 'leads'],
    queryFn: () => {
      // Set up real-time subscription
      const subscription = supabaseServices.realtime.subscribeToNewLeads(callback);
      
      // Return subscription for cleanup
      return subscription;
    },
    staleTime: Infinity, // Never refetch
    gcTime: Infinity, // Keep in cache indefinitely
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

export const useRealtimeLeadUpdates = (callback: (lead: Lead) => void) => {
  return useQuery({
    queryKey: ['realtime', 'lead-updates'],
    queryFn: () => {
      // Set up real-time subscription for lead updates
      const subscription = supabaseServices.realtime.subscribeToLeadUpdates(callback);
      
      // Return subscription for cleanup
      return subscription;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

// Cleanup real-time subscriptions
export const useCleanupRealtimeSubscriptions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (subscriptionKey: string): Promise<void> => {
      const subscription = queryClient.getQueryData(['realtime', subscriptionKey]);
      if (subscription) {
        await supabaseServices.realtime.unsubscribe(subscription);
      }
    },
    onSuccess: (_, subscriptionKey) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['realtime', subscriptionKey] });
    },
  });
};

// Optimistic updates for lead interactions
export const useOptimisticLeadUpdate = () => {
  const queryClient = useQueryClient();

  return {
    updateLeadOptimistically: (leadId: string, updates: Partial<Lead>) => {
      // Update all leads queries optimistically
      queryClient.setQueriesData(
        { queryKey: ['leads'] },
        (oldData: any) => {
          if (!oldData?.success || !oldData.data) return oldData;

          return {
            ...oldData,
            data: oldData.data.map((lead: Lead) =>
              lead.id === leadId ? { ...lead, ...updates } : lead
            ),
          };
        }
      );
    },

    revertLeadUpdate: (leadId: string) => {
      // Invalidate leads queries to revert optimistic updates
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  };
};