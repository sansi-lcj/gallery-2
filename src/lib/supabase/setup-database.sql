-- Complete Database Setup Script for Gallery 2.0
-- Run this script in your Supabase SQL editor to set up the complete database schema

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "http" SCHEMA extensions;

-- ============================================================================
-- TABLES
-- ============================================================================

-- Authors table for creator profiles
CREATE TABLE IF NOT EXISTS authors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) UNIQUE,
  avatar TEXT,
  name VARCHAR(255) NOT NULL,
  bio TEXT,
  location JSONB DEFAULT '{}', -- {country: string, state: string}
  site TEXT,
  social JSONB DEFAULT '{}', -- {x: string, instagram: string, linkedin: string}
  badges TEXT[] DEFAULT '{}',
  services TEXT[] DEFAULT '{}',
  contact_enabled BOOLEAN DEFAULT true,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collections table for author-curated work groupings
CREATE TABLE IF NOT EXISTS collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES authors(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  work_ids TEXT[] DEFAULT '{}', -- Array of work IDs from external API
  is_pinned BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Leads table for contact form submissions
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type VARCHAR(20) NOT NULL CHECK (type IN ('directed', 'global')),
  source_page VARCHAR(50) NOT NULL CHECK (source_page IN ('work', 'author', 'global_fab')),
  work_id TEXT, -- External API work ID
  author_id UUID REFERENCES authors(id),
  form_data JSONB NOT NULL, -- {name, email, company, country, state, category, budgetRange, message}
  status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN ('submitted', 'assigned', 'contacted', 'closed')),
  assigned_to UUID REFERENCES auth.users(id),
  wechat_notified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin users table for platform management
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) UNIQUE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  wechat_webhook_url TEXT,
  permissions JSONB DEFAULT '{"works": true, "authors": true, "leads": true}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Authors indexes
CREATE INDEX IF NOT EXISTS idx_authors_user_id ON authors(user_id);
CREATE INDEX IF NOT EXISTS idx_authors_verified ON authors(verified);
CREATE INDEX IF NOT EXISTS idx_authors_created_at ON authors(created_at);
CREATE INDEX IF NOT EXISTS idx_authors_name ON authors(name);

-- Collections indexes
CREATE INDEX IF NOT EXISTS idx_collections_author_id ON collections(author_id);
CREATE INDEX IF NOT EXISTS idx_collections_pinned ON collections(is_pinned);
CREATE INDEX IF NOT EXISTS idx_collections_sort_order ON collections(sort_order);

-- Leads indexes
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_author_id ON leads(author_id);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_work_id ON leads(work_id);
CREATE INDEX IF NOT EXISTS idx_leads_form_data_email ON leads USING GIN ((form_data->>'email'));

-- Admin users indexes
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users 
    WHERE user_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has specific permission
CREATE OR REPLACE FUNCTION has_permission(user_uuid UUID, permission_key TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users 
    WHERE user_id = user_uuid 
    AND permissions->>permission_key = 'true'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate lead form data
CREATE OR REPLACE FUNCTION validate_lead_form_data()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate required fields in form_data JSONB
  IF NEW.form_data IS NULL OR 
     NEW.form_data->>'name' IS NULL OR 
     NEW.form_data->>'email' IS NULL OR
     NEW.form_data->>'message' IS NULL THEN
    RAISE EXCEPTION 'Missing required form fields: name, email, and message are required';
  END IF;

  -- Validate email format
  IF NEW.form_data->>'email' !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;

  -- Validate type and source_page combination
  IF NEW.type = 'directed' AND (NEW.work_id IS NULL AND NEW.author_id IS NULL) THEN
    RAISE EXCEPTION 'Directed leads must have either work_id or author_id';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to automatically assign leads to authors
CREATE OR REPLACE FUNCTION auto_assign_directed_leads()
RETURNS TRIGGER AS $$
BEGIN
  -- For directed leads to authors, automatically assign to the author's user_id
  IF NEW.type = 'directed' AND NEW.author_id IS NOT NULL AND NEW.assigned_to IS NULL THEN
    SELECT user_id INTO NEW.assigned_to 
    FROM authors 
    WHERE id = NEW.author_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to notify WeChat Work about new leads
CREATE OR REPLACE FUNCTION notify_wechat_work()
RETURNS TRIGGER AS $$
DECLARE
  webhook_urls TEXT[];
  webhook_url TEXT;
  function_url TEXT;
BEGIN
  -- Get the Supabase project URL from settings
  SELECT current_setting('app.supabase_url', true) INTO function_url;
  
  -- If not set, try to construct from current database
  IF function_url IS NULL OR function_url = '' THEN
    function_url := 'https://' || current_setting('app.supabase_ref', true) || '.supabase.co';
  END IF;
  
  function_url := function_url || '/functions/v1/notify-wechat-work';

  -- Get all admin webhook URLs
  SELECT ARRAY(
    SELECT wechat_webhook_url 
    FROM admin_users 
    WHERE wechat_webhook_url IS NOT NULL 
    AND wechat_webhook_url != ''
  ) INTO webhook_urls;

  -- Send notification to each webhook URL
  FOREACH webhook_url IN ARRAY webhook_urls
  LOOP
    -- Call Edge Function to send WeChat Work notification
    PERFORM extensions.http_post(
      url := function_url,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.supabase_anon_key', true)
      ),
      body := jsonb_build_object(
        'leadId', NEW.id,
        'action', 'new_lead',
        'webhookUrl', webhook_url,
        'leadData', jsonb_build_object(
          'id', NEW.id,
          'type', NEW.type,
          'sourcePage', NEW.source_page,
          'workId', NEW.work_id,
          'authorId', NEW.author_id,
          'formData', NEW.form_data,
          'createdAt', NEW.created_at
        )
      )::text
    );
  END LOOP;

  -- Mark as notified
  NEW.wechat_notified = true;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle lead status changes
