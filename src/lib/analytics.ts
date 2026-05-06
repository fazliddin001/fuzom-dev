import { createClient } from '@/lib/supabase/client';

interface TrackPageViewOptions {
  page: string;
  referrer?: string;
}

interface TrackEventOptions {
  event_type: string;
  event_data?: Record<string, unknown>;
  page?: string;
}

/**
 * Track a page view in visitor_analytics
 */
export async function trackPageView({ page, referrer }: TrackPageViewOptions): Promise<void> {
  try {
    const supabase = createClient();
    await supabase.from('visitor_analytics').insert({
      page,
      referrer: referrer || (typeof document !== 'undefined' ? document.referrer : ''),
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 500) : '',
    });
  } catch {
    // Analytics failures must never break the user experience
  }
}

/**
 * Track a custom event in platform_events
 */
export async function trackEvent({ event_type, event_data, page }: TrackEventOptions): Promise<void> {
  try {
    const supabase = createClient();
    await supabase.from('platform_events').insert({
      event_type,
      event_data: event_data || {},
      page: page || (typeof window !== 'undefined' ? window.location.pathname : ''),
    });
  } catch {
    // Silently fail
  }
}

/**
 * Track a project view
 */
export async function trackProjectView(projectId: string, projectTitle: string): Promise<void> {
  return trackEvent({
    event_type: 'project_view',
    event_data: { project_id: projectId, project_title: projectTitle },
    page: `/projects/${projectId}`,
  });
}

/**
 * Track AI assistant usage
 */
export async function trackAIUsage(query: string, mode: string): Promise<void> {
  return trackEvent({
    event_type: 'ai_usage',
    event_data: {
      query: query.slice(0, 200),
      mode,
    },
  });
}

/**
 * Track section view (experiments, journey, etc.)
 */
export async function trackSectionView(section: string): Promise<void> {
  return trackPageView({ page: section });
}

/**
 * Track search query
 */
export async function trackSearch(query: string): Promise<void> {
  return trackEvent({
    event_type: 'search',
    event_data: { query: query.slice(0, 200) },
  });
}

/**
 * Track language change
 */
export async function trackLanguageChange(language: string): Promise<void> {
  return trackEvent({
    event_type: 'language_change',
    event_data: { language },
  });
}
