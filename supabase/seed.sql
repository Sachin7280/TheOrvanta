-- Orvanta v1 Seed Data: 5 Core Services & Default Site Settings

insert into public.services (
  title,
  slug,
  short_desc,
  long_desc,
  icon,
  starting_price,
  sort_order,
  is_active,
  translations
)
values
  (
    'Web Development',
    'web-development',
    'High-speed Next.js websites, SaaS dashboards, and conversion-focused landing pages.',
    'We design and engineer fast, SEO-ready web applications using Next.js, TypeScript, and modern cloud backends.',
    'globe',
    24999,
    1,
    true,
    '{"hi": {"title": "Web Development", "short_desc": "Fast Next.js websites, SaaS dashboards aur conversion-ready landing pages."}}'::jsonb
  ),
  (
    'App Development',
    'app-development',
    'Cross-platform mobile apps for Android & iOS with clean UI and reliable backends.',
    'From MVP to Play Store and App Store launch, we build responsive mobile applications tailored to your business.',
    'smartphone',
    39999,
    2,
    true,
    '{"hi": {"title": "App Development", "short_desc": "Android aur iOS ke liye fast cross-platform mobile apps."}}'::jsonb
  ),
  (
    'AI Automation',
    'ai-automation',
    'Smart workflows with n8n, Make, and custom AI agents that save hours every week.',
    'Automate lead capture, CRM updates, customer support, and internal reporting with reliable AI pipelines.',
    'bot',
    19999,
    3,
    true,
    '{"hi": {"title": "AI Automation", "short_desc": "n8n, Make aur custom AI agents se business workflows automate karein."}}'::jsonb
  ),
  (
    'Social Media Management',
    'social-media-management',
    'Content strategy, reels, and growth campaigns built to turn followers into leads.',
    'Consistent brand storytelling, calendar planning, and analytics-driven growth across Instagram, LinkedIn, and YouTube.',
    'megaphone',
    14999,
    4,
    true,
    '{"hi": {"title": "Social Media Management", "short_desc": "Content strategy, reels aur growth campaigns jo leads laayein."}}'::jsonb
  ),
  (
    'Video Editing',
    'video-editing',
    'High-retention YouTube videos, reels, and product demos with crisp motion graphics.',
    'Scroll-stopping hooks, clean pacing, sound design, and color grading for creators and brands.',
    'film',
    7999,
    5,
    true,
    '{"hi": {"title": "Video Editing", "short_desc": "High-retention YouTube videos, reels aur motion graphics editing."}}'::jsonb
  )
on conflict (slug) do nothing;

insert into public.site_settings (key, value, is_public)
values
  (
    'brand',
    '{"name": "Orvanta", "tagline_en": "Build faster. Automate smarter. Launch products.", "tagline_hi": "Tez build karein. Smart automate karein. Digital products launch karein.", "whatsapp": "", "email": "hello@orvanta.in"}'::jsonb,
    true
  ),
  (
    'announcement',
    '{"enabled": false, "text_en": "", "text_hi": "", "href": "/store"}'::jsonb,
    true
  )
on conflict (key) do nothing;
