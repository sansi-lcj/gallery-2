/**
 * React hooks for WeChat Work notification management
 * Requirement 5.6: WeChat Work notification system
 * Requirement 7.1: Admin notification system
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { testWeChatWorkWebhook, sendTestNotification } from '@/lib/api/services/wechat-work';

/**
 * Hook to test WeChat Work webhook connection
 */
export function useTestWeChatWebhook() {
  return useMutation({
    mutationFn: async ({ webhookUrl, message }: { webhookUrl: string; message?: string }) => {
      const testMessage = message || `## 🧪 WeChat Work 集成测试\n\n` +
        `**测试时间**: ${new Date().toLocaleString('zh-CN')}\n` +
        `**状态**: 连接成功\n\n` +
        `如果您收到此消息，说明 WeChat Work 通知系统已正确配置。\n\n` +
        `---\n` +
        `Gallery 2.0 管理系统`;

      return testWeChatWorkWebhook({
        webhookUrl,
        message: testMessage,
        type: 'markdown',
      });
    },
  });
}

/**
 * Hook to send test notification through Edge Function
 */
export function useSendTestNotification() {
  return useMutation({
    mutationFn: sendTestNotification,
  });
}

/**
 * Hook to get WeChat Work notification history
 */
export function useWeChatNotificationHistory(leadId?: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ['wechat-notifications', leadId],
    queryFn: async () => {
      let query = supabase
        .from('leads')
        .select(`
          id,
          type,
          source_page,
          work_id,
          author_id,
          form_data,
          status,
          wechat_notified,
          created_at,
          updated_at,
          authors (
            id,
            name,
            avatar
          )
        `)
        .order('created_at', { ascending: false });

      if (leadId) {
        query = query.eq('id', leadId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data;
    },
    enabled: true,
  });
}

/**
 * Hook to get admin users with WeChat webhook URLs
 */
export function useAdminWeChatSettings() {
  const supabase = createClient();

  return useQuery({
    queryKey: ['admin-wechat-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id, name, wechat_webhook_url')
        .not('wechat_webhook_url', 'is', null)
        .neq('wechat_webhook_url', '');

      if (error) throw error;
      return data;
    },
  });
}

/**
 * Hook to trigger manual WeChat notification for a lead
 */
export function useTriggerWeChatNotification() {
  const supabase = createClient();

  return useMutation({
    mutationFn: async ({ leadId, action = 'manual_trigger' }: { 
      leadId: string; 
      action?: string;
    }) => {
      // Get lead data
      const { data: lead, error: leadError } = await supabase
        .from('leads')
        .select(`
          *,
          authors (
            id,
            name,
            avatar
          )
        `)
        .eq('id', leadId)
        .single();

      if (leadError) throw leadError;

      // Call Edge Function
      const { data, error } = await supabase.functions.invoke('notify-wechat-work', {
        body: {
          leadId,
          action: 'new_lead',
          leadData: lead,
        },
      });

      if (error) throw error;
      return data;
    },
  });
}

/**
 * Hook to get WeChat notification statistics
 */
export function useWeChatNotificationStats() {
  const supabase = createClient();

  return useQuery({
    queryKey: ['wechat-notification-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leads')
        .select('wechat_notified, created_at')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()); // Last 30 days

      if (error) throw error;

      const total = data.length;
      const notified = data.filter(lead => lead.wechat_notified).length;
      const notificationRate = total > 0 ? (notified / total) * 100 : 0;

      return {
        total,
        notified,
        failed: total - notified,
        notificationRate: Math.round(notificationRate * 100) / 100,
      };
    },
  });
}