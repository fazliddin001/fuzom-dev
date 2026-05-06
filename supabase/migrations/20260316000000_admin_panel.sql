-- Admin Panel Migration for Fazliddin Portfolio
-- Tables: user_profiles, projects, journey_milestones, experiments, content_sections, visitor_analytics

-- ── 1. Types ──
DROP TYPE IF EXISTS public.project_status CASCADE;
CREATE TYPE public.project_status AS ENUM ('active', 'archived', 'draft');

DROP TYPE IF EXISTS public.experiment_status CASCADE;
CREATE TYPE public.experiment_status AS ENUM ('live', 'draft', 'archived');

-- ── 2. Core Tables ──
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'admin',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  long_description TEXT DEFAULT '',
  preview_image TEXT DEFAULT '',
  preview_image_alt TEXT DEFAULT '',
  live_url TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  technologies TEXT[] DEFAULT ARRAY[]::TEXT[],
  status public.project_status DEFAULT 'active'::public.project_status,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.journey_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date_label TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  icon TEXT DEFAULT '🌱',
  color TEXT DEFAULT '#00D4FF',
  lessons TEXT[] DEFAULT ARRAY[]::TEXT[],
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.experiments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'ui',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  demo_url TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  status public.experiment_status DEFAULT 'live'::public.experiment_status,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.content_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  subtitle TEXT DEFAULT '',
  body TEXT DEFAULT '',
  metadata JSONB DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.visitor_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page TEXT NOT NULL,
  referrer TEXT DEFAULT '',
  user_agent TEXT DEFAULT '',
  country TEXT DEFAULT '',
  visited_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ── 3. Indexes ──
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON public.projects(featured);
CREATE INDEX IF NOT EXISTS idx_journey_sort ON public.journey_milestones(sort_order);
CREATE INDEX IF NOT EXISTS idx_experiments_status ON public.experiments(status);
CREATE INDEX IF NOT EXISTS idx_analytics_page ON public.visitor_analytics(page);
CREATE INDEX IF NOT EXISTS idx_analytics_visited ON public.visitor_analytics(visited_at);

-- ── 4. Functions ──
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'admin'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
  SELECT 1 FROM auth.users au
  WHERE au.id = auth.uid()
  AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
)
$$;

-- ── 5. Enable RLS ──
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_analytics ENABLE ROW LEVEL SECURITY;

-- ── 6. RLS Policies ──
-- user_profiles
DROP POLICY IF EXISTS "users_manage_own_user_profiles" ON public.user_profiles;
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles FOR ALL TO authenticated
USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- projects: public read, admin write
DROP POLICY IF EXISTS "public_read_projects" ON public.projects;
CREATE POLICY "public_read_projects"
ON public.projects FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "admin_manage_projects" ON public.projects;
CREATE POLICY "admin_manage_projects"
ON public.projects FOR ALL TO authenticated
USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- journey_milestones: public read, admin write
DROP POLICY IF EXISTS "public_read_journey" ON public.journey_milestones;
CREATE POLICY "public_read_journey"
ON public.journey_milestones FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "admin_manage_journey" ON public.journey_milestones;
CREATE POLICY "admin_manage_journey"
ON public.journey_milestones FOR ALL TO authenticated
USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- experiments: public read, admin write
DROP POLICY IF EXISTS "public_read_experiments" ON public.experiments;
CREATE POLICY "public_read_experiments"
ON public.experiments FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "admin_manage_experiments" ON public.experiments;
CREATE POLICY "admin_manage_experiments"
ON public.experiments FOR ALL TO authenticated
USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- content_sections: public read, admin write
DROP POLICY IF EXISTS "public_read_content" ON public.content_sections;
CREATE POLICY "public_read_content"
ON public.content_sections FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "admin_manage_content" ON public.content_sections;
CREATE POLICY "admin_manage_content"
ON public.content_sections FOR ALL TO authenticated
USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- visitor_analytics: admin read, public insert
DROP POLICY IF EXISTS "public_insert_analytics" ON public.visitor_analytics;
CREATE POLICY "public_insert_analytics"
ON public.visitor_analytics FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "admin_read_analytics" ON public.visitor_analytics;
CREATE POLICY "admin_read_analytics"
ON public.visitor_analytics FOR SELECT TO authenticated
USING (public.is_admin_user());

-- ── 7. Triggers ──
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS projects_updated_at ON public.projects;
CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS journey_updated_at ON public.journey_milestones;
CREATE TRIGGER journey_updated_at
  BEFORE UPDATE ON public.journey_milestones
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS experiments_updated_at ON public.experiments;
CREATE TRIGGER experiments_updated_at
  BEFORE UPDATE ON public.experiments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ── 8. Mock Data ──
DO $$
DECLARE
  admin_uuid UUID := gen_random_uuid();
