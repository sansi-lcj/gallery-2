# Gallery 2.0 Database Setup

This directory contains all the database schema, security policies, and setup scripts for the Gallery 2.0 platform.

## Files Overview

- `setup-database.sql` - Complete database setup script (run this first)
- `schema.sql` - Database tables and indexes only
- `rls-policies.sql` - Row Level Security policies
- `triggers.sql` - Database triggers for automation
- `edge-functions/notify-wechat-work.ts` - WeChat Work notification Edge Function
- `README.md` - This setup guide

## Quick Setup

### 1. Database Schema Setup

Run the complete setup script in your Supabase SQL editor:

```sql
-- Copy and paste the contents of setup-database.sql
-- This will create all tables, indexes, policies, and triggers
```

### 2. Deploy Edge Function

Deploy the WeChat Work notification Edge Function:

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Deploy the Edge Function
supabase functions deploy notify-wechat-work --project-ref your-project-ref
```

### 3. Environment Configuration

Set up the required environment variables in your Supabase project settings:

```bash
# In Supabase Dashboard > Settings > API
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# For the Edge Function
ADMIN_DASHBOARD_URL=https://your-domain.com/admin
```

### 4. Create Admin User

After setting up authentication, create your first admin user:

```sql
-- Replace 'your-auth-user-id' with the actual user ID from auth.users
INSERT INTO admin_users (user_id, name, role, wechat_webhook_url) 
VALUES (
  'your-auth-user-id-here',
  'Admin User',
  'admin',
  'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=your-webhook-key'
);
```

## Database Schema

### Tables

#### `authors`
Stores creator profiles and portfolio information.
- Links to Supabase Auth for user management
- Includes social media links, badges, and services offered
- Public read access, author self-management

#### `collections`
Author-curated work groupings for portfolio organization.
- References work IDs from existing API data
- Support for pinned collections and custom sorting
- Linked to authors with proper access controls

#### `leads`
Captures all contact form submissions (directed and global).
- Stores form data as JSONB for flexibility
- Tracks lead status, assignment, and notification history
- Automated WeChat Work notifications via database triggers

#### `admin_users`
Role-based access control for platform management.
- Configurable permissions for different admin functions
- WeChat webhook configuration per admin user

### Security Features

#### Row Level Security (RLS)
- **Authors**: Public read, self-management, admin override
- **Collections**: Public read, author ownership, admin override
- **Leads**: Admin access, author visibility for directed leads, assignment-based access
- **Admin Users**: Admin-only access with role verification

#### Data Validation
- Email format validation for leads
- Required field validation for contact forms
- Type consistency checks for directed vs global leads

#### Automated Processing
- Auto-assignment of directed leads to authors
- WeChat Work notifications for new leads and status changes
- Timestamp management with updated_at triggers

## WeChat Work Integration

### Notification Types

1. **New Lead Notifications**
   - Triggered when a new lead is submitted
   - Includes all form data and context
   - Sent to all configured admin webhook URLs

2. **Status Change Notifications**
   - Triggered when lead status is updated
   - Shows old and new status
   - Includes lead details and admin dashboard link

### Message Format

Notifications are sent in Markdown format with:
- Lead type and source information
- Customer contact details
- Project requirements and budget
- Direct link to admin dashboard
- Timestamp in Chinese locale

### Configuration

Configure WeChat Work webhooks in the `admin_users` table:

```sql
UPDATE admin_users 
SET wechat_webhook_url = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=your-key'
WHERE user_id = 'your-user-id';
```

## Performance Optimization

### Indexes Created

- **Authors**: user_id, verified status, creation date, name
- **Collections**: author_id, pinned status, sort order
- **Leads**: type, status, author_id, assigned_to, creation date, work_id, email (GIN)
- **Admin Users**: user_id, role

### Query Optimization

- JSONB indexes for email lookups in lead form data
- Composite indexes for common filter combinations
- Foreign key indexes for join performance

## Testing the Setup

### 1. Test Database Connection

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database } from './types/database';

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Test connection
const { data, error } = await supabase.from('authors').select('count');
console.log('Database connection:', error ? 'Failed' : 'Success');
```

### 2. Test Lead Submission

```typescript
const { data, error } = await supabase
  .from('leads')
  .insert({
    type: 'global',
    source_page: 'global_fab',
    form_data: {
      name: 'Test User',
      email: 'test@example.com',
      message: 'Test message'
    }
  });
```

### 3. Test WeChat Work Notification

Submit a lead through the form and check:
- Lead appears in the database
- `wechat_notified` is set to `true`
- WeChat Work group receives notification

## Troubleshooting

### Common Issues

1. **Edge Function Not Deploying**
   - Check Supabase CLI is logged in
   - Verify project reference is correct
   - Ensure function file is in correct directory

2. **WeChat Work Notifications Not Sending**
   - Verify webhook URL is correct
   - Check Edge Function logs in Supabase dashboard
   - Ensure `http` extension is enabled

3. **RLS Policies Blocking Access**
   - Check user authentication status
   - Verify admin_users table has correct entries
   - Test with service role key for debugging

4. **Trigger Errors**
   - Check function syntax in SQL editor
   - Verify all referenced tables exist
   - Test triggers with sample data

### Debug Queries

```sql
-- Check if user is admin
SELECT is_admin('user-id-here');

-- Check user permissions
SELECT has_permission('user-id-here', 'leads');

-- View recent leads
SELECT * FROM leads ORDER BY created_at DESC LIMIT 10;

-- Check webhook configurations
SELECT name, wechat_webhook_url FROM admin_users WHERE wechat_webhook_url IS NOT NULL;
```

## Migration and Updates

When updating the schema:

1. Create migration files for changes
2. Test in development environment first
3. Backup production data before applying
4. Update TypeScript types accordingly
5. Deploy Edge Function updates if needed

## Security Considerations

- Never expose service role key in client-side code
- Regularly rotate webhook URLs
- Monitor Edge Function logs for suspicious activity
- Use environment variables for all sensitive configuration
- Implement rate limiting for contact forms if needed