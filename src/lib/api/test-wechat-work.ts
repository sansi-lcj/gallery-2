/**
 * Test script for WeChat Work notification system
 * Run this to test the WeChat Work integration
 */

import { createClient } from '@/lib/supabase/client';
import { testWeChatWorkWebhook } from './services/wechat-work';

/**
 * Test WeChat Work webhook directly
 */
export async function testWebhookDirect(webhookUrl: string): Promise<void> {
  console.log('Testing WeChat Work webhook directly...');
  
  const testMessage = `## 🧪 WeChat Work 集成测试\n\n` +
    `**测试时间**: ${new Date().toLocaleString('zh-CN')}\n` +
    `**状态**: 连接成功\n\n` +
    `如果您收到此消息，说明 WeChat Work 通知系统已正确配置。\n\n` +
    `---\n` +
    `Gallery 2.0 管理系统`;

  try {
    const result = await testWeChatWorkWebhook({
      webhookUrl,
      message: testMessage,
      type: 'markdown',
    });

    if (result.success) {
      console.log('✅ Direct webhook test successful');
    } else {
      console.error('❌ Direct webhook test failed:', result.error);
    }
  } catch (error) {
    console.error('❌ Direct webhook test error:', error);
  }
}

/**
 * Test WeChat Work notification through Edge Function
 */
export async function testEdgeFunction(): Promise<void> {
  console.log('Testing WeChat Work notification through Edge Function...');
  
  const supabase = createClient();
  
  try {
    const { data, error } = await supabase.functions.invoke('notify-wechat-work', {
      body: {
        leadId: 'test-' + Date.now(),
        action: 'test_notification',
        message: `## 🧪 Edge Function 测试\n\n` +
          `**测试时间**: ${new Date().toLocaleString('zh-CN')}\n` +
          `**来源**: Supabase Edge Function\n\n` +
          `Edge Function 测试成功！\n\n` +
          `---\n` +
          `Gallery 2.0 管理系统`,
      },
    });

    if (error) {
      console.error('❌ Edge Function test failed:', error);
    } else {
      console.log('✅ Edge Function test result:', data);
    }
  } catch (error) {
    console.error('❌ Edge Function test error:', error);
  }
}

/**
 * Test complete notification flow with a sample lead
 */
export async function testCompleteFlow(): Promise<void> {
  console.log('Testing complete WeChat Work notification flow...');
  
  const supabase = createClient();
  
  try {
    // Create a test lead
    const testLead = {
      type: 'global' as const,
      source_page: 'global_fab' as const,
      form_data: {
        name: 'Test User',
        email: 'test@example.com',
        company: 'Test Company',
        country: 'China',
        state: 'Beijing',
        category: 'Real Estate',
        budgetRange: '$10,000 - $50,000',
        message: 'This is a test message for WeChat Work notification system.',
      },
      status: 'submitted' as const,
    };

    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert(testLead)
      .select()
      .single();

    if (leadError) {
      console.error('❌ Failed to create test lead:', leadError);
      return;
    }

    console.log('✅ Test lead created:', lead.id);
    
    // The database trigger should automatically send the WeChat notification
    // Wait a moment and check if the lead was marked as notified
    setTimeout(async () => {
      const { data: updatedLead } = await supabase
        .from('leads')
        .select('wechat_notified')
        .eq('id', lead.id)
        .single();

      if (updatedLead?.wechat_notified) {
        console.log('✅ Complete flow test successful - lead was notified');
      } else {
        console.log('⚠️ Complete flow test - notification status not updated (check triggers)');
      }

      // Clean up test lead
      await supabase.from('leads').delete().eq('id', lead.id);
      console.log('🧹 Test lead cleaned up');
    }, 3000);

  } catch (error) {
    console.error('❌ Complete flow test error:', error);
  }
}

/**
 * Run all tests
 */
export async function runAllTests(webhookUrl?: string): Promise<void> {
  console.log('🚀 Starting WeChat Work notification system tests...\n');

  if (webhookUrl) {
    await testWebhookDirect(webhookUrl);
    console.log('');
  }

  await testEdgeFunction();
  console.log('');

  await testCompleteFlow();
  
  console.log('\n✨ All tests completed!');
}

// Example usage:
// import { runAllTests } from '@/lib/api/test-wechat-work';
// runAllTests('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY');