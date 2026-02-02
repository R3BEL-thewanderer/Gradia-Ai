🎓 GRADIA - Frontend Development Prompt
Project Identity: "Gradia" - AI-Powered Educational Platform
1. DESIGN PHILOSOPHY: "Cognitive Minimalism"
Create a monochrome-first, intellectually sophisticated interface that feels like a premium cognitive workspace. The design should evoke the feeling of studying in a modern, distraction-free library with AI assistance.
Color Palette (ChatGPT-inspired with educational warmth)
Table
Copy
Token	Value	Usage
--bg-primary	#0d0d0d	Main background
--bg-secondary	#171717	Cards, panels, modals
--bg-tertiary	#262626	Elevated surfaces, inputs
--bg-hover	#404040	Hover states
--border-subtle	#404040	Subtle dividers
--border-default	#525252	Visible borders
--text-primary	#fafafa	Headlines, important text
--text-secondary	#a3a3a3	Body text, descriptions
--text-muted	#737373	Placeholders, hints
--accent-primary	#10b981	Success, primary actions (emerald)
--accent-secondary	#3b82f6	Info, links (blue)
--accent-warning	#f59e0b	Warnings, attention (amber)
--accent-danger	#ef4444	Errors, destructive (red)
Typography System
Primary Font: Inter (Google Fonts) - Clean, highly readable
Monospace Font: JetBrains Mono - For code blocks, AI responses
Scale:
Hero: 48px/700
H1: 32px/600
H2: 24px/600
H3: 18px/500
Body: 16px/400
Small: 14px/400
Caption: 12px/400
2. CORE ARCHITECTURE
Tech Stack
Copy
Frontend: React 18 + TypeScript
Styling: TailwindCSS (custom config with monochrome palette)
State Management: Zustand (lightweight, fast)
Routing: React Router v6
HTTP Client: Axios with interceptors
UI Components: Radix UI primitives (accessible, unstyled)
Icons: Lucide React
Charts: Recharts (for analytics)
Calendar: React Big Calendar (custom styled)
Animations: Framer Motion
Date Handling: date-fns
Project Structure
Copy
src/
├── components/
│   ├── ui/                    # Reusable UI primitives
│   ├── layout/                # Layout components (Sidebar, Header)
│   ├── forms/                 # Form components
│   └── features/              # Feature-specific components
├── pages/
│   ├── auth/                  # Login, Register, Onboarding
│   ├── dashboard/             # Main dashboard
│   ├── courses/               # Course management
│   ├── ai-lab/                # AI Study Lab (Chat, Flashcards, Quiz, Mind Map)
│   ├── calendar/              # Study planner
│   ├── analytics/             # Progress & insights
│   ├── settings/              # User settings
│   └── pricing/               # Subscription plans
├── hooks/                     # Custom React hooks
├── stores/                    # Zustand stores
├── services/                  # API service layer
├── utils/                     # Utility functions
├── types/                     # TypeScript types
└── styles/                    # Global styles, Tailwind config
3. PAGE-BY-PAGE SPECIFICATIONS
🔐 AUTHENTICATION PAGES
Login Page (/login)
Copy
Layout:
┌─────────────────────────────────────────────────────────┐
│  [Logo: Gradia]                                         │
│  Welcome back to Gradia                                 │
│  Continue your learning journey                         │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Email                                          │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Password                          [👁️]         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  [        Sign In with Email         ]                  │
│  ─────────────── OR ───────────────                     │
│  [     Continue with Google 🚀      ]                   │
│                                                         │
│  Don't have an account? Sign up                         │
└─────────────────────────────────────────────────────────┘

Interactions:
- Input focus: border transitions to --accent-primary
- Button hover: subtle scale(1.02) + brightness increase
- Loading state: Spinner inside button, disabled inputs
- Error: Shake animation + red border + inline message
Register Page (/register)
Same layout as Login with additional fields: Name, Confirm Password
Password strength indicator (colored bar: red → yellow → green)
Terms checkbox with styled custom checkbox
Onboarding Flow (/onboarding)
Copy
Step 1: Education Level Selection
- Card-based selection (High School, Undergraduate, Graduate, Professional)
- Selected card: --accent-primary border + subtle glow

Step 2: Learning Goals
- Tag input (add goals, press Enter)
- Suggested goals chips below
- Each goal has an X to remove

Step 3: Course Selection
- Searchable course catalog
- Multi-select with checkboxes
- "Recommended for you" section based on education level

