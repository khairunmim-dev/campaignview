# CampaignView

An influencer campaign reporting tool for agencies. Add influencer posts per brand and campaign, enter views, likes, shares and comments, and CampaignView calculates reach, impression, engagement and engagement rate for brand reporting.

## Live site

🌐 [campaignview.vercel.app](https://campaignview.vercel.app/)

## Features

- Multiple brands and campaigns, with per-influencer grouped reports
- Reach = Total view
- Impression = Total view + 500
- Engagement = Like + Share + Comment
- Engagement rate and per-influencer totals
- Creator average views per platform
- Copy report, styled Excel, CSV and Google Sheet export
- Google login and guest mode with Firebase
- Works offline after first load as a PWA, with add to home screen support

## Built with

- HTML5, CSS3 and vanilla JavaScript
- Firebase Authentication and Cloud Firestore

## How to Run

```bash
git clone https://github.com/khairunmim-dev/campaignview.git
cd campaignview
python -m http.server 5500
```

Then open `http://localhost:5500` in your browser. Use `localhost`, not `127.0.0.1`, so Google sign-in works. VS Code Live Server on port 5500 also works. Guest mode works without signing in.

Built by Mst. Khairun Nessa Mim.
