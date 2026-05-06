-- Launch Preparation Migration: Analytics, Error Logging, and Enhanced Security
-- Timestamp: 20260317000000

-- ── 1. Platform Events Table (AI usage, project views, section views, search) ──
CREATE TABLE IF NOT EXISTS public.platform_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}'::JSONB,
  page TEXT DEFAULT '',
  user_agent TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_platform_events_type ON public.platform_events(event_type);
CREATE INDEX IF NOT EXISTS idx_platform_events_created ON public.platform_events(created_at);
CREATE INDEX IF NOT EXISTS idx_platform_events_page ON public.platform_events(page);

-- ── 2. Error Logs Table ──
CREATE TABLE IF NOT EXISTS public.error_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  error_message TEXT NOT NULL DEFAULT '',
  error_stack TEXT DEFAULT '',
  component_stack TEXT DEFAULT '',
  page TEXT DEFAULT '',
  user_agent TEXT DEFAULT '',
  resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_error_logs_created ON public.error_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_error_logs_resolved ON public.error_logs(resolved);

-- ── 3. Data Backup Snapshots Table ──
CREATE TABLE IF NOT EXISTS public.data_backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type TEXT NOT NULL DEFAULT 'manual',
  table_name TEXT NOT NULL,
  row_count INTEGER DEFAULT 0,
  backup_data JSONB DEFAULT '{}'::JSONB,
  created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_data_backups_type ON public.data_backups(backup_type);
CREATE INDEX IF NOT EXISTS idx_data_backups_table ON public.data_backups(table_name);
CREATE INDEX IF NOT EXISTS idx_data_backups_created ON public.data_backups(created_at);

-- ── 4. Add view_count to projects for tracking ──
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;

-- ── 5. RLS Policies ──
ALTER TABLE public.platform_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.error_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_backups ENABLE ROW LEVEL SECURITY;

-- platform_events: public insert, admin read
DROP POLICY IF EXISTS "public_insert_platform_events" ON public.platform_events;
CREATE POLICY "public_insert_platform_events"
ON public.platform_events FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "admin_read_platform_events" ON public.platform_events;
CREATE POLICY "admin_read_platform_events"
ON public.platform_events FOR SELECT TO authenticated
USING (public.is_admin_user());

-- error_logs: public insert (for client-side error reporting), admin read/update
DROP POLICY IF EXISTS "public_insert_error_logs" ON public.error_logs;
CREATE POLICY "public_insert_error_logs"
ON public.error_logs FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "admin_manage_error_logs" ON public.error_logs;
CREATE POLICY "admin_manage_error_logs"
ON public.error_logs FOR ALL TO authenticated
USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- data_backups: admin only
DROP POLICY IF EXISTS "admin_manage_data_backups" ON public.data_backups;
CREATE POLICY "admin_manage_data_backups"
ON public.data_backups FOR ALL TO authenticated
USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- ── 6. Function: Increment project view count ──
CREATE OR REPLACE FUNCTION public.increment_project_view(project_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.projects
  SET view_count = COALESCE(view_count, 0) + 1
  WHERE id = project_uuid;
END;
$$;

-- ── 7. Function: Create data backup snapshot ──
CREATE OR REPLACE FUNCTION public.create_backup_snapshot(p_table_name TEXT, p_created_by UUID DEFAULT NULL)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_backup_id UUID := gen_random_uuid();
  v_row_count INTEGER := 0;
  v_data JSONB := '[]'::JSONB;
BEGIN
  -- Only allow backing up known tables
  IF p_table_name NOT IN ('projects', 'journey_milestones', 'experiments', 'content_sections') THEN
    RAISE EXCEPTION 'Backup not allowed for table: %', p_table_name;
  END IF;

  IF p_table_name = 'projects' THEN
    SELECT COUNT(*), jsonb_agg(row_to_json(t))
    INTO v_row_count, v_data
    FROM public.projects t;
  ELSIF p_table_name = 'journey_milestones' THEN
    SELECT COUNT(*), jsonb_agg(row_to_json(t))
    INTO v_row_count, v_data
    FROM public.journey_milestones t;
  ELSIF p_table_name = 'experiments' THEN
    SELECT COUNT(*), jsonb_agg(row_to_json(t))
    INTO v_row_count, v_data
    FROM public.experiments t;
  ELSIF p_table_name = 'content_sections' THEN
    SELECT COUNT(*), jsonb_agg(row_to_json(t))
    INTO v_row_count, v_data
    FROM public.content_sections t;
  END IF;

  INSERT INTO public.data_backups (id, backup_type, table_name, row_count, backup_data, created_by)
  VALUES (v_backup_id, 'manual', p_table_name, COALESCE(v_row_count, 0), COALESCE(v_data, '[]'::JSONB), p_created_by);

  RETURN v_backup_id;
END;
$$;

-- ── 8. Function: Get analytics summary ──
CREATE OR REPLACE FUNCTION public.get_analytics_summary()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'total_page_views', (SELECT COUNT(*) FROM public.visitor_analytics),
    'total_events', (SELECT COUNT(*) FROM public.platform_events),
    'ai_usage_count', (SELECT COUNT(*) FROM public.platform_events WHERE event_type = 'ai_usage'),
    'project_views', (SELECT COUNT(*) FROM public.platform_events WHERE event_type = 'project_view'),
    'search_count', (SELECT COUNT(*) FROM public.platform_events WHERE event_type = 'search'),
    'error_count', (SELECT COUNT(*) FROM public.error_logs WHERE resolved = false),
    'top_pages', (
      SELECT jsonb_agg(row_to_json(t)) FROM (
        SELECT page, COUNT(*) as count
        FROM public.visitor_analytics
        GROUP BY page ORDER BY count DESC LIMIT 10
      ) t
    ),
    'top_projects', (
      SELECT jsonb_agg(row_to_json(t)) FROM (
        SELECT event_data->>'project_title' as title, COUNT(*) as views
        FROM public.platform_events
        WHERE event_type = 'project_view'
        GROUP BY event_data->>'project_title'
        ORDER BY views DESC LIMIT 5
      ) t
    ),
    'language_distribution', (
      SELECT jsonb_agg(row_to_json(t)) FROM (
        SELECT event_data->>'language' as language, COUNT(*) as count
        FROM public.platform_events
        WHERE event_type = 'language_change'
        GROUP BY event_data->>'language'
        ORDER BY count DESC
      ) t
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$;