Step 4: Plan Selection (redirect to /pricing)
📊 DASHBOARD PAGE (/dashboard)
Copy
Layout:
┌─────────────────────────────────────────────────────────────────┐
│  [Sidebar] │  [Header: Good evening, Alex ▼]    [🔔] [👤]      │
│            │  ─────────────────────────────────────────────────  │
│            │                                                     │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │  Weekly Progress        [████████░░] 78%    │   │
│            │  │  Keep up the momentum! You're on a 5-day    │   │
│            │  │  streak 🔥                                   │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  ┌────────────┐  ┌────────────┐  ┌────────────┐   │
│            │  │ 12.5 hrs   │  │  24 tasks  │  │   87%      │   │
│            │  │ Study Time │  │ Completed  │  │ Focus Score│   │
│            │  └────────────┘  └────────────┘  └────────────┘   │
│            │                                                     │
│            │  Today's Focus                    [+ New Task]      │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ ○ Review Calculus - Derivatives    [HIGH]  │   │
│            │  │ ○ Read Chapter 5 - Physics         [MED]   │   │
│            │  │ ● Complete AI Quiz                 [DONE]  │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  Next Up                                            │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ Tomorrow: Physics Lab Report due            │   │
│            │  │ Feb 2: Mathematics Mid-term prep              │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  Quick Actions                                      │
│            │  [💬 AI Chat] [🎯 Flashcards] [📝 Quiz] [🧠 Mind Map]│
│            └─────────────────────────────────────────────────────┘
Dashboard Interactions:
Stats cards: Hover lifts card with subtle shadow
Task checkbox: Smooth check animation + strikethrough
Progress bar: Animated fill on load
Quick Actions: Icon + text buttons with hover state
📚 COURSES PAGE (/courses)
Copy
Layout:
┌─────────────────────────────────────────────────────────────────┐
│  [Sidebar] │  My Courses                              [+ New]   │
│            │  ─────────────────────────────────────────────────  │
│            │                                                     │
│            │  [Search...]  [Filter ▼]  [Sort ▼]                  │
│            │                                                     │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ 📐 Advanced Mathematics          [45%]      │   │
│            │  │ Calculus, Linear Algebra, Statistics        │   │
│            │  │ ─────────────────────────────────────────── │   │
│            │  │ 3 Subjects • 12 Chapters • 45 Topics        │   │
│            │  │ [Continue]                                  │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  Course Detail View (when expanded):                │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ ▼ Calculus                                   │   │
│            │  │   ├─ Chapter 1: Limits                       │   │
│            │  │   │  ├─ ○ Introduction to Limits             │   │
│            │  │   │  ├─ ● Limit Laws (completed)             │   │
│            │  │   │  └─ ○ Continuity                         │   │
│            │  │   └─ Chapter 2: Derivatives                  │   │
│            │  │      ├─ ○ Definition of Derivative           │   │
│            │  │      └─ [+ Add Topic]                        │   │
│            │  │   [+ Add Chapter]                            │   │
│            │  └─────────────────────────────────────────────┘   │
│            └─────────────────────────────────────────────────────┘
Course Interactions:
Tree view with collapsible chapters
Progress indicators on each level
Drag-and-drop for reordering (future enhancement)
File upload zone for topic attachments
🤖 AI STUDY LAB (/ai-lab)
This is your signature feature - make it visually stunning!
Copy
Layout:
┌─────────────────────────────────────────────────────────────────┐
│  [Sidebar] │  AI Study Lab                                        │
│            │  ─────────────────────────────────────────────────  │
│            │                                                     │
│            │  [💬 Chat] [🎯 Flashcards] [📝 Quiz] [🧠 Mind Map]   │
│            │                                                     │
│            │  ═════════════════════════════════════════════════  │
│            │  CHAT MODE:                                         │
│            │  ═════════════════════════════════════════════════  │
│            │                                                     │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ Context: Cell Biology - Mitosis    [Change] │   │
│            │  └─────────────────────────────────────────────────┘   │
│            │                                                     │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ 👤 What are the phases of mitosis?          │   │
│            │  │                                             │   │
│            │  │ 🤖 The phases of mitosis are:               │   │
│            │  │    1. Prophase                              │   │
│            │  │    2. Metaphase                             │   │
│            │  │    3. Anaphase                              │   │
│            │  │    4. Telophase                             │   │
│            │  │                                             │   │
│            │  │    Remember: PMAT!                          │   │
│            │  │    [📋 Copy] [💾 Save to Notes]             │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │  Type your message...           [📎] [➤]    │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  Usage: 12/50 messages today                        │
│            └─────────────────────────────────────────────────────┘
AI Chat Features:
Typing indicator with animated dots
Markdown rendering with syntax highlighting
LaTeX support for math equations
Copy button on code blocks
Conversation history sidebar (collapsible)
Flashcards Mode:
Copy
┌─────────────────────────────────────────────────────────┐
│  Generate Flashcards                                    │
│  Topic: [Cell Biology - Mitosis              ▼]         │
│  Count: [10 cards ▼]    Difficulty: [Medium ▼]          │
│  [Generate Flashcards]                                  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │                                                 │   │
│  │        What are the 4 phases of mitosis?        │   │
│  │                                                 │   │
│  │              [Click to flip ↻]                  │   │
│  │                                                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  [←]  [Know it ✓]  [Still learning ~]  [Don't know ✗]  [→] │
│                                                         │
│  Progress: 5/10  Mastery: 2  Learning: 2  New: 6       │
└─────────────────────────────────────────────────────────┘
Quiz Mode:
Copy
┌─────────────────────────────────────────────────────────┐
│  Quiz: Newton's Laws of Motion                          │
│  Question 5 of 15                    Time: 08:32        │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  A 5kg object experiences a net force of 20N.           │
│  What is its acceleration?                              │
│                                                         │
│  ○ A) 2 m/s²                                            │
│  ● B) 4 m/s²  ← Selected                                │
│  ○ C) 10 m/s²                                           │
│  ○ D) 25 m/s²                                           │
│                                                         │
│  [Previous]  [Flag for Review]  [Next →]                │
│                                                         │
│  Navigator: 1 2 3 4 [5] 6 7 8 9 10 11 12 13 14 15      │
└─────────────────────────────────────────────────────────┘
Mind Map Mode:
Interactive D3.js visualization
Zoom, pan, collapse/expand nodes
Color-coded branches
Export as PNG/SVG
📅 CALENDAR PAGE (/calendar)
Copy
Layout:
┌─────────────────────────────────────────────────────────────────┐
│  [Sidebar] │  Study Planner                           [+ Task]   │
│            │  ─────────────────────────────────────────────────  │
│            │                                                     │
│            │  [< January 2026 >]  [Month ▼] [Week ▼] [Today]     │
│            │                                                     │
│            │  Sun    Mon    Tue    Wed    Thu    Fri    Sat      │
│            │   29     30     31    [ 1 ]   [ 2 ]   [ 3 ]   [ 4 ] │
│            │                      ●○      ●       ○○            │
│            │   [ 5 ]  [ 6 ]  [ 7 ]  [ 8 ]  [ 9 ]  [10 ]  [11 ]   │
│            │    ●      ●●     ○      ●●●    ●      ●●     ●      │
│            │   [12 ]  [13 ]  [14 ]  [15 ]  [16 ]  [17 ]  [18 ]   │
│            │    ○      ●      ●●     ●      ○○     ●●●    ●●     │
│            │    ...                                                │
│            │                                                     │
│            │  ● = High Priority  ○ = Medium Priority              │
│            │                                                     │
│            │  Click any future date to add a task                 │
└─────────────────────────────────────────────────────────────────┘

