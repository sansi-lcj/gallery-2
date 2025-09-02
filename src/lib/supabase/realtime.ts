/**
 * Supabase Realtime subscriptions for live updates
 * Requirements: 4.3, 6.6 - Real-time updates for author profiles and user interactions
 */

import { createClient } from './client';
import { queryClient, cacheUtils } from '../api/query-client';
import { CACHE_KEYS } from '../api/config';
import type { Author, Lead } from '../types/models';

// Realtime subscription manager
class RealtimeManager {
  private subscriptions = new Map<string, any>();
  private supabase = createClient();

  /**
   * Subscribe to author profile updates
   * Requirement 4.3: Real-time author profile updates
   */
  subscribeToAuthorUpdates(authorId: string) {
    const subscriptionKey = `author-${authorId}`;
    
    if (this.subscriptions.has(subscriptionKey)) {
      return; // Already subscribed
    }

    const subscription = this.supabase
      .channel(`author-${authorId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'authors',
          filter: `id=eq.${authorId}`,
        },
        (payload) => {
          console.log('Author update received:', payload);
          
          // Invalidate author-related queries
          cacheUtils.invalidateAuthor(authorId);
          
          // Update the cache with new data if available
          if (payload.new) {
            queryClient.setQueryData(
              CACHE_KEYS.AUTHOR_DETAIL(authorId),
              payload.new as Author
            );
          }
        }
      )
      .subscribe();

    this.subscriptions.set(subscriptionKey, subscription);
    return subscription;
  }

  /**
   * Subscribe to author collections updates
   * Requirement 4.3: Real-time collection updates
   */
  subscribeToAuthorCollections(authorId: string) {
    const subscriptionKey = `collections-${authorId}`;
    
    if (this.subscriptions.has(subscriptionKey)) {
      return;
    }

    const subscription = this.supabase
      .channel(`collections-${authorId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'collections',
          filter: `author_id=eq.${authorId}`,
        },
        (payload) => {
          console.log('Collection update received:', payload);
          
          // Invalidate author collections
          queryClient.invalidateQueries({
            queryKey: CACHE_KEYS.AUTHOR_COLLECTIONS(authorId),
          });
          
          // Also invalidate author detail since it includes collections
          cacheUtils.invalidateAuthor(authorId);
        }
      )
      .subscribe();

    this.subscriptions.set(subscriptionKey, subscription);
    return subscription;
  }

  /**
   * Subscribe to lead updates for admin users
   * Requirement 6.6: Real-time lead notifications
   */
  subscribeToLeadUpdates(userId?: string) {
    const subscriptionKey = 'leads-updates';
    
    if (this.subscriptions.has(subscriptionKey)) {
      return;
    }

    const subscription = this.supabase
      .channel('leads-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'leads',
        },
        (payload) => {
          console.log('New lead received:', payload);
          
          // Invalidate leads queries
          cacheUtils.invalidateLeads();
          
          // Show notification for new leads (if user is admin)
          if (payload.new) {
            this.handleNewLeadNotification(payload.new as Lead);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'leads',
          ...(userId && { filter: `assigned_to=eq.${userId}` }),
        },
        (payload) => {
          console.log('Lead updated:', payload);
          
          // Invalidate leads queries
          cacheUtils.invalidateLeads();
          
          // Update specific lead in cache
          if (payload.new) {
            queryClient.setQueryData(
              ['leads', payload.new.id],
              payload.new as Lead
            );
          }
        }
      )
      .subscribe();

    this.subscriptions.set(subscriptionKey, subscription);
    return subscription;
  }

  /**
   * Subscribe to work interaction updates (likes, favorites, comments)
   * Requirement 6.6: Real-time interaction updates
   */
  subscribeToWorkInteractions(workId: string) {
    const subscriptionKey = `work-interactions-${workId}`;
    
    if (this.subscriptions.has(subscriptionKey)) {
      return;
    }

    // Note: This assumes you have interaction tables in Supabase
    // If interactions are handled via external API, you might need different approach
    const subscription = this.supabase
      .channel(`work-interactions-${workId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'work_interactions',
          filter: `work_id=eq.${workId}`,
        },
        (payload) => {
          console.log('Work interaction update:', payload);
          
          // Invalidate work detail to refresh interaction counts
          cacheUtils.invalidateWorkDetail(workId);
          
          // Optionally update specific interaction counts in cache
          this.updateWorkInteractionCounts(workId, payload);
        }
      )
      .subscribe();

    this.subscriptions.set(subscriptionKey, subscription);
    return subscription;
  }

  /**
   * Subscribe to admin notifications
   * Requirement 6.6: Real-time admin notifications
   */
  subscribeToAdminNotifications(adminUserId: string) {
    const subscriptionKey = `admin-notifications-${adminUserId}`;
    
    if (this.subscriptions.has(subscriptionKey)) {
      return;
    }

    const subscription = this.supabase
      .channel(`admin-notifications-${adminUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'leads',
        },
        (payload) => {
          console.log('New lead for admin:', payload);
          this.handleNewLeadNotification(payload.new as Lead);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'authors',
        },
        (payload) => {
          console.log('New author registration:', payload);
          this.handleNewAuthorNotification(payload.new as Author);
        }
      )
      .subscribe();

    this.subscriptions.set(subscriptionKey, subscription);
    return subscription;
  }