CREATE OR REPLACE FUNCTION handle_lead_status_change()
RETURNS TRIGGER AS $$
DECLARE
  webhook_urls TEXT[];
  webhook_url TEXT;
  function_url TEXT;
BEGIN
  -- Only notify if status actually changed
  IF OLD.status != NEW.status THEN
    -- Get the Supabase project URL
    SELECT current_setting('app.supabase_url', true) INTO function_url;
    
    IF function_url IS NULL OR function_url = '' THEN
      function_url := 'https://' || current_setting('app.supabase_ref', true) || '.supabase.co';
    END IF;
    
    function_url := function_url || '/functions/v1/notify-wechat-work';

    -- Get all admin webhook URLs
    SELECT ARRAY(
      SELECT wechat_webhook_url 
      FROM admin_users 
      WHERE wechat_webhook_url IS NOT NULL 
      AND wechat_webhook_url != ''
    ) INTO webhook_urls;

    -- Send notification to each webhook URL
    FOREACH webhook_url IN ARRAY webhook_urls
    LOOP
      PERFORM extensions.http_post(
        url := function_url,
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || current_setting('app.supabase_anon_key', true)
        ),
        body := jsonb_build_object(
          'leadId', NEW.id,
          'action', 'status_change',
          'webhookUrl', webhook_url,
          'oldStatus', OLD.status,
          'newStatus', NEW.status,
          'leadData', jsonb_build_object(
            'id', NEW.id,
            'type', NEW.type,
            'sourcePage', NEW.source_page,
            'workId', NEW.work_id,
            'authorId', NEW.author_id,
            'formData', NEW.form_data,
            'status', NEW.status,
            'assignedTo', NEW.assigned_to,
            'updatedAt', NEW.updated_at
          )
        )::text
      );
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Updated_at triggers
CREATE TRIGGER update_authors_updated_at BEFORE UPDATE ON authors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Lead validation and processing triggers
CREATE TRIGGER validate_lead_before_insert
  BEFORE INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION validate_lead_form_data();

CREATE TRIGGER auto_assign_leads
  BEFORE INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_directed_leads();

-- WeChat Work notification triggers
CREATE TRIGGER lead_wechat_notification
  AFTER INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION notify_wechat_work();

CREATE TRIGGER lead_status_change_notification
  AFTER UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION handle_lead_status_change();

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Authors table policies
CREATE POLICY "Authors are publicly readable" ON authors
  FOR SELECT USING (true);

CREATE POLICY "Authors can update own profile" ON authors
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Authors can insert own profile" ON authors
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all authors" ON authors
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'authors' = 'true'
    )
  );

-- Collections table policies
CREATE POLICY "Collections are publicly readable" ON collections
  FOR SELECT USING (true);

CREATE POLICY "Authors can manage own collections" ON collections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM authors 
      WHERE id = collections.author_id 
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all collections" ON collections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'authors' = 'true'
    )
  );

-- Leads table policies
CREATE POLICY "Admins can view all leads" ON leads
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'leads' = 'true'
    )
  );

CREATE POLICY "Admins can manage all leads" ON leads
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'leads' = 'true'
    )
  );

CREATE POLICY "Authors can view directed leads" ON leads
  FOR SELECT USING (
    author_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM authors 
      WHERE id = leads.author_id 
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view assigned leads" ON leads
  FOR SELECT USING (assigned_to = auth.uid());

CREATE POLICY "Anyone can submit leads" ON leads
  FOR INSERT WITH CHECK (true);

-- Admin users table policies
CREATE POLICY "Admins can view admin users" ON admin_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users existing_admin
      WHERE existing_admin.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage admin users" ON admin_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users existing_admin
      WHERE existing_admin.user_id = auth.uid()
    )
  );

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Insert a sample admin user (replace with actual user ID after authentication)
-- INSERT INTO admin_users (user_id, name, role, wechat_webhook_url) 
-- VALUES (
--   'your-auth-user-id-here',
--   'Admin User',
--   'admin',
--   'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=your-webhook-key'
-- );

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE 'Gallery 2.0 database schema setup completed successfully!';
  RAISE NOTICE 'Tables created: authors, collections, leads, admin_users';
  RAISE NOTICE 'Indexes created for performance optimization';
  RAISE NOTICE 'Row Level Security policies enabled';
  RAISE NOTICE 'Triggers set up for WeChat Work notifications';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Deploy the notify-wechat-work Edge Function';
  RAISE NOTICE '2. Configure environment variables for Supabase URL and keys';
  RAISE NOTICE '3. Add admin users to the admin_users table';
  RAISE NOTICE '4. Test the contact form and notification system';
END $$;