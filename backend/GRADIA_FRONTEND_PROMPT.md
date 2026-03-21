# Gradia — Full Frontend Build Prompt

> Copy-paste this entire prompt to your AI agent.

---

## Context & Background

You are building the complete frontend for **Gradia** — an AI-powered educational platform that serves as the ultimate study companion for students. Gradia goes beyond a traditional learning management system. It actively helps students understand complex concepts, organize their schedules, and optimize their retention through AI-driven tools powered by Google Vertex AI (Gemini models).

**Mission:** To democratize access to personalized, high-quality private tutoring experiences using Generative AI.

**Target Audience:** College and university students who need help organizing their studies and want AI-powered tools to accelerate their learning.

**Tech Stack:**
- **Framework:** Next.js 15 with App Router (React 19, TypeScript)
- **Styling:** Tailwind CSS
- **Component Library:** shadcn/ui (Radix UI primitives)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Charts:** Recharts
- **Fonts:** `Inter` (body/sans) and `Space Grotesk` (mono/display)

---

## Project Structure & Pages

The app has **13 pages** organized into 3 route groups:

### Authentication Pages (Public — no sidebar)

#### 1. `/login` — Login Page
- Email + password form with validation
- "Continue with Google" OAuth button (Google sign-in)
- Link to registration page ("Don't have an account? Sign up")
- Gradia logo at top
- Animated entry with Framer Motion

#### 2. `/register` — Registration Page
- Name, email, password fields with validation
- "Continue with Google" OAuth button
- Link to login page ("Already have an account? Log in")
- Same layout style as login

---

### Landing / Home Page (Public — no sidebar)

#### 3. `/` — Landing Page (Introduction Page)
This is the public-facing marketing page. It should be a stunning, modern, single-page scrollable design. It must convince visitors to sign up. Include these sections IN ORDER:

**Section 1: Hero**
- Large bold headline (e.g., "Study Smarter, Not Harder" or "Your AI-Powered Study Companion")
- One-line subheading explaining what Gradia does
- Two CTA buttons: "Get Started Free" (primary, links to `/register`) and "See How It Works" (secondary, scrolls down)
- A hero image or animated mockup showing the dashboard
- Trust indicators: "Powered by Google Gemini AI" badge, user count, rating

**Section 2: Problem & Solution**
- Brief 3-column layout showing the problems students face:
  1. Information Overload — overwhelmed with study materials
  2. No Personalization — one-size-fits-all teaching fails
  3. Disorganization — managing assignments, exams, and schedules is stressful
- Below that, show how Gradia solves each one

**Section 3: Feature Showcase (8 features)**
Display each feature as a card with an icon, title, and brief description:

| # | Feature | Description |
|---|---------|-------------|
| 1 | **AI Chat** | Context-aware assistant powered by Gemini. Upload PDFs & notes, ask questions, get instant answers based on YOUR study materials. Supports real-time streaming responses. |
| 2 | **Smart Flashcards** | AI automatically generates flashcard decks from any topic. Includes spaced repetition tracking with 3 stages: New → Learning → Mastered. Adaptive difficulty. |
| 3 | **Adaptive Quizzes** | AI creates custom quizzes with multiple question types: Multiple Choice, True/False, Short Answer. Instant feedback with explanations. Difficulty adapts to performance. |
| 4 | **AI Mind Maps** | Converts complex topics into interactive, hierarchical visual maps. Shows relationships between concepts. Great for revision and understanding structure. |
| 5 | **Course Management** | Complete system to organize Subjects → Chapters → Topics. Upload and manage study materials (PDFs, DOCX, images) linked to specific topics. Track progress per course. |
| 6 | **Study Planner & Calendar** | Visual calendar for scheduling tasks and study sessions. Tasks have priorities and deadlines. Tasks sync between the calendar and the dashboard. |
| 7 | **Performance Analytics** | Detailed dashboards showing study time, progress, quiz scores, flashcard mastery rates. Charts for weekly/monthly trends. Achievement badges. |
| 8 | **Weekly AI Reports** | Every week, AI analyzes your performance across all subjects, identifies weak areas, and generates a personalized study plan for the upcoming week. |

**Section 4: How It Works (3 Steps)**
Simple 3-step visual flow:
1. **Upload** — Add your study materials (PDFs, notes, documents) to your courses
2. **Generate** — AI creates flashcards, quizzes, and mind maps from your content
3. **Master** — Study with spaced repetition, adaptive testing, and progress tracking

**Section 5: Pricing Preview**
Show 4 plan cards side-by-side:
- **Free** — ₹0: 10 AI Chats/day, 2 Flashcard decks/week, 1 Mind Map/week, Basic Reports, No Quizzes, No PDF Export, Standard Support
- **Pro** (Most Popular) — ₹249/mo: 50 AI Chats/day, 5 Flashcard decks/day, 3 Quizzes/day, 2 Mind Maps/day, AI Weekly Reports, No Priority Support
- **Student** — ₹399/mo: 150 AI Chats/day, 15 Flashcard decks/day, 8 Quizzes/day, 5 Mind Maps/day, Advanced Analytics
- **Elite** — ₹499/mo: Everything in Student + Priority Support + Early Access Features + Dedicated Resources
- Include a "View Full Pricing" link to `/dashboard/pricing`

