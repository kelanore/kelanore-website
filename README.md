# Kelanore' official website

Free artist website built for Cloudflare Pages at `kelanore.pages.dev`, with Pages CMS editing through GitHub.

## Deploy on Cloudflare Pages
1. Create a GitHub repository named `kelanore-website` under Kela's account.
2. Upload every file in this folder, including `.pages.yml` and the `assets` folder.
3. In Cloudflare, go to Workers & Pages → Create → Pages → Connect to Git.
4. Choose the `kelanore-website` repository.
5. Project name: `kelanore` (this creates `kelanore.pages.dev` if available).
6. Framework preset: None. Build command: leave blank. Build output directory: `/` or `.` if Cloudflare requires a value.
7. Deploy.

## Edit and republish without code
1. Go to Pages CMS and sign in with Kela's GitHub account.
2. Open the `kelanore-website` repository.
3. Choose “Kelanore' Website.”
4. Change headlines, bio, photos, song links, gallery, or shows.
5. Save. Pages CMS commits the change to GitHub and Cloudflare Pages republishes automatically.

## Add kelanore.com later
Buy the domain, add it to the same Cloudflare account, then go to Workers & Pages → kelanore → Custom domains → Set up a custom domain. Add `kelanore.com` and `www.kelanore.com`. No rebuild is needed. Redirect `kelanore.pages.dev` to `kelanore.com` after the custom domain is active.
