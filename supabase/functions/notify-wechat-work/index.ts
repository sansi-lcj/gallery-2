/**
 * Supabase Edge Function for WeChat Work webhook integration
 * Requirement 5.6: WeChat Work notification system for new leads
 * Requirement 7.1: Admin notification system
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Lead {
  id: string;
  type: 'directed' | 'global';
  source_page: 'work' | 'author' | 'global_fab';
  work_id?: string;
  author_id?: string;
  form_data: {
    name: string;
    email: string;
    company: string;
    country: string;
    state: string;
    category: string;
    budgetRange: string;
    message: string;
  };
  status: string;
  created_at: string;
}

interface Author {
  id: string;
  name: string;
  avatar?: string;
}

interface NotificationPayload {
  leadId: string;
  action: 'new_lead' | 'status_change' | 'test_notification';
  leadData?: Lead;
  webhookUrl?: string;
  message?: string;
  oldStatus?: string;
  newStatus?: string;
}

/**
 * Format status change message for WeChat Work
 */
function formatStatusChangeMessage(lead: Lead, oldStatus: string, newStatus: string, author?: Author): string {
  const statusNames: Record<string, string> = {
    'submitted': '已提交',
    'assigned': '已分配',
    'contacted': '已联系',
    'closed': '已关闭'
  };

  let message = `## 📋 咨询状态更新\n\n`;
  message += `**咨询ID**: ${lead.id}\n`;
  message += `**客户**: ${lead.form_data.name}\n`;
  message += `**状态变更**: ${statusNames[oldStatus] || oldStatus} → ${statusNames[newStatus] || newStatus}\n`;
  message += `**更新时间**: ${new Date().toLocaleString('zh-CN')}\n\n`;

  if (lead.type === 'directed' && author) {
    message += `**目标作者**: ${author.name}\n`;
  }

  message += `**项目类别**: ${lead.form_data.category}\n`;
  message += `**预算范围**: ${lead.form_data.budgetRange}\n\n`;

  message += `---\n`;
  message += `Gallery 2.0 管理系统`;

  return message;
}

/**
 * Format lead data for WeChat Work markdown message
 */
function formatLeadMessage(lead: Lead, author?: Author): string {
  const { form_data } = lead;
  const leadType = lead.type === 'directed' ? '定向咨询' : '通用咨询';
  const sourcePage = {
    'work': '作品详情页',
    'author': '作者页面',
    'global_fab': '全局联系按钮'
  }[lead.source_page];

  let message = `## 🎯 新的客户咨询\n\n`;
  message += `**咨询类型**: ${leadType}\n`;
  message += `**来源页面**: ${sourcePage}\n`;
  message += `**提交时间**: ${new Date(lead.created_at).toLocaleString('zh-CN')}\n\n`;

  message += `### 👤 客户信息\n`;
  message += `**姓名**: ${form_data.name}\n`;
  message += `**邮箱**: ${form_data.email}\n`;
  message += `**公司**: ${form_data.company || '未提供'}\n`;
  message += `**地区**: ${form_data.country}${form_data.state ? `, ${form_data.state}` : ''}\n`;
  message += `**项目类别**: ${form_data.category}\n`;
  message += `**预算范围**: ${form_data.budgetRange}\n\n`;

  if (form_data.message) {
    message += `### 💬 客户留言\n`;
    message += `${form_data.message}\n\n`;
  }

  if (lead.type === 'directed' && author) {
    message += `### 🎨 目标作者\n`;
    message += `**作者**: ${author.name}\n`;
    if (lead.work_id) {
      message += `**作品ID**: ${lead.work_id}\n`;
    }
    message += `\n`;
  }

  message += `### 📋 处理信息\n`;
  message += `**咨询ID**: ${lead.id}\n`;
  message += `**当前状态**: ${lead.status}\n`;
  message += `\n---\n`;
  message += `请及时跟进处理此咨询。`;

  return message;
}

/**
 * Send notification to WeChat Work webhook
 */
async function sendWeChatNotification(webhookUrl: string, message: string): Promise<boolean> {
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        msgtype: 'markdown',
        markdown: {
          content: message,
        },
      }),
    });

    if (!response.ok) {
      console.error('WeChat Work webhook failed:', response.status, await response.text());
      return false;
    }

    const result = await response.json();
    if (result.errcode !== 0) {
      console.error('WeChat Work API error:', result);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending WeChat notification:', error);
    return false;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Parse request body
    const { leadId, action, leadData, webhookUrl, message, oldStatus, newStatus }: NotificationPayload = await req.json();

    if (!leadId || !action) {
      return new Response(
        JSON.stringify({ error: 'Invalid payload: leadId and action are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Handle test notifications
    if (action === 'test_notification') {
      if (!webhookUrl || !message) {
        return new Response(
          JSON.stringify({ error: 'Test notification requires webhookUrl and message' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      const success = await sendWeChatNotification(webhookUrl, message);
      return new Response(
        JSON.stringify({ 
          message: success ? 'Test notification sent successfully' : 'Test notification failed',
          success
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validate required data for lead notifications
    if ((action === 'new_lead' || action === 'status_change') && !leadData) {
      return new Response(
        JSON.stringify({ error: 'Lead notifications require leadData' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get admin users with webhook URLs
    const { data: adminUsers, error: adminError } = await supabaseClient
      .from('admin_users')
      .select('wechat_webhook_url')
      .not('wechat_webhook_url', 'is', null)
      .neq('wechat_webhook_url', '');

    if (adminError) {
      console.error('Error fetching admin users:', adminError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch admin users' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (!adminUsers || adminUsers.length === 0) {
      console.log('No admin users with WeChat webhook URLs found');
      return new Response(
        JSON.stringify({ message: 'No webhook URLs configured' }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get author information if this is a directed lead
    let author: Author | undefined;
    if (leadData.type === 'directed' && leadData.author_id) {
      const { data: authorData } = await supabaseClient
        .from('authors')
        .select('id, name, avatar')
        .eq('id', leadData.author_id)
        .single();
      
      author = authorData || undefined;
    }

    // Format the message based on action type
    let notificationMessage: string;
    
    if (action === 'new_lead') {
      notificationMessage = formatLeadMessage(leadData!, author);
    } else if (action === 'status_change') {
      notificationMessage = formatStatusChangeMessage(leadData!, oldStatus!, newStatus!, author);
    } else {
      return new Response(
        JSON.stringify({ error: 'Unsupported action type' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Send notifications to all configured webhooks
    const notificationPromises = adminUsers.map(admin => 
      sendWeChatNotification(admin.wechat_webhook_url!, notificationMessage)
    );

    const results = await Promise.allSettled(notificationPromises);
    const successCount = results.filter(result => 
      result.status === 'fulfilled' && result.value === true
    ).length;

    // Update the lead to mark as notified (only for new leads)
    if (action === 'new_lead' && successCount > 0) {
      await supabaseClient
        .from('leads')
        .update({ wechat_notified: true })
        .eq('id', leadId);
    }

    return new Response(
      JSON.stringify({ 
        message: `Notifications sent to ${successCount}/${adminUsers.length} webhooks`,
        success: successCount > 0
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in notify-wechat-work function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});