  /**
   * Unsubscribe from specific subscription
   */
  unsubscribe(subscriptionKey: string) {
    const subscription = this.subscriptions.get(subscriptionKey);
    if (subscription) {
      this.supabase.removeChannel(subscription);
      this.subscriptions.delete(subscriptionKey);
    }
  }

  /**
   * Unsubscribe from all subscriptions
   */
  unsubscribeAll() {
    this.subscriptions.forEach((subscription, key) => {
      this.supabase.removeChannel(subscription);
    });
    this.subscriptions.clear();
  }

  /**
   * Handle new lead notifications
   */
  private handleNewLeadNotification(lead: Lead) {
    // Show browser notification if permission granted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('New Lead Received', {
        body: `${lead.form.name} from ${lead.form.company} submitted an inquiry`,
        icon: '/favicon.ico',
        tag: `lead-${lead.id}`,
      });
    }

    // Dispatch custom event for UI components to handle
    window.dispatchEvent(new CustomEvent('newLead', {
      detail: lead,
    }));
  }

  /**
   * Handle new author notifications
   */
  private handleNewAuthorNotification(author: Author) {
    // Show browser notification for admin users
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('New Author Registration', {
        body: `${author.name} has registered as a new author`,
        icon: '/favicon.ico',
        tag: `author-${author.id}`,
      });
    }

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('newAuthor', {
      detail: author,
    }));
  }

  /**
   * Update work interaction counts in cache
   */
  private updateWorkInteractionCounts(workId: string, payload: any) {
    const workDetailKey = CACHE_KEYS.WORK_DETAIL(workId);
    const currentData = queryClient.getQueryData(workDetailKey);
    
    if (currentData && payload.new) {
      // Update the metrics in the cached work data
      queryClient.setQueryData(workDetailKey, (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          metrics: {
            ...oldData.metrics,
            // Update based on interaction type
            ...(payload.new.type === 'like' && {
              likes: oldData.metrics.likes + (payload.eventType === 'INSERT' ? 1 : -1),
            }),
            ...(payload.new.type === 'favorite' && {
              favorites: oldData.metrics.favorites + (payload.eventType === 'INSERT' ? 1 : -1),
            }),
          },
        };
      });
    }
  }

  /**
   * Request notification permission
   */
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
}

// Export singleton instance
export const realtimeManager = new RealtimeManager();

// React hooks for easier usage in components
export function useAuthorRealtime(authorId: string) {
  React.useEffect(() => {
    if (!authorId) return;

    realtimeManager.subscribeToAuthorUpdates(authorId);
    realtimeManager.subscribeToAuthorCollections(authorId);

    return () => {
      realtimeManager.unsubscribe(`author-${authorId}`);
      realtimeManager.unsubscribe(`collections-${authorId}`);
    };
  }, [authorId]);
}

export function useWorkRealtime(workId: string) {
  React.useEffect(() => {
    if (!workId) return;

    realtimeManager.subscribeToWorkInteractions(workId);

    return () => {
      realtimeManager.unsubscribe(`work-interactions-${workId}`);
    };
  }, [workId]);
}

export function useLeadsRealtime(userId?: string) {
  React.useEffect(() => {
    realtimeManager.subscribeToLeadUpdates(userId);

    return () => {
      realtimeManager.unsubscribe('leads-updates');
    };
  }, [userId]);
}

export function useAdminRealtime(adminUserId: string) {
  React.useEffect(() => {
    if (!adminUserId) return;

    realtimeManager.subscribeToAdminNotifications(adminUserId);
    realtimeManager.requestNotificationPermission();

    return () => {
      realtimeManager.unsubscribe(`admin-notifications-${adminUserId}`);
    };
  }, [adminUserId]);
}

// Add React import for hooks
import React from 'react';