/**
 * WeChat Work notification service
 * Requirement 5.6: WeChat Work notification system
 * Requirement 7.1: Admin notification system
 */

import { createClient } from '@/lib/supabase/client';

export interface WeChatWorkMessage {
  msgtype: 'text' | 'markdown';
  text?: {
    content: string;
  };
  markdown?: {
    content: string;
  };
}

export interface TestNotificationPayload {
  webhookUrl: string;
  message: string;
  type?: 'text' | 'markdown';
}

/**
 * Test WeChat Work webhook connection
 */
export async function testWeChatWorkWebhook(payload: TestNotificationPayload): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const message: WeChatWorkMessage = {
      msgtype: payload.type || 'markdown',
    };

    if (payload.type === 'text') {
      message.text = { content: payload.message };
    } else {
      message.markdown = { content: payload.message };
    }

    const response = await fetch(payload.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const result = await response.json();
    
    if (result.errcode !== 0) {
      return {
        success: false,
        error: `WeChat Work API error: ${result.errmsg || 'Unknown error'}`,
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send test notification through Supabase Edge Function
 */
export async function sendTestNotification(webhookUrl: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const supabase = createClient();
    
    const testMessage = `## 🧪 WeChat Work 集成测试\n\n` +
      `**测试时间**: ${new Date().toLocaleString('zh-CN')}\n` +
      `**状态**: 连接成功\n\n` +
      `如果您收到此消息，说明 WeChat Work 通知系统已正确配置。\n\n` +
      `---\n` +
      `Gallery 2.0 管理系统`;

    const { data, error } = await supabase.functions.invoke('notify-wechat-work', {
      body: {
        leadId: 'test-' + Date.now(),
        action: 'test_notification',
        webhookUrl,
        message: testMessage,
      },
    });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: data?.success || false,
      error: data?.error,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Format lead data for WeChat Work notification
 */
export function formatLeadNotification(lead: any, author?: any): string {
  const { form_data } = lead;
  const leadType = lead.type === 'directed' ? '定向咨询' : '通用咨询';
  const sourcePage = {
    'work': '作品详情页',
    'author': '作者页面',
    'global_fab': '全局联系按钮'
  }[lead.source_page] || '未知';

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
 * Format status change notification
 */
export function formatStatusChangeNotification(lead: any, oldStatus: string, newStatus: string): string {
  const statusNames = {
    'submitted': '已提交',
    'assigned': '已分配',
    'contacted': '已联系',
    'closed': '已关闭'
  };

  let message = `## 📋 咨询状态更新\n\n`;
  message += `**咨询ID**: ${lead.id}\n`;
  message += `**客户**: ${lead.form_data.name}\n`;
  message += `**状态变更**: ${statusNames[oldStatus] || oldStatus} → ${statusNames[newStatus] || newStatus}\n`;
  message += `**更新时间**: ${new Date(lead.updated_at).toLocaleString('zh-CN')}\n\n`;

  if (lead.assigned_to) {
    message += `**负责人**: ${lead.assigned_to}\n`;
  }

  message += `\n---\n`;
  message += `Gallery 2.0 管理系统`;

  return message;
}