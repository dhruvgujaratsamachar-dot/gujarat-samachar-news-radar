# Gujarat Samachar News Radar — starter project

This is a deployable starter for a shared newsroom dashboard. The current version includes:
- Newsroom dashboard interface with categories, search, source/time metadata and workflow statuses
- RSS ingestion endpoint starter (server-side fetch, avoiding browser CORS)
- Supabase-ready shared data/auth foundation (credentials and database setup are still required)

## Deploy to Vercel (plain-language checklist)
1. Download and unzip this project.
2. Create a GitHub account if you do not already have one.
3. On GitHub, create a new repository named `gujarat-samachar-news-radar`.
4. Upload all files and folders from this unzipped project to that repository.
5. On Vercel, choose **Import Git Repository**, select the repository, and click **Deploy**.
6. For shared newsroom logins/data, create a Supabase project. In Vercel → Project → Settings → Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Redeploy after adding the variables.

## Important scope notes
This starter is not yet a production-complete live newsroom system. RSS endpoint includes a small source list example and should be expanded/validated by the newsroom. X and Instagram monitoring requires authorized API access/provider credentials; it is not enabled by scraping. Workflow persistence/auth and database schema need to be configured in Supabase before multiple users can share updates. Do not place secret service-role keys in `NEXT_PUBLIC_` variables.

## Local development
`npm install`
`npm run dev`