BEGIN
  -- Create admin user
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
    is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
    recovery_token, recovery_sent_at, email_change_token_new, email_change,
    email_change_sent_at, email_change_token_current, email_change_confirm_status,
    reauthentication_token, reauthentication_sent_at, phone, phone_change,
    phone_change_token, phone_change_sent_at
  ) VALUES (
    admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'admin@fazliddin.dev', crypt('admin123', gen_salt('bf', 10)), now(), now(), now(),
    jsonb_build_object('full_name', 'Fazliddin', 'role', 'admin'),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[], 'role', 'admin'),
    false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
  ) ON CONFLICT (id) DO NOTHING;

  -- Sample projects
  INSERT INTO public.projects (title, description, long_description, technologies, status, featured, sort_order)
  VALUES
    ('AI Portfolio Platform', 'This very portfolio — built with Next.js, Supabase, and AI integrations', 'A futuristic developer portfolio with terminal boot sequence, AI assistant, and admin panel.', ARRAY['Next.js', 'TypeScript', 'Supabase', 'OpenAI', 'Tailwind CSS'], 'active'::public.project_status, true, 1),
    ('Weather Dashboard', 'Real-time weather app with animated UI and location detection', 'Built with vanilla JavaScript and the OpenWeatherMap API. Features animated weather icons and 5-day forecast.', ARRAY['JavaScript', 'CSS', 'OpenWeatherMap API'], 'active'::public.project_status, true, 2),
    ('CSS Animation Lab', 'Collection of pure CSS animations and micro-interactions', 'Experiments with CSS keyframes, transitions, and 3D transforms.', ARRAY['CSS', 'HTML', 'JavaScript'], 'active'::public.project_status, false, 3)
  ON CONFLICT (id) DO NOTHING;

  -- Sample journey milestones
  INSERT INTO public.journey_milestones (date_label, title, subtitle, description, tags, icon, color, lessons, sort_order)
  VALUES
    ('Sep 2023', 'Day One: Hello, World', 'Beginning of the journey', 'Opened VS Code for the first time. Wrote my first HTML file. Felt confused about why CSS wasn''t working — I forgot to link the stylesheet. Spent 3 hours on that bug.', ARRAY['HTML', 'CSS', 'VS Code'], '🌱', '#FF6B35', ARRAY['Always link your stylesheet', 'The browser console is your friend', 'Google is not cheating — it''s a skill'], 1),
    ('Dec 2023', 'CSS: The Humbling', 'Layouts, flexbox, and centering divs', 'Spent an entire month trying to understand why flexbox wasn''t centering things. Built my first portfolio — it looked terrible but I was proud.', ARRAY['CSS', 'Flexbox', 'Grid', 'Responsive'], '🎨', '#FFB800', ARRAY['Flexbox and Grid are different tools', 'Mobile-first is the right approach', 'Design before you code'], 2),
    ('Mar 2024', 'JavaScript Awakening', 'DOM manipulation, events, async', 'JavaScript broke my brain and then put it back together better. Struggled with async/await for weeks. Built a weather app that actually worked.', ARRAY['JavaScript', 'DOM', 'Async/Await', 'APIs'], '⚡', '#00D4FF', ARRAY['Async/await is syntactic sugar for Promises', 'The event loop is not magic', 'console.log() is valid debugging'], 3),
    ('Jul 2024', 'React & Modern Stack', 'Components, hooks, state management', 'Discovered React and it changed everything. Components made sense immediately. Hooks took longer. Built my first SPA.', ARRAY['React', 'Hooks', 'State', 'Components'], '⚛️', '#61DAFB', ARRAY['Think in components', 'State flows down, events flow up', 'useEffect is not componentDidMount'], 4),
    ('Nov 2024', 'Full-Stack Territory', 'Node.js, databases, APIs', 'Started building backends. Learned SQL, built REST APIs, deployed to Vercel. The full picture started forming.', ARRAY['Node.js', 'SQL', 'REST API', 'Deployment'], '🔧', '#68D391', ARRAY['Databases are not scary', 'Always validate input', 'Environment variables are sacred'], 5),
    ('Mar 2025', 'AI-Powered Systems', 'OpenAI, Supabase, advanced integrations', 'Integrated AI into real projects. Built this portfolio with OpenAI and Perplexity. The future is here.', ARRAY['OpenAI', 'Supabase', 'Next.js', 'AI'], '🤖', '#A78BFA', ARRAY['AI is a tool, not magic', 'Prompt engineering matters', 'Build with AI, not just about AI'], 6)
  ON CONFLICT (id) DO NOTHING;

  -- Sample experiments
  INSERT INTO public.experiments (title, description, category, tags, status, sort_order)
  VALUES
    ('Matrix Rain', 'Classic matrix digital rain effect using Canvas API', 'canvas', ARRAY['Canvas', 'JavaScript', 'Animation'], 'live'::public.experiment_status, 1),
    ('Particle System', 'Interactive particle system that responds to mouse movement', 'canvas', ARRAY['Canvas', 'Physics', 'Interaction'], 'live'::public.experiment_status, 2),
    ('Wave Oscillator', 'Sine wave visualizer with real-time frequency control', 'canvas', ARRAY['Canvas', 'Math', 'Audio'], 'live'::public.experiment_status, 3),
    ('CSS 3D Card', 'Pure CSS 3D card flip with perspective transforms', 'css', ARRAY['CSS', '3D', 'Transform'], 'live'::public.experiment_status, 4),
    ('Glitch Text Effect', 'CSS glitch animation with clip-path manipulation', 'css', ARRAY['CSS', 'Animation', 'Glitch'], 'live'::public.experiment_status, 5)
  ON CONFLICT (id) DO NOTHING;

  -- Content sections
  INSERT INTO public.content_sections (section_key, title, subtitle, body)
  VALUES
    ('hero', 'FAZLIDDIN.DEV', 'Full-stack developer | 2.5 years in the making', 'Self-taught developer who spent 2.5 years learning, experimenting, and building.'),
    ('about', 'About Me', 'The human behind the code', 'I am Fazliddin, a self-taught developer from Uzbekistan. I started programming in September 2023 with zero experience and have been building ever since.'),
    ('future_vision', 'Future Vision', 'Where I am heading', 'Building AI-powered applications that solve real problems. Exploring the intersection of design and engineering.')
  ON CONFLICT (section_key) DO NOTHING;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
