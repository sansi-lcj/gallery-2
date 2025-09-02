/**
 * Admin Settings Component
 * Requirement 7.1: Admin settings and configuration management
 */

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAdminAuth } from '@/components/admin/auth/admin-auth-provider';
import { useUpsertAdminUser } from '@/lib/api/hooks/supabase';
import { testWeChatWorkWebhook } from '@/lib/api/services/wechat-work';

export function AdminSettings() {
  const { adminUser } = useAdminAuth();
  const [wechatWebhookUrl, setWechatWebhookUrl] = useState(adminUser?.wechatWebhookUrl || '');
  const [permissions, setPermissions] = useState(adminUser?.permissions || {
    works: true,
    authors: true,
    leads: true,
  });
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; error?: string } | null>(null);

  const upsertAdminUserMutation = useUpsertAdminUser();

  const handleSaveSettings = async () => {
    if (!adminUser) return;

    try {
      await upsertAdminUserMutation.mutateAsync({
        id: adminUser.id,
        userId: adminUser.userId,
        name: adminUser.name,
        role: adminUser.role,
        wechatWebhookUrl,
        permissions,
        updatedAt: new Date().toISOString(),
      });
      
      // Show success message
      console.log('Settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handlePermissionChange = (permission: string, enabled: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [permission]: enabled,
    }));
  };

  const handleTestWebhook = async () => {
    if (!wechatWebhookUrl) {
      setTestResult({ success: false, error: 'Please enter a webhook URL first' });
      return;
    }

    setIsTestingWebhook(true);
    setTestResult(null);

    try {
      const testMessage = `## 🧪 WeChat Work 集成测试\n\n` +
        `**测试时间**: ${new Date().toLocaleString('zh-CN')}\n` +
        `**状态**: 连接成功\n\n` +
        `如果您收到此消息，说明 WeChat Work 通知系统已正确配置。\n\n` +
        `---\n` +
        `Gallery 2.0 管理系统`;

      const result = await testWeChatWorkWebhook({
        webhookUrl: wechatWebhookUrl,
        message: testMessage,
        type: 'markdown',
      });

      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsTestingWebhook(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={adminUser?.name || ''}
                disabled
                className="bg-gray-50"
              />
            </div>
            <div>
              <Label htmlFor="role">Role</Label>
              <Input
                id="role"
                value={adminUser?.role || ''}
                disabled
                className="bg-gray-50"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Permissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="works-permission">Works Management</Label>
                <p className="text-sm text-gray-500">Manage VR works and approval workflow</p>
              </div>
              <Switch
                id="works-permission"
                checked={permissions.works}
                onCheckedChange={(checked) => handlePermissionChange('works', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="authors-permission">Authors Management</Label>
                <p className="text-sm text-gray-500">Manage author profiles and verification</p>
              </div>
              <Switch
                id="authors-permission"
                checked={permissions.authors}
                onCheckedChange={(checked) => handlePermissionChange('authors', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="leads-permission">Leads Management</Label>
                <p className="text-sm text-gray-500">Access and manage contact form submissions</p>
              </div>
              <Switch
                id="leads-permission"
                checked={permissions.leads}
                onCheckedChange={(checked) => handlePermissionChange('leads', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WeChat Work Integration */}
      <Card>
        <CardHeader>
          <CardTitle>WeChat Work Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="wechat-webhook">Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                id="wechat-webhook"
                type="url"
                placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=..."
                value={wechatWebhookUrl}
                onChange={(e) => setWechatWebhookUrl(e.target.value)}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleTestWebhook}
                disabled={isTestingWebhook || !wechatWebhookUrl}
              >
                {isTestingWebhook ? 'Testing...' : 'Test'}
              </Button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              WeChat Work webhook URL for receiving lead notifications. Get this from your WeChat Work group bot settings.
            </p>
            
            {testResult && (
              <div className={`mt-2 p-3 rounded-lg ${
                testResult.success 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {testResult.success ? '✅ Test Successful' : '❌ Test Failed'}
                  </span>
                </div>
                {testResult.error && (
                  <p className="text-sm mt-1">{testResult.error}</p>
                )}
                {testResult.success && (
                  <p className="text-sm mt-1">
                    Check your WeChat Work group for the test message.
                  </p>
                )}
              </div>
            )}
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Setup Instructions:</h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Open your WeChat Work group</li>
              <li>Go to Group Settings → Group Bots</li>
              <li>Add a new bot and copy the webhook URL</li>
              <li>Paste the URL above and save settings</li>
            </ol>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <h4 className="font-medium text-yellow-900 mb-2">Notification Types:</h4>
            <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
              <li>New lead submissions (immediate)</li>
              <li>Lead status changes (when assigned/contacted/closed)</li>
              <li>Formatted with lead details and customer information</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSaveSettings}
          disabled={upsertAdminUserMutation.isPending}
        >
          {upsertAdminUserMutation.isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}