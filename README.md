# IssueHub

A modern web application built with Next.js 15 and shadcn/ui that allows you to browse GitHub repositories and explore their issues with advanced filtering capabilities.

## Features

- **Repository Browsing**: Search and filter GitHub repositories by language, sort order, and custom queries
- **Issue Viewing**: Click on any repository to view all open issues
- **Bug Bounty Discovery**: Browse repositories with active bug bounty programs and security policies
- **Advanced Filtering**: Filter repositories by programming language, sort by stars/forks/updated/created, and order ascending/descending
- **Search**: Search repositories by name, description, or keywords
- **Responsive Design**: Beautiful, modern UI that works on all devices
- **Real-time Data**: Fetches live data from GitHub API

## Tech Stack

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **shadcn/ui** - Beautiful UI components
- **Tailwind CSS** - Styling
- **GitHub REST API** - Data fetching

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional: Increase GitHub rate limits

Create a `.env.local` file with a GitHub Personal Access Token to raise API limits:

```
GITHUB_TOKEN=ghp_your_token_here
```

Client-side requests are proxied through internal API routes that will use this token on the server when available.

## Usage

1. **Browse Repositories**: The main page shows popular repositories. Use the filters to narrow down by language, sort order, etc.

2. **Search**: Enter keywords in the search box to find specific repositories.

3. **View Issues**: Click on any repository card to see all open issues for that repository.

4. **Bug Bounties**: Click the "Bug Bounties" button to discover repositories with active bug bounty programs. Filter by language and sort options to find opportunities.

5. **Filter Options**:
   - **Language**: Filter by programming language (JavaScript, Python, etc.)
   - **Sort By**: Sort by stars, forks, updated date, or created date
   - **Order**: Ascending or descending order

## Project Structure

```
├── app/
│   ├── bounties/
│   │   └── page.tsx            # Bug bounty repositories page
│   ├── repos/
│   │   └── [owner]/
│   │       └── [repo]/
│   │           └── page.tsx    # Repository issues page
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page with repository list
├── components/
│   └── ui/                      # shadcn/ui components
├── lib/
│   ├── github.ts                # GitHub API functions (including bug bounty search)
│   └── utils.ts                 # Utility functions
└── package.json
```

## API Rate Limits

This app uses the GitHub REST API without authentication. The unauthenticated rate limit is 60 requests per hour per IP address. For higher limits, you can add a GitHub Personal Access Token to the API calls.

## License

MIT

