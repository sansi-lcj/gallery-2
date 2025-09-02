-- Gallery 2.0 Database Schema
-- This file contains the complete database schema for the Gallery 2.0 platform

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_authors_user_id ON authors(user_id);
CREATE INDEX IF NOT EXISTS idx_authors_verified ON authors(verified);
CREATE INDEX IF NOT EXISTS idx_authors_created_at ON authors(created_at);

CREATE INDEX IF NOT EXISTS idx_collections_author_id ON collections(author_id);
CREATE INDEX IF NOT EXISTS idx_collections_pinned ON collections(is_pinned);
CREATE INDEX IF NOT EXISTS idx_collections_sort_order ON collections(sort_order);

CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_author_id ON leads(author_id);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_work_id ON leads(work_id);

CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_authors_updated_at BEFORE UPDATE ON authors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();--
 User interactions tables for likes, favorites, and comments
-- Requirements: 6.1, 6.2, 6.3, 6.4

-- Work likes table
CREATE TABLE IF NOT EXISTS work_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_id TEXT NOT NULL, -- External API work ID
  user_id TEXT NOT NULL, -- User identifier (could be session ID or auth user ID)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(work_id, user_id)
);

-- Work favorites table
CREATE TABLE IF NOT EXISTS work_favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_id TEXT NOT NULL, -- External API work ID
  user_id TEXT NOT NULL, -- User identifier
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(work_id, user_id)
);

-- Work metrics table for aggregated counts
CREATE TABLE IF NOT EXISTS work_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_id TEXT NOT NULL UNIQUE, -- External API work ID
  likes INTEGER DEFAULT 0,
  favorites INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_id TEXT NOT NULL, -- External API work ID
  user_id TEXT NOT NULL, -- User identifier
  author_name VARCHAR(255) NOT NULL,
  author_avatar TEXT,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE, -- For replies
  likes INTEGER DEFAULT 0,
  dislikes INTEGER DEFAULT 0,
  is_reported BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comment interactions table (likes, dislikes)
CREATE TABLE IF NOT EXISTS comment_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('like', 'dislike')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(comment_id, user_id)
);

-- Comment reports table
CREATE TABLE IF NOT EXISTS comment_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recommendation views tracking table
CREATE TABLE IF NOT EXISTS recommendation_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_id TEXT NOT NULL,
  recommendation_type VARCHAR(50) NOT NULL,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for user interactions
CREATE INDEX IF NOT EXISTS idx_work_likes_work_id ON work_likes(work_id);
CREATE INDEX IF NOT EXISTS idx_work_likes_user_id ON work_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_work_likes_created_at ON work_likes(created_at);

CREATE INDEX IF NOT EXISTS idx_work_favorites_work_id ON work_favorites(work_id);
CREATE INDEX IF NOT EXISTS idx_work_favorites_user_id ON work_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_work_favorites_created_at ON work_favorites(created_at);

CREATE INDEX IF NOT EXISTS idx_work_metrics_work_id ON work_metrics(work_id);
CREATE INDEX IF NOT EXISTS idx_work_metrics_updated_at ON work_metrics(updated_at);

CREATE INDEX IF NOT EXISTS idx_comments_work_id ON comments(work_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at);

CREATE INDEX IF NOT EXISTS idx_comment_interactions_comment_id ON comment_interactions(comment_id);
CREATE INDEX IF NOT EXISTS idx_comment_interactions_user_id ON comment_interactions(user_id);

CREATE INDEX IF NOT EXISTS idx_comment_reports_comment_id ON comment_reports(comment_id);
CREATE INDEX IF NOT EXISTS idx_comment_reports_status ON comment_reports(status);

CREATE INDEX IF NOT EXISTS idx_recommendation_views_work_id ON recommendation_views(work_id);
CREATE INDEX IF NOT EXISTS idx_recommendation_views_type ON recommendation_views(recommendation_type);
CREATE INDEX IF NOT EXISTS idx_recommendation_views_viewed_at ON recommendation_views(viewed_at);

-- Create triggers for updated_at columns
CREATE TRIGGER update_work_metrics_updated_at BEFORE UPDATE ON work_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Database functions for metrics management
CREATE OR REPLACE FUNCTION increment_work_likes(work_uuid TEXT)
RETURNS VOID AS $
BEGIN
  INSERT INTO work_metrics (work_id, likes, updated_at)
  VALUES (work_uuid, 1, NOW())
  ON CONFLICT (work_id)
  DO UPDATE SET 
    likes = work_metrics.likes + 1,
    updated_at = NOW();
END;
$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrement_work_likes(work_uuid TEXT)
RETURNS VOID AS $
BEGIN
  INSERT INTO work_metrics (work_id, likes, updated_at)
  VALUES (work_uuid, 0, NOW())
  ON CONFLICT (work_id)
  DO UPDATE SET 
    likes = GREATEST(0, work_metrics.likes - 1),
    updated_at = NOW();
END;
$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION increment_work_favorites(work_uuid TEXT)
RETURNS VOID AS $
BEGIN
  INSERT INTO work_metrics (work_id, favorites, updated_at)
  VALUES (work_uuid, 1, NOW())
  ON CONFLICT (work_id)
  DO UPDATE SET 
    favorites = work_metrics.favorites + 1,
    updated_at = NOW();
END;
$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrement_work_favorites(work_uuid TEXT)
RETURNS VOID AS $
BEGIN
  INSERT INTO work_metrics (work_id, favorites, updated_at)
  VALUES (work_uuid, 0, NOW())
  ON CONFLICT (work_id)
  DO UPDATE SET 
    favorites = GREATEST(0, work_metrics.favorites - 1),
    updated_at = NOW();
END;
$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_comment_metrics(comment_uuid UUID)
RETURNS VOID AS $
BEGIN
  UPDATE comments 
  SET 
    likes = (
      SELECT COUNT(*) 
      FROM comment_interactions 
      WHERE comment_id = comment_uuid AND type = 'like'
    ),
    dislikes = (
      SELECT COUNT(*) 
      FROM comment_interactions 
      WHERE comment_id = comment_uuid AND type = 'dislike'
    ),
    updated_at = NOW()
  WHERE id = comment_uuid;
END;
$ LANGUAGE plpgsql;

-- Function to increment work views
CREATE OR REPLACE FUNCTION increment_work_views(work_uuid TEXT)
RETURNS VOID AS $
BEGIN
  INSERT INTO work_metrics (work_id, views, updated_at)
  VALUES (work_uuid, 1, NOW())
  ON CONFLICT (work_id)
  DO UPDATE SET 
    views = work_metrics.views + 1,
    updated_at = NOW();
END;
$ LANGUAGE plpgsql;