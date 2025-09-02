-- Setup script for WeChat Work notification system
-- Run this script to enable WeChat Work notifications for new leads

-- Enable the pg_net extension for HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Set up configuration for Supabase URL and service role key
-- These should be set as database settings in your Supabase dashboard:
-- app.supabase_url = 'https://your-project.supabase.co'
-- app.supabase_service_role_key = 'your-service-role-key'

-- Verify the configuration
DO $
BEGIN
  IF current_setting('app.supabase_url', true) IS NULL THEN
    RAISE NOTICE 'Warning: app.supabase_url is not set. Please configure it in your Supabase dashboard.';
  END IF;
  
  IF current_setting('app.supabase_service_role_key', true) IS NULL THEN
    RAISE NOTICE 'Warning: app.supabase_service_role_key is not set. Please configure it in your Supabase dashboard.';
  END IF;
END;
$;

-- Create the notification function and triggers
\i triggers.sql

-- Test the notification system (optional)
-- Uncomment the following lines to test with a sample lead:

/*
INSERT INTO leads (
  type,
  source_page,
  work_id,
  form_data,
  status
) VALUES (
  'global',
  'global_fab',
  NULL,
  '{
    "name": "Test User",
    "email": "test@example.com",
    "company": "Test Company",
    "country": "China",
    "state": "Beijing",
    "category": "Real Estate",
    "budgetRange": "$10,000 - $50,000",
    "message": "This is a test message for WeChat Work notification system."
  }'::jsonb,
  'submitted'
);
*/

-- Grant necessary permissions
GRANT USAGE ON SCHEMA net TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA net TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA net TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA net TO postgres, anon, authenticated, service_role;

-- Success message
SELECT 'WeChat Work notification system setup completed successfully!' as status;