**Section 6: Social Proof**
- Testimonial cards from students (placeholder content is fine)
- Stats bar: "X+ Flashcards Generated" · "Y+ Quizzes Taken" · "Z+ Study Hours Tracked"

**Section 7: Final CTA**
- "Start Learning Smarter Today — It's Free"
- Large "Sign Up Now" button linking to `/register`

**Section 8: Footer**
- Gradia logo + tagline
- Links organized in columns:
  - **Product:** Features, Pricing, AI Chat, Flashcards, Quizzes, Mind Maps
  - **Company:** About, Blog, Careers, Contact
  - **Legal:** Privacy Policy, Terms of Service
  - **Social:** GitHub, Twitter/X, LinkedIn, Instagram
- Copyright: "© 2026 Gradia. All rights reserved."
- "Made with ❤️ by R3BEL"

**Landing Page Navbar (Top, sticky):**
- Gradia logo (left)
- Navigation links: Features · How It Works · Pricing · About
- CTA buttons (right): "Log In" (ghost/outline) + "Get Started" (primary, filled)
- Mobile: hamburger menu

---

### Dashboard Pages (Private — with sidebar)

All dashboard pages share a common layout:
- **Left Sidebar** (collapsible, 280px expanded / 80px collapsed)
- **Main Content Area** (scrollable, with 32px padding)
- **Floating Help Bot** (bottom-right corner on all pages)

#### Sidebar Structure

The sidebar has these sections, separated by category labels:

**Logo Area (Top)**
- Gradia logo image + "Gradia" text (text hides when collapsed)
- Collapse/expand toggle button (chevron icon)

**MAIN (Section 1)**
| Icon | Label | Route |
|------|-------|-------|
| LayoutDashboard | Dashboard | `/dashboard` |
| BookOpen | Courses | `/dashboard/courses` |
| Calendar | Calendar | `/dashboard/calendar` |
| BarChart3 | Analytics | `/dashboard/analytics` |

**AI STUDY LAB (Section 2)**
| Icon | Label | Route |
|------|-------|-------|
| MessageSquare | AI Chat | `/dashboard/ai-chat` |
| Layers | Flashcards | `/dashboard/flashcards` |
| Target | Quiz | `/dashboard/quiz` |
| Network | Mind Map | `/dashboard/mindmap` |

**ACCOUNT (Section 3)**
| Icon | Label | Route |
|------|-------|-------|
| Settings | Settings | `/dashboard/settings` |
| CreditCard | Pricing | `/dashboard/pricing` |

**User Profile (Bottom)**
- User avatar (with fallback showing first letter of name)
- User name + email (hidden when collapsed)
- Logout button (LogOut icon)

**Sidebar Behavior:**
- Active nav item has a highlighted background + a small vertical pill indicator on the left edge (animated with Framer Motion `layoutId`)
- Hover effect: items shift slightly right + scale up
- Section labels ("MAIN", "AI STUDY LAB", "ACCOUNT") are uppercase, small, muted text
- Sidebar is sticky (stays in view while main content scrolls)

---

#### 4. `/dashboard` — Main Dashboard Page
- Personalized greeting: "Good Morning/Afternoon/Evening, {userName}!"
- Quick stats cards: Total Courses, Study Streak, AI Chats Used, Focus Score
- "Today's Tasks" section: list of tasks for today with completion checkboxes
- "Continue Learning" section: recently accessed courses with progress bars
- "Quick Actions" grid: buttons to quickly access AI Chat, Create Flashcards, Take Quiz, Generate Mind Map
- Weekly progress chart (Recharts bar/line chart)
- "Upcoming Deadlines" list

#### 5. `/dashboard/courses` — Courses Page
- Grid of course cards showing: course title, subject count, progress percentage
- "Create New Course" button
- Each course expands to show: Subjects → Chapters → Topics (hierarchical)
- Each topic can have uploaded files attached (PDF, DOCX, images)
- Search and filter courses

#### 6. `/dashboard/calendar` — Calendar Page
- Full monthly calendar view
- Tasks displayed on their due dates
- Click a date to add a new task
- Task creation form: title, description, priority (Low/Medium/High), due date, associated course
- Tasks sync with the Dashboard's "Today's Tasks"

#### 7. `/dashboard/analytics` — Analytics Page
- Study time over the past week/month (line chart)
- Quiz performance over time (bar chart)
- Flashcard mastery breakdown (pie/donut chart: New vs Learning vs Mastered)
- Subject-wise progress comparison
- Achievement badges section
- "AI Weekly Insight" card (summary from latest weekly report)

#### 8. `/dashboard/ai-chat` — AI Chat Page
- Full chat interface (like ChatGPT/Gemini style)
- Message input at bottom with send button
- Chat messages show user messages and AI responses
- AI responses stream in real-time (typing indicator + word-by-word appearance)
- Ability to select a course/topic as context before chatting
- Chat history sidebar or dropdown to switch between conversations
- Supports asking about uploaded study materials

