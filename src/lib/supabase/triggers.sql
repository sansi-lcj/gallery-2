-- Database triggers for Gallery 2.0
-- This file contains triggers for automated notifications and data processing

-- Function to notify WeChat Work about new leads
CREATE OR REPLACE FUNCTION notify_wechat_work()
RETURNS TRIGGER AS $
BEGIN
  -- Call Edge Function to send WeChat Work notification
  -- Using pg_net extension for HTTP requests
  PERFORM net.http_post(
    url := current_setting('app.supabase_url', true) || '/functions/v1/notify-wechat-work',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.supabase_service_role_key', true)
    ),
    body := jsonb_build_object(
      'leadId', NEW.id,
      'action', 'new_lead',
      'leadData', jsonb_build_object(
        'id', NEW.id,
        'type', NEW.type,
        'source_page', NEW.source_page,
        'work_id', NEW.work_id,
        'author_id', NEW.author_id,
        'form_data', NEW.form_data,
        'status', NEW.status,
        'created_at', NEW.created_at
      )
    )::text
  );
  
  RETURN NEW;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for WeChat Work notifications on new leads
DROP TRIGGER IF EXISTS lead_wechat_notification ON leads;
CREATE TRIGGER lead_wechat_notification
  AFTER INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION notify_wechat_work();

-- Function to update lead status and send notifications
CREATE OR REPLACE FUNCTION handle_lead_status_change()
RETURNS TRIGGER AS $
BEGIN
  -- Only notify if status actually changed
  IF OLD.status != NEW.status THEN
    PERFORM net.http_post(
      url := current_setting('app.supabase_url', true) || '/functions/v1/notify-wechat-work',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.supabase_service_role_key', true)
      ),
      body := jsonb_build_object(
        'leadId', NEW.id,
        'action', 'status_change',
        'oldStatus', OLD.status,
        'newStatus', NEW.status,
        'leadData', jsonb_build_object(
          'id', NEW.id,
          'type', NEW.type,
          'source_page', NEW.source_page,
          'work_id', NEW.work_id,
          'author_id', NEW.author_id,
          'form_data', NEW.form_data,
          'status', NEW.status,
          'assigned_to', NEW.assigned_to,
          'updated_at', NEW.updated_at
        )
      )::text
    );
  END IF;

  RETURN NEW;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for lead status changes
DROP TRIGGER IF EXISTS lead_status_change_notification ON leads;
CREATE TRIGGER lead_status_change_notification
  AFTER UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION handle_lead_status_change();

-- Function to validate lead form data
CREATE OR REPLACE FUNCTION validate_lead_form_data()
RETURNS TRIGGER AS $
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
$ LANGUAGE plpgsql;

-- Trigger for lead validation
DROP TRIGGER IF EXISTS validate_lead_before_insert ON leads;
CREATE TRIGGER validate_lead_before_insert
  BEFORE INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION validate_lead_form_data();

-- Function to automatically assign leads to authors
CREATE OR REPLACE FUNCTION auto_assign_directed_leads()
RETURNS TRIGGER AS $
BEGIN
  -- For directed leads to authors, automatically assign to the author's user_id
  IF NEW.type = 'directed' AND NEW.author_id IS NOT NULL AND NEW.assigned_to IS NULL THEN
    SELECT user_id INTO NEW.assigned_to 
    FROM authors 
    WHERE id = NEW.author_id;
  END IF;

  RETURN NEW;
END;
$ LANGUAGE plpgsql;

-- Trigger for auto-assignment
DROP TRIGGER IF EXISTS auto_assign_leads ON leads;
CREATE TRIGGER auto_assign_leads
  BEFORE INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_directed_leads();