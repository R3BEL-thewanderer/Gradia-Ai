# Frontend Development Prompt for Gradia 2.0

**Objective:** Build a functional, responsive frontend for the Gradia 2.0 educational platform.
**Backend Base URL:** `http://localhost:5000/api`
**Authentication:** JWT Bearer Token (store in `localStorage`).

## 1. Authentication Pages
### Login Page (`/login`)
*   **Functionality:** User login with Email & Password.
*   **API:** `POST /api/auth/login`
    *   Body: `{ email, password }`
    *   Response: `{ token, user }` -> Store token.
*   **Redirect:** To Dashboard on success.

### Register Page (`/register`)
*   **Functionality:** New user registration.
*   **API:** `POST /api/auth/register`
    *   Body: `{ name, email, password }`
    *   Response: `{ token, user }`
*   **Redirect:** To Dashboard on success.

## 2. Core Dashboard (`/dashboard`)
*   **Functionality:**
    *   Display "Today's Focus" (Tasks due today + Overdue).
    *   Show Quick Stats (Tasks Due, Study Hours today).
    *   "Quick Add Task" button.
*   **API:**
    *   Fetch Tasks: `GET /api/tasks` (Filter frontend-side or use query params if available).
    *   User Profile: `GET /api/auth/me`.

## 3. Task Management (`/tasks` or Modal)
*   **Functionality:**
    *   **Create Task:** inputs for Title, Due Date, Priority (High/Medium/Low), Estimated Time, Subject, Topic.
    *   **Task Item:**
        *   **Start Button:** Starts the timer.
        *   **View Timer Button:** (If active) Opens Timer Modal.
        *   **Complete Button:** Marks done immediately.
*   **API:** 
    *   Create: `POST /api/tasks` body `{ title, dueDate, priority, ... }`
    *   Update: `PUT /api/tasks/:id`
    *   Delete: `DELETE /api/tasks/:id`

### Feature: Task Timer (Overlay/Modal)
*   **Functionality:**
    *   Visual countdown/stopwatch.
    *   Controls: Pause, Resume, Stop (Finish).
    *   **Sync:** Must sync state across tabs (use `BroadcastChannel`).
*   **API:**
    *   Start: `POST /api/tasks/:id/start`
    *   Pause: `POST /api/tasks/:id/pause`
    *   Resume: `POST /api/tasks/:id/resume`
    *   Stop: `POST /api/tasks/:id/stop`

## 4. Calendar (`/calendar`)
*   **Functionality:**
    *   Monthly view grid.
    *   dots/indicators for tasks on specific days (Red=High, Yellow=Medium, Blue=Low).
    *   **Clicking a Day:** Opens "Day View" modal/sidebar listing tasks for that date.
    *   **Validation:** Disable "Add Task" for past dates ("No Time Travel").
*   **API:**
    *   Fetch Data: `GET /api/tasks` (Map `dueDate` to calendar days).

## 5. AI Study Lab (`/study-lab`)
### Mind Maps (`/study-lab/mindmap`)
*   **Functionality:**
    *   Generate new Mind Map from Topic/Text.
    *   View saved Mind Maps (Hierarchical tree visualization).
*   **API:**
    *   Generate: `POST /api/ai/mindmap/generate` body `{ topic }`
    *   List: `GET /api/ai/mindmap`
    *   Get One: `GET /api/ai/mindmap/:id`

### Quizzes (`/study-lab/quiz`)
*   **Functionality:**
    *   Generate Quiz (Topic, Difficulty, Count).
    *   Take Quiz (Question by question or list).
    *   Submit Answers & View Result.
*   **API:**
    *   Generate: `POST /api/ai/quiz/generate`
    *   Submit: `POST /api/ai/quiz/:id/submit` body `{ answers: [{questionId, answer}] }`

## 6. Weekly Reports (`/reports`)
*   **Functionality:**
    *   List of past weekly reports.
    *   **Detail View:**
        *   Total Study Hours vs Planned.
        *   Subject Breakdown (Pie/Bar chart).
        *   AI Insights (Summary, Strengths, Weaknesses, Grade).
    *   **Action:** Download PDF.
*   **API:**
    *   List: `GET /api/reports/weekly/:userId`
    *   Generate New (Manual Trigger): `POST /api/reports/generate-weekly`
    *   Download PDF: `GET /api/reports/:id/pdf` (Handle blob response).

## 7. Profile & Settings (`/profile`)
*   **Functionality:**
    *   View User Details (Name, Email, Plan).
    *   Upgrade Plan (Payment Integration).
*   **API:**
    *   Get Details: `GET /api/auth/me`
    *   Create Order: `POST /api/payment/create-order`
    *   Verify Payment: `POST /api/payment/verify`