#### 9. `/dashboard/flashcards` — Flashcards Page
- List of flashcard decks (grouped by topic/course)
- "Generate New Flashcards" button → opens form to select course/topic + number of cards
- Card study mode: flip animation (front shows question, back shows answer)
- Rating buttons after each card: "Again" / "Good" / "Easy" (spaced repetition)
- Progress tracking per deck: New, Learning, Mastered counts
- Deck stats: total cards, mastery percentage

#### 10. `/dashboard/quiz` — Quiz Page
- Quiz generation form: select course/topic, number of questions, difficulty level, question types
- Quiz taking interface: one question at a time with options
- Question types: Multiple Choice (radio buttons), True/False (two options), Short Answer (text input)
- Timer (optional)
- After submission: instant results showing score, correct/wrong answers with explanations
- Quiz history: list of past quizzes with scores and dates

#### 11. `/dashboard/mindmap` — Mind Map Page
- Topic input: enter a topic or select from courses
- "Generate Mind Map" button
- Interactive mind map display: central node with branches radiating out
- Nodes are expandable/collapsible
- Zoom and pan controls
- Export as image option
- List of previously generated mind maps

#### 12. `/dashboard/settings` — Settings Page
- Profile section: Name, Email (disabled for OAuth users with note "Managed by Google"), Gender dropdown (Male/Female/Other/Prefer not to say), Timezone dropdown
- Account section: Change password (hidden for OAuth users)
- Notification preferences: email notifications toggle
- Appearance: theme toggle (light/dark)
- "Save Changes" button with success toast notification
- "Delete Account" danger zone at bottom

#### 13. `/dashboard/pricing` — Pricing Page
- Region selector at top (animated toggle: "India (INR) 🇮🇳" / "International (USD) 🌍")
- 4 plan cards in a row: Free, Pro (Most Popular badge), Student, Elite
- Each card shows: plan icon, name, price, feature list (with checkmarks), limitations (with dashes)
- CTA button per card: "Current Plan" (disabled for free), "Upgrade to Pro", "Upgrade to Student", "Go Elite"
- Feature comparison table below the cards
- "Limited Time International Offer" badge when USD is selected

---

## Floating Help Bot

A small circular floating button pinned to the bottom-right of every dashboard page. When clicked, it opens a mini-chat popup where users can ask quick questions. This is powered by the same AI Chat backend but provides a lightweight, non-intrusive interface without leaving the current page.

---

## Global Design Requirements

1. **Responsive:** All pages must work on desktop (1440px+), tablet (768px–1024px), and mobile (< 768px). On mobile, the sidebar becomes a hamburger/drawer menu.

2. **Animations:** Use Framer Motion for:
   - Page transitions (fade in)
   - Card hover effects (scale + shadow)
   - Sidebar collapse/expand
   - Active tab indicator sliding
   - Staggered list animations (cards loading one by one)
   - Flashcard flip animation
   - Chat message typing indicator

3. **Loading States:** Every page should have a branded loading spinner (Gradia logo spinning) while data fetches.

4. **Error States:** Display friendly error messages with retry buttons when API calls fail.

5. **Toast Notifications:** Use toast popups for success/error feedback (e.g., "Profile updated successfully", "Failed to generate flashcards").

6. **Dark Mode Support:** The app must support both light and dark modes. Default to dark mode. Include a theme toggle in Settings.

7. **Typography:** Use `Inter` for all body text and UI elements. Use `Space Grotesk` for monospace/code elements and optionally for display headings on the landing page.

8. **Accessibility:** All interactive elements should be keyboard navigable. Use proper ARIA labels. Focus rings on interactive elements.

---

## Authentication Flow

1. User visits `/` → sees landing page
2. Clicks "Get Started" → redirected to `/register`
3. After registration → redirected to `/dashboard`
4. If already logged in and visits `/` → auto-redirected to `/dashboard`
5. If not logged in and visits any `/dashboard/*` → auto-redirected to `/login`
6. Supports Google OAuth (JWT-based authentication stored in localStorage)

---

## Subscription Tiers & Feature Limits

| Feature | Free | Pro (₹249/mo) | Student (₹399/mo) | Elite (₹499/mo) |
|---------|------|---------------|-------------------|-----------------|
| AI Chats | 10/day | 50/day | 150/day | Everything in Student |
| Flashcard Decks | 2/week | 5/day | 15/day | + Priority Support |
| Quizzes | None | 3/day | 8/day | + Early Access Features |
| Mind Maps | 1/week | 2/day | 5/day | + Dedicated Resources |
| Reports | Basic | AI Weekly | Advanced Analytics | All |
| PDF Export | No | No | Yes | Yes |
| Support | Standard | Standard | Standard | Priority |

---

## Important Notes

- This is a **SaaS product** — the design should feel premium, professional, and trustworthy
- The AI features are powered by **Google Vertex AI Gemini models** (Gemini 2.5 Flash for Chat & Mind Maps, Gemini 2.5 Pro for Flashcards & Quizzes)
- Payments are handled via **Razorpay** integration
- File storage uses **Google Cloud Storage**
- The backend API base URL is configurable via environment variable `NEXT_PUBLIC_API_URL`
