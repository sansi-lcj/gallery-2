-- Row Level Security Policies for Gallery 2.0
-- This file contains all RLS policies for secure data access

-- Enable RLS on all tables
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Authors table policies
-- Public read access for all authors
CREATE POLICY "Authors are publicly readable" ON authors
  FOR SELECT USING (true);

-- Authors can update their own profiles
CREATE POLICY "Authors can update own profile" ON authors
  FOR UPDATE USING (auth.uid() = user_id);

-- Authors can insert their own profile
CREATE POLICY "Authors can insert own profile" ON authors
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can manage all authors
CREATE POLICY "Admins can manage all authors" ON authors
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'authors' = 'true'
    )
  );

-- Collections table policies
-- Public read access for all collections
CREATE POLICY "Collections are publicly readable" ON collections
  FOR SELECT USING (true);

-- Authors can manage their own collections
CREATE POLICY "Authors can manage own collections" ON collections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM authors 
      WHERE id = collections.author_id 
      AND user_id = auth.uid()
    )
  );

-- Admins can manage all collections
CREATE POLICY "Admins can manage all collections" ON collections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'authors' = 'true'
    )
  );

-- Leads table policies
-- Admins can view all leads
CREATE POLICY "Admins can view all leads" ON leads
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'leads' = 'true'
    )
  );

-- Admins can manage all leads
CREATE POLICY "Admins can manage all leads" ON leads
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid() 
      AND permissions->>'leads' = 'true'
    )
  );

-- Authors can view leads directed to them
CREATE POLICY "Authors can view directed leads" ON leads
  FOR SELECT USING (
    author_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM authors 
      WHERE id = leads.author_id 
      AND user_id = auth.uid()
    )
  );

-- Users can view leads assigned to them
CREATE POLICY "Users can view assigned leads" ON leads
  FOR SELECT USING (assigned_to = auth.uid());

-- Anyone can insert leads (for contact forms)
CREATE POLICY "Anyone can submit leads" ON leads
  FOR INSERT WITH CHECK (true);

-- Admin users table policies
-- Only existing admins can view admin users
CREATE POLICY "Admins can view admin users" ON admin_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users existing_admin
      WHERE existing_admin.user_id = auth.uid()
    )
  );

-- Only existing admins can manage admin users
CREATE POLICY "Admins can manage admin users" ON admin_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users existing_admin
      WHERE existing_admin.user_id = auth.uid()
    )
  );

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users 
    WHERE user_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user has specific permission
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