Task Modal (on date click):
┌─────────────────────────────────────────┐
│  Add Task for January 15, 2026    [×]   │
│  ─────────────────────────────────────  │
│                                         │
│  Title *                                │
│  ┌─────────────────────────────────┐   │
│  │ Complete Physics Chapter 4      │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Description                            │
│  ┌─────────────────────────────────┐   │
│  │ Focus on electromagnetism...    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Priority: [High ●] [Medium ○] [Low ○]  │
│                                         │
│  Subject: [Physics              ▼]      │
│                                         │
│  [Cancel]              [Add Task]       │
└─────────────────────────────────────────┘
📊 ANALYTICS PAGE (/analytics)
Copy
Layout:
┌─────────────────────────────────────────────────────────────────┐
│  [Sidebar] │  Your Progress                                       │
│            │  ─────────────────────────────────────────────────  │
│            │                                                     │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │  Study Activity Heatmap (Last 30 Days)      │   │
│            │  │  [Color grid showing daily activity levels] │   │
│            │  └─────────────────────────────────────────────┘   │
│            │                                                     │
│            │  ┌────────────────────┐  ┌────────────────────┐   │
│            │  │ Subject Performance│  │ AI Tool Usage      │   │
│            │  │ [Radar Chart]      │  │ [Bar Chart]        │   │
│            │  │                    │  │ Chat: 45%          │   │
│            │  │ Math: 85%          │  │ Flashcards: 30%    │   │
│            │  │ Physics: 72%       │  │ Quiz: 20%          │   │
│            │  │ Chemistry: 90%     │  │ Mind Map: 5%       │   │
│            │  └────────────────────┘  └────────────────────┘   │
│            │                                                     │
│            │  Weekly AI Report (Generated Jan 26, 2026)          │
│            │  ┌─────────────────────────────────────────────┐   │
│            │  │ 📊 Performance Summary                       │   │
│            │  │ You completed 18/20 tasks this week! Great   │   │
│            │  │ job maintaining consistency.                 │   │
│            │  │                                             │   │
│            │  │ 🏆 Top Achievements                          │   │
│            │  │ • Perfect score on Physics quiz              │   │
│            │  │ • 5-day study streak                         │   │
│            │  │ • Completed Calculus Chapter 3               │   │
│            │  │                                             │   │
│            │  │ 📈 Areas for Improvement                     │   │
│            │  │ • Spend more time on Chemistry weak areas    │   │
│            │  │ • Review flashcards for better retention     │   │
│            │  └─────────────────────────────────────────────┘   │
│            └─────────────────────────────────────────────────────┘
💎 PRICING PAGE (/pricing)
Copy
Layout:
┌─────────────────────────────────────────────────────────────────┐
│  [Sidebar] │  Choose Your Plan                                    │
│            │  ─────────────────────────────────────────────────  │
│            │                                                     │
│            │  Monthly  [●──────○]  Yearly (Save 20%)            │
│            │                                                     │
│            │  ┌────────────┐  ┌────────────┐  ┌────────────┐    │
│            │  │   FREE     │  │    PRO     │  │   ELITE    │    │
│            │  │    ₹0      │  │   ₹249     │  │   ₹499     │    │
│            │  │  /month    │  │  /month    │  │  /month    │    │
│            │  │            │  │            │  │            │    │
│            │  │ ✓ 10 chat  │  │ ✓ 50 chat  │  │ ✓ 150 chat │    │
│            │  │ ✓ 2 flash  │  │ ✓ 5 flash  │  │ ✓ 15 flash │    │
│            │  │ ✗ Quiz     │  │ ✓ 3 quiz   │  │ ✓ 8 quiz   │    │
│            │  │ ✓ 1 mind   │  │ ✓ 2 mind   │  │ ✓ 5 mind   │    │
│            │  │            │  │            │  │            │    │
│            │  │ [Current]  │  │ [Upgrade]  │  │ [Upgrade]  │    │
│            │  └────────────┘  └────────────┘  └────────────┘    │
│            │                                                     │
│            │  🎓 Student Plan: ₹399/month (Verification Required) │
│            │  [Verify Student Status]                            │
│            └─────────────────────────────────────────────────────┘
⚙️ SETTINGS PAGE (/settings)
Copy
Tabs: Profile | Account | Notifications | Subscription | Danger Zone

