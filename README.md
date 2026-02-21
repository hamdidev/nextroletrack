# NextRoleTrack

A modern, AI-powered job application tracking platform built with Next.js 16, React 19, and PostgreSQL.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-latest-blue?logo=postgresql)

## ✨ Features

### Core Functionality
- **Kanban Board** - Visual job tracking with 5 status columns (Wishlist, Applied, Interview, Offer, Rejected)
- **Job Management** - Full CRUD operations for job applications
- **AI Smart Fill** - Auto-extract company, title, location, salary, and tech stack from job descriptions
- **Search & Filter** - Search by company/title, filter by tech stack, sort by date or company
- **Priority Levels** - Mark jobs as High, Medium, or Low priority
- **Notes** - Add personal notes to each application
- **Reminders** - Get notified about upcoming interviews and follow-ups

### Authentication & Security
- **Email/Password Auth** - Secure authentication with Better Auth
- **Google OAuth** - One-click sign-in with Google
- **Email Verification** - Verify email addresses before access
- **Rate Limiting** - Arcjet-powered rate limiting (10 req/10min for auth, 60 req/10min general)
- **Bot Protection** - Advanced bot detection and blocking
- **Email Validation** - Block disposable and invalid email domains

### Developer Features
- **TypeScript** - Full type safety
- **Drizzle ORM** - Type-safe database queries
- **Testing** - Vitest unit tests + Playwright E2E tests
- **CI/CD** - GitHub Actions workflow
- **Export/Import** - CSV export and import for job data

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/nextroletrack.git
   cd nextroletrack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL=postgresql://postgres:password@localhost:5432/nextroletrack
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_NAME=nextroletrack

   # Authentication
   BETTER_AUTH_SECRET=your_secret_key_here
   BETTER_AUTH_URL=http://localhost:3000

   # Google OAuth (optional)
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret

   # Arcjet Security (optional)
   ARCJET_API_KEY=your_arcjet_key

   # Gemini AI (optional)
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Set up the database**
   ```bash
   # Start PostgreSQL (if using Docker)
   docker-compose up -d

   # Run migrations
   npm run db:push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
nextroletrack/
├── app/                    # Next.js App Router
│   ├── (app)/             # Authenticated routes
│   │   └── dashboard/     # Main dashboard
│   ├── (auth)/            # Authentication routes
│   │   └── auth/
│   │       ├── login/
│   │       ├── sign-up/
│   │       └── verify/
│   └── api/               # API routes
│       ├── auth/          # Auth endpoints
│       ├── jobs/          # Job CRUD endpoints
│       ├── parse-job/     # AI parsing endpoint
│       └── ...
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── JobBoard.tsx
│   ├── JobCard.tsx
│   ├── AddJobModal.tsx
│   ├── EditJobModal.tsx
│   ├── Navbar.tsx
│   ├── Sidebar.tsx
│   └── ...
├── drizzle/              # Database schema & migrations
│   ├── schemas/
│   └── migrations/
├── lib/                  # Utilities & configurations
│   ├── auth.ts
│   ├── auth-client.ts
│   └── gemini.ts
├── services/             # Service layer
│   └── geminiService.ts
├── tests/                # Vitest unit tests
├── e2e/                  # Playwright E2E tests
└── types.ts              # TypeScript types
```

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **UI Library** | React 19 |
| **Styling** | Tailwind CSS 4 |
| **Components** | shadcn/ui, Radix UI |
| **Database** | PostgreSQL |
| **ORM** | Drizzle ORM |
| **Auth** | Better Auth |
| **AI** | Google Gemini |
| **Security** | Arcjet |
| **Testing** | Vitest, Playwright |
| **Email** | Postmark |
| **Payments** | Stripe (ready) |

## 📝 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run lint             # Run ESLint

# Database
npm run db:generate      # Generate Drizzle migrations
npm run db:push          # Push schema to database
npm run db:studio        # Open Drizzle Studio
npm run db:migrate       # Run migrations
npm run db:pull          # Pull schema from database
npm run db:reset         # Reset database

# Testing
npm run test             # Run Vitest tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage
npm run test:e2e         # Run Playwright E2E tests
npm run test:e2e:ui      # Run E2E tests with UI
```

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

### E2E Tests
```bash
# Install browsers (first time)
npx playwright install

# Run tests
npm run test:e2e
```

### Coverage Report
```bash
npm run test:coverage
# Open coverage/index.html in browser
```

See [TESTING.md](./TESTING.md) for detailed testing documentation.

## 🔒 Security Features

- **Rate Limiting** - Prevents abuse with configurable limits
- **Bot Detection** - Blocks automated attacks
- **Email Validation** - Prevents disposable email signups
- **Session Management** - Secure HTTP-only cookies
- **CSRF Protection** - Built-in CSRF tokens
- **Input Validation** - Zod schemas for all inputs

## 📊 Database Schema

### Tables

- **users** - User accounts
- **sessions** - Authentication sessions
- **accounts** - OAuth provider links
- **jobs** - Job applications
  - Status: WISHLIST, APPLIED, INTERVIEW, OFFER, REJECTED
  - Priority: High, Medium, Low
  - Fields: company, title, location, salary, url, description, notes, techStack, dates

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker-compose up -d
```

### Environment Variables for Production

```env
BETTER_AUTH_URL=https://yourdomain.com
DATABASE_URL=postgresql://...
NODE_ENV=production
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Better Auth](https://better-auth.com/) - Authentication
- [Drizzle ORM](https://orm.drizzle.team/) - TypeScript ORM
- [shadcn/ui](https://ui.shadcn.com/) - UI Components
- [Arcjet](https://arcjet.com/) - Security
- [Google Gemini](https://ai.google.dev/) - AI Features

## 📞 Support

For support, email support@nextroletrack.com or open an issue in the repository.

---

Built with ❤️ using Next.js and TypeScript
