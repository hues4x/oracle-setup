CREATE EXTENSION IF NOT EXISTS pg_cron;

SELECT cron.schedule('ping-oracle-cron', '*/5 * * * *', $$
  SELECT net.http_post(
    'https://your-project-id.supabase.co/functions/v1/ping-oracle',
    '{}'::jsonb,
    '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb,
    'application/json'
  );
$$);