Profile Tab:
┌─────────────────────────────────────────────────────────────────┐
│  Profile Information                                              │
│  ─────────────────────────────────────────────────────────────  │
│                                                                   │
│  [👤 Profile Picture Upload]                                      │
│                                                                   │
│  Full Name                                                        │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ Alex Johnson                                            │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                   │
│  Email                                                            │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ alex@example.com                                        │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                   │
│  Education Level                                                  │
│  [Undergraduate                               ▼]                  │
│                                                                   │
│  Learning Goals                                                   │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ Master Python, Learn React, Crack GATE...               │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                   │
│                              [Save Changes]                       │
└─────────────────────────────────────────────────────────────────┘
4. SHARED COMPONENTS
Sidebar Navigation
Copy
┌─────────┐
│  🎓 G   │  ← Logo (collapses to just icon)
│         │
│  🏠     │  ← Dashboard
│  📚     │  ← Courses
│  📅     │  ← Calendar
│  🤖     │  ← AI Study Lab
│  📊     │  ← Analytics
│         │
│  ⚙️     │  ← Settings
│  💎     │  ← Upgrade (if free plan)
│         │
│  [👤]   │  ← User menu (bottom)
└─────────┘

Expanded shows labels:
┌────────────────┐
│  🎓 Gradia     │
│                │
│  🏠 Dashboard  │
│  📚 My Courses │
│  📅 Calendar   │
│  🤖 AI Study Lab│
│  📊 Analytics  │
│                │
│  ⚙️ Settings   │
│  💎 Upgrade    │
│                │
│  [👤 Alex ▼]   │
└────────────────┘
Header
Copy
┌─────────────────────────────────────────────────────────────────┐
│  Good evening, Alex 👋                    [🔔] [💬] [👤 ▼]      │
└─────────────────────────────────────────────────────────────────┘

