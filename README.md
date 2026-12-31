# News Radar RSS update
Replaces the sample dashboard with RSS feed retrieval from Google News searches plus BBC and Guardian feeds. Client refreshes every 5 minutes.

## Update GitHub
Unzip. In your repository, use Add file → Upload files and upload updated files, then commit to main. Ensure `app/page.tsx` and `app/api/stories/route.ts` are replaced. Vercel should auto-redeploy.

## Limits
RSS feeds may vary in availability and metadata. Workflow statuses are browser-local (not shared/persisted yet). This update does not include social media, shared logins, Supabase, assignment, or production-grade deduplication.
