# WeChat Work Notification System Setup

This document provides instructions for setting up the WeChat Work notification system for Gallery 2.0.

## Overview

The WeChat Work notification system automatically sends notifications to configured WeChat Work groups when:
- New leads are submitted through contact forms
- Lead status changes (assigned, contacted, closed)
- Manual notifications are triggered by admins

## Architecture

```
Contact Form → Supabase Database → Database Trigger → Edge Function → WeChat Work API
```

## Setup Instructions

### 1. WeChat Work Configuration

1. **Create a WeChat Work Group Bot**:
   - Open your WeChat Work group
   - Go to Group Settings → Group Bots
   - Add a new bot and give it a name (e.g., "Gallery 2.0 Notifications")
   - Copy the webhook URL (format: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=...`)

2. **Configure Multiple Groups** (Optional):
   - Repeat the above process for additional groups
   - Each admin user can configure their own webhook URL

### 2. Database Setup

1. **Enable Required Extensions**:
   ```sql
   CREATE EXTENSION IF NOT EXISTS pg_net;
   ```

2. **Configure Database Settings**:
   In your Supabase dashboard, go to Settings → Database and add these configuration variables:
   ```
   app.supabase_url = 'https://your-project.supabase.co'
   app.supabase_service_role_key = 'your-service-role-key'
   ```

3. **Run Setup Script**:
   Execute the setup script in your Supabase SQL editor:
   ```sql
   \i src/lib/supabase/setup-wechat-notifications.sql
   ```

### 3. Edge Function Deployment

1. **Install Supabase CLI** (if not already installed):
   ```bash
   npm install -g supabase
   ```

2. **Deploy the Edge Function**:
   ```bash
   supabase functions deploy notify-wechat-work
   ```

3. **Verify Deployment**:
   Check that the function is deployed in your Supabase dashboard under Edge Functions.

### 4. Admin Configuration

1. **Access Admin Settings**:
   - Log in to the admin panel
   - Navigate to Settings

2. **Configure WeChat Webhook**:
   - Paste your WeChat Work webhook URL
   - Click "Test" to verify the connection
   - Save settings

3. **Test the System**:
   - Use the test button to send a test message
   - Submit a test lead through the contact form
   - Verify notifications are received in WeChat Work

## Features

### Automatic Notifications

- **New Lead Notifications**: Sent immediately when a lead is submitted
- **Status Change Notifications**: Sent when lead status is updated
- **Rich Formatting**: Messages include all relevant lead information

### Manual Controls

- **Test Notifications**: Admins can test webhook connections
- **Manual Triggers**: Admins can manually send notifications for existing leads
- **Notification Status**: Visual indicators show which leads have been notified

### Message Format

New lead notifications include:
- Lead type (directed/global) and source page
- Customer information (name, email, company, location)
- Project details (category, budget range)
- Customer message
- Target author information (for directed leads)
- Lead ID and status

## Troubleshooting

### Common Issues

1. **Notifications Not Sending**:
   - Check that pg_net extension is enabled
   - Verify database configuration variables are set
   - Ensure Edge Function is deployed
   - Check webhook URL is correct

2. **Test Button Fails**:
   - Verify webhook URL format
   - Check WeChat Work group bot is active
   - Ensure network connectivity

3. **Database Trigger Not Working**:
   - Check that triggers are created properly
   - Verify database permissions
   - Review Supabase logs for errors

### Debug Steps

1. **Check Edge Function Logs**:
   ```bash
   supabase functions logs notify-wechat-work
   ```

2. **Test Direct Webhook**:
   ```typescript
   import { testWebhookDirect } from '@/lib/api/test-wechat-work';
   testWebhookDirect('your-webhook-url');
   ```

3. **Run Complete Test Suite**:
   ```typescript
   import { runAllTests } from '@/lib/api/test-wechat-work';
   runAllTests('your-webhook-url');
   ```

### Database Queries for Debugging

```sql
-- Check notification status of recent leads
SELECT id, type, wechat_notified, created_at 
FROM leads 
ORDER BY created_at DESC 
LIMIT 10;

-- Check admin webhook configurations
SELECT name, wechat_webhook_url 
FROM admin_users 
WHERE wechat_webhook_url IS NOT NULL;

-- Check trigger exists
SELECT trigger_name, event_manipulation, action_statement 
FROM information_schema.triggers 
WHERE trigger_name = 'lead_wechat_notification';
```

## Security Considerations

- Webhook URLs contain sensitive keys - store securely
- Use HTTPS for all webhook communications
- Limit webhook access to authorized admin users only
- Regularly rotate webhook keys if compromised

## Monitoring

- Monitor notification success rates in admin dashboard
- Check Edge Function logs for errors
- Set up alerts for failed notifications
- Review WeChat Work message delivery status

## Support

For issues with the WeChat Work notification system:
1. Check this documentation first
2. Review Supabase logs and error messages
3. Test individual components (webhook, Edge Function, database trigger)
4. Contact system administrator with specific error details