Dropdown Menu:
┌─────────────┐
│ Profile     │
│ Settings    │
│ ─────────── │
│ Help        │
│ Logout      │
└─────────────┘
Toast Notifications
Copy
┌─────────────────────────────────────────┐
│ ✅ Task completed successfully!    [×]  │
└─────────────────────────────────────────┘

Types:
- Success: Green left border
- Error: Red left border
- Warning: Amber left border
- Info: Blue left border
5. API INTEGRATION PATTERNS
Authentication Service
TypeScript
Copy
// src/services/auth.service.ts
class AuthService {
  async login(email: string, password: string): Promise<AuthResponse>
  async register(data: RegisterData): Promise<AuthResponse>
  async googleAuth(token: string): Promise<AuthResponse>
  async logout(): Promise<void>
  async refreshToken(): Promise<string>
}
AI Service
TypeScript
Copy
// src/services/ai.service.ts
class AIService {
  async sendMessage(data: ChatRequest): Promise<StreamingResponse>
  async generateFlashcards(data: FlashcardRequest): Promise<Flashcard[]>
  async generateQuiz(data: QuizRequest): Promise<Quiz>
  async generateMindMap(data: MindMapRequest): Promise<MindMapData>
  async getConversations(): Promise<Conversation[]>
  async getConversationHistory(id: string): Promise<Message[]>
}
API Client with Interceptors
TypeScript
Copy
// src/services/api.client.ts
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
});

// Request interceptor: Add auth token
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
6. STATE MANAGEMENT (Zustand)
Auth Store
TypeScript
Copy
// src/stores/auth.store.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (data: ProfileUpdate) => Promise<void>;
}
AI Usage Store
TypeScript
Copy
// src/stores/ai-usage.store.ts
interface AIUsageState {
  usage: {
    chat: { daily: number; limit: number };
    flashcards: { daily: number; limit: number };
    quizzes: { daily: number; limit: number };
    mindMaps: { daily: number; limit: number };
  };
  fetchUsage: () => Promise<void>;
  incrementUsage: (feature: AIFeature) => void;
}
7. ANIMATIONS & MICRO-INTERACTIONS
Page Transitions
TypeScript
Copy
// Framer Motion variants
const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3, ease: 'easeInOut' }
};
Card Hover Effects
css
Copy
.card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
}
Loading States
Skeleton screens for data fetching
Spinner buttons during submissions
Progress bars for file uploads
8. RESPONSIVE BREAKPOINTS
Table
Copy
Breakpoint	Width	Adjustments
Mobile	< 640px	Single column, collapsed sidebar (hamburger), stacked cards
Tablet	640-1024px	2-column grid, collapsible sidebar
Desktop	> 1024px	Full layout, persistent sidebar
9. ACCESSIBILITY REQUIREMENTS
WCAG 2.1 AA compliance
Keyboard navigation support
Screen reader compatible
Focus indicators on all interactive elements
Color contrast ratio ≥ 4.5:1
Reduced motion support (prefers-reduced-motion)
10. PERFORMANCE TARGETS
First Contentful Paint: < 1.5s
Time to Interactive: < 3s
Lighthouse Score: > 90
Bundle size: < 200KB (gzipped)
11. ENVIRONMENT SETUP
bash
Copy
# .env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
VITE_GOOGLE_CLIENT_ID=your-google-client-id
DISTINCTIVE FEATURES FOR HACKATHON
🎨 Monochrome Elegance: The ChatGPT-inspired dark theme with emerald accents creates a premium, focused learning environment that stands out from typical colorful ed-tech platforms.
⚡ Fluid AI Interactions: Streaming responses, typing indicators, and smooth state transitions make the AI feel alive and responsive.
📊 Visual Progress Tracking: Activity heatmaps, radar charts, and animated progress indicators gamify the learning experience.
🧠 Interactive Mind Maps: D3.js-powered visual concept mapping that's both beautiful and functional.
🎯 Smart Flashcards: Spaced repetition with flip animations and swipe gestures (mobile).
🔔 Contextual AI: The ability to select topics/documents as context makes the AI truly personalized.
💎 Transparent Pricing: Clear plan comparison with real-time usage tracking.