# BioBear

A modern, self-hostable link-in-bio platform. Create beautiful bio pages to share all your important links in one place.

## Features

### Core
- **Bio Pages** - Create stunning link-in-bio pages with your profile, bio, and links
- **Multiple Pages** - Create up to 5 separate bio pages for different purposes (business, personal, etc.)
- **Custom Themes** - 5 built-in themes with customizable accent colors and button styles
- **Social Links** - Add Twitter, Instagram, GitHub, LinkedIn, YouTube, TikTok links
- **Profile Pictures** - Upload and manage your avatar

### Links
- **Rich Link Types** - Regular links, section headers, dividers, and text blocks
- **Link Icons** - Choose from 12 preset icons for your links
- **Link Scheduling** - Set start/end dates for time-limited links
- **Drag & Drop** - Reorder links easily (coming soon)

### Engagement
- **Visitor Reactions** - Let visitors react with fire, heart, or clap
- **Email Capture** - Collect subscriber emails with CSV export
- **Announcements** - Pin important messages at the top of your page
- **Social Proof** - Optionally show click counts on links

### Analytics
- **Page Views** - Track views across all pages or per-page
- **Click Tracking** - See which links get the most clicks
- **Device Breakdown** - Mobile, desktop, and tablet stats
- **Top Referrers** - See where your traffic comes from
- **Time-based Charts** - View trends over 7, 14, or 30 days

### Customization
- **6 Quick Templates** - One-click theme presets (Creator, Business, Minimal, Dark Mode, Pastel Dream, Neon)
- **Background Animations** - Gradient, particles, or wave effects
- **Button Styles** - Filled, outline, or soft styles
- **QR Code Generator** - Download customizable QR codes for offline sharing

## Tech Stack

- **Frontend**: Next.js 15, React, Tailwind CSS
- **Backend**: Convex (real-time database & serverless functions)
- **Authentication**: Clerk
- **Deployment**: Vercel (recommended)

## Self-Hosting Guide

### Prerequisites

- Node.js 18+ 
- npm or yarn
- A [Convex](https://convex.dev) account (free tier available)
- A [Clerk](https://clerk.com) account (free tier available)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/bio-bear.git
cd bio-bear
npm install
```

### 2. Set Up Clerk

1. Create a new application at [clerk.com](https://clerk.com)
2. Go to **API Keys** and copy your keys
3. Create a `.env.local` file:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

### 3. Set Up Convex

1. Create a new project at [convex.dev](https://convex.dev)
2. Install the Convex CLI and log in:

```bash
npx convex login
```

3. Initialize Convex for your project:

```bash
npx convex dev
```

4. This will prompt you to link to your Convex project and create a `.env.local` entry:

```env
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
```

### 4. Configure Clerk JWT for Convex

1. In Clerk Dashboard, go to **JWT Templates**
2. Create a new template with name `convex`
3. Use this template:

```json
{
  "aud": "convex",
  "iat": "{{time.now}}",
  "exp": "{{time.now.plus(1).hours}}",
  "sub": "{{user.id}}"
}
```

4. Copy the **Issuer URL** from Clerk
5. In Convex Dashboard, go to **Settings > Environment Variables**
6. Add `CLERK_JWT_ISSUER_DOMAIN` with your Clerk issuer URL

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your app.

### 6. Deploy to Production

#### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Add your environment variables:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_CONVEX_URL`
4. Deploy!

#### Deploy Convex to Production

```bash
npx convex deploy
```

This deploys your Convex functions to production. Update your `NEXT_PUBLIC_CONVEX_URL` in Vercel to use the production URL.

### Environment Variables Summary

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CONVEX_URL` | Your Convex deployment URL |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in page path (default: `/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Sign-up page path (default: `/sign-up`) |

## Project Structure

```
bio-bear/
├── app/                    # Next.js app router
│   ├── (app)/             # Authenticated dashboard pages
│   │   ├── dashboard/     # Main dashboard
│   │   ├── links/         # Link management
│   │   ├── pages/         # Multiple pages management
│   │   ├── appearance/    # Theme customization
│   │   ├── analytics/     # Analytics dashboard
│   │   └── settings/      # Account settings
│   ├── [username]/        # Public bio pages
│   │   └── [slug]/        # Sub-pages
│   └── page.tsx           # Landing page
├── convex/                 # Convex backend
│   ├── schema.ts          # Database schema
│   ├── users.ts           # User mutations/queries
│   ├── links.ts           # Link mutations/queries
│   ├── pages.ts           # Pages mutations/queries
│   ├── analytics.ts       # Analytics tracking
│   ├── reactions.ts       # Visitor reactions
│   └── emailCaptures.ts   # Email collection
├── components/            # Shared components
└── public/               # Static assets
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this for your own projects.

## Acknowledgments

Built with:
- [Convex](https://convex.dev) - Backend platform
- [Clerk](https://clerk.com) - Authentication
- [Next.js](https://nextjs.org) - React framework
- [Tailwind CSS](https://tailwindcss.com) - Styling
