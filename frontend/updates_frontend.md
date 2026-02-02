# Gradia Frontend Updates - Complete Specification

## PROJECT CONTEXT

You are updating an existing Next.js + React + TypeScript frontend built with V0 by Vercel. This frontend needs to:
1. Remove all V0/Vercel branding and agents
2. Connect to real backend API (http://localhost:5000/api)
3. Remove all mock data
4. Implement production-ready features
5. Follow the PRD (Product Requirements Document) specifications

**Read the uploaded PRD document before implementing ANY feature for complete context and business logic.**

---

## CRITICAL: REMOVE V0/VERCEL BRANDING

### TASK 1: Clean Up V0/Vercel Code

**Search and remove:**
- All references to "v0" or "V0"
- Vercel agent code
- Vercel logos
- Any V0-generated comments
- V0 branding in metadata

**Files to check:**
- `app/layout.tsx` - Remove V0 metadata
- `package.json` - Remove V0 dependencies
- All component files - Remove V0 comments
- `public/` folder - Remove V0 logos/images
- Any config files with V0 references

**Replace with:**
- Gradia branding
- Clean code without agent comments
- Proper Gradia metadata

---

## PAGE-BY-PAGE UPDATES

### 📄 PAGE 1: LANDING PAGE

**Current Issues:**
- ❌ Claims "Trusted by 50,000+ students" (fake data - new platform)
- ❌ Login with GitHub option (not needed)
- ❌ Google OAuth not functional

**Required Changes:**

1. **Remove Fake Social Proof**
   ```typescript
   // REMOVE THIS
   <p>Trusted by 50,000+ students worldwide</p>
   
   // REPLACE WITH
   <p>Join students mastering their studies with AI</p>
   // OR simply remove the line
   ```

2. **Remove GitHub Login**
   ```typescript
   // DELETE this button
   <Button onClick={loginWithGitHub}>
     <GithubIcon /> Continue with GitHub
   </Button>
   ```

3. **Implement Google OAuth (Functional)**

   **Create: `lib/google-oauth.ts`**
   ```typescript
   export const initiateGoogleLogin = () => {
     const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
     const redirectUri = `${window.location.origin}/auth/google/callback`;
     
     const params = new URLSearchParams({
       client_id: clientId!,
       redirect_uri: redirectUri,
       response_type: 'code',
       scope: 'openid email profile',
       access_type: 'offline',
       prompt: 'consent',
     });
     
     window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
   };
   ```

   **Update Login Button:**
   ```typescript
   import { initiateGoogleLogin } from '@/lib/google-oauth';
   
   <Button onClick={initiateGoogleLogin}>
     <GoogleIcon /> Continue with Google
   </Button>
   ```

   **Create Callback Page: `app/auth/google/callback/page.tsx`**
   ```typescript
   'use client';
   
   import { useEffect } from 'react';
   import { useRouter } from 'next/navigation';
   import { api } from '@/lib/api-client';
   
   export default function GoogleCallbackPage() {
     const router = useRouter();
     
     useEffect(() => {
       const handleCallback = async () => {
         const params = new URLSearchParams(window.location.search);
         const code = params.get('code');
         
         if (!code) {
           router.push('/login?error=no_code');
           return;
         }
         
         try {
           // Exchange code for user data via backend
           const response = await api.googleLogin(code);
           
           localStorage.setItem('auth_token', response.token);
           localStorage.setItem('user', JSON.stringify(response.user));
           
           router.push('/dashboard');
         } catch (error) {
           console.error('Google login failed:', error);
           router.push('/login?error=google_failed');
         }
       };
       
       handleCallback();
     }, [router]);
     
     return <div>Completing login...</div>;
   }
   ```

   **Update `.env.local`:**
   ```env
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
   NEXT_PUBLIC_GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   ```

---

### 📄 PAGE 2: SIGNUP PAGE

**Current Issues:**
- ❌ Fake benefit claims: "Unlimited Generations", "Premium Support"

**Required Changes:**

1. **Remove Fake Benefits**
   ```typescript
   // REMOVE THIS SECTION
   <div className="benefits">
     <CheckIcon /> Unlimited AI generations
     <CheckIcon /> Priority support
     <CheckIcon /> Advanced analytics
   </div>
   ```

2. **Replace with Honest Free Tier Benefits**
   ```typescript
   <div className="benefits">
     <CheckIcon /> 10 AI chats per day
     <CheckIcon /> 2 flashcard sets per week
     <CheckIcon /> Basic study analytics
     <CheckIcon /> Course organization
     <p className="text-sm text-muted-foreground mt-2">
       Upgrade anytime for unlimited access
     </p>
   </div>
   ```

3. **Add Google OAuth to Signup**
   - Same implementation as login page
   - Button: "Sign up with Google"

---

### 📄 PAGE 3: DASHBOARD

**Current Issues:**
- ❌ Mock data everywhere
- ❌ No "Today's Tasks" feature
- ❌ No task creation
- ❌ "Continue Learning" uses mock data
- ❌ Shows "Courses Enrolled" instead of "Subjects Added"

**Required Changes:**

#### 1. Remove All Mock Data

```typescript
// DELETE mock-api.ts imports
// import { getMockDashboardData } from '@/lib/mock-api';

// REPLACE WITH
import { api } from '@/lib/api-client';

// Fetch real data
const [stats, setStats] = useState(null);
const [todaysTasks, setTodaysTasks] = useState([]);
const [subjects, setSubjects] = useState([]);

useEffect(() => {
  const loadDashboard = async () => {
    try {
      const [statsData, tasksData, subjectsData] = await Promise.all([
        api.getUserStats(),
        api.getTasks(),
        api.getCourses(),
      ]);
      
      setStats(statsData);
      setTodaysTasks(filterTodaysTasks(tasksData));
      setSubjects(subjectsData);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  };
  
  loadDashboard();
}, []);
```

#### 2. Implement "Today's Tasks" Feature

**Add Task Creation Section:**
```typescript
'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreateTaskDialog } from '@/components/create-task-dialog';

export function TodaysTasks() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Today's Tasks</CardTitle>
        <Button onClick={() => setIsCreateDialogOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No tasks for today</p>
            <Button 
              variant="link" 
              onClick={() => setIsCreateDialogOpen(true)}
            >
              Create your first task
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map(task => (
              <TaskItem key={task._id} task={task} />
            ))}
          </div>
        )}
      </CardContent>
      
      <CreateTaskDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onTaskCreated={(newTask) => {
          setTasks([...tasks, newTask]);
          setIsCreateDialogOpen(false);
        }}
      />
    </Card>
  );
}
```

**Create Task Dialog Component:**
```typescript
// components/create-task-dialog.tsx

'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { api } from '@/lib/api-client';

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskCreated: (task: any) => void;
}

export function CreateTaskDialog({ open, onOpenChange, onTaskCreated }: CreateTaskDialogProps) {
  const [taskType, setTaskType] = useState<'general' | 'subject'>('general');
  const [formData, setFormData] = useState({
    title: '',
    dueDate: new Date().toISOString().split('T')[0], // Today
    priority: 'medium',
    estimatedMinutes: 30,
    subjectId: '',
    chapterId: '',
  });
  
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  
  // Load subjects when dialog opens
  useEffect(() => {
    if (open) {
      api.getCourses().then(setSubjects);
    }
  }, [open]);
  
  // Load chapters when subject is selected
  useEffect(() => {
    if (formData.subjectId) {
      api.getCourseDetails(formData.subjectId).then(course => {
        const allChapters = course.subjects
          .flatMap(s => s.chapters)
          .map(ch => ({ id: ch._id, name: ch.title }));
        setChapters(allChapters);
      });
    }
  }, [formData.subjectId]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const taskData = {
        title: formData.title,
        dueDate: formData.dueDate,
        priority: formData.priority,
        estimatedMinutes: formData.estimatedMinutes,
        ...(taskType === 'subject' && {
          courseId: formData.subjectId,
          chapterId: formData.chapterId,
        }),
      };
      
      const newTask = await api.createTask(taskData);
      onTaskCreated(newTask);
      
      // Broadcast to other tabs
      taskSync.broadcast({ type: 'CREATED', taskId: newTask._id });
      
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Task Type Toggle */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={taskType === 'general' ? 'default' : 'outline'}
              onClick={() => setTaskType('general')}
              className="flex-1"
            >
              General Task
            </Button>
            <Button
              type="button"
              variant={taskType === 'subject' ? 'default' : 'outline'}
              onClick={() => setTaskType('subject')}
              className="flex-1"
            >
              Subject-Specific
            </Button>
          </div>
          
          {/* Task Title */}
          <div>
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              placeholder="Complete Chapter 3 exercises"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>
          
          {/* Subject Selection (only if subject-specific) */}
          {taskType === 'subject' && (
            <>
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Select
                  value={formData.subjectId}
                  onValueChange={(value) => setFormData({...formData, subjectId: value})}
                >
                  <option value="">Select subject</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.title}
                    </option>
                  ))}
                </Select>
              </div>
              
              {formData.subjectId && (
                <div>
                  <Label htmlFor="chapter">Chapter (Optional)</Label>
                  <Select
                    value={formData.chapterId}
                    onValueChange={(value) => setFormData({...formData, chapterId: value})}
                  >
                    <option value="">No specific chapter</option>
                    {chapters.map(chapter => (
                      <option key={chapter.id} value={chapter.id}>
                        {chapter.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </>
          )}
          
          {/* Due Date */}
          <div>
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              id="dueDate"
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={formData.dueDate}
              onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
              required
            />
          </div>
          
          {/* Priority */}
          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => setFormData({...formData, priority: value})}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
          
          {/* Estimated Time */}
          <div>
            <Label htmlFor="estimatedMinutes">Estimated Time (minutes)</Label>
            <Input
              id="estimatedMinutes"
              type="number"
              min="5"
              step="5"
              value={formData.estimatedMinutes}
              onChange={(e) => setFormData({...formData, estimatedMinutes: parseInt(e.target.value)})}
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Create Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

#### 3. Fix "Continue Learning" Section

**Replace with Real Data:**
```typescript
// Change "Courses Enrolled" to "Subjects Added"

<Card>
  <CardHeader>
    <CardTitle>Continue Learning</CardTitle>
  </CardHeader>
  <CardContent>
    {subjects.length === 0 ? (
      <EmptyState
        title="No subjects yet"
        description="Add your first subject to start learning"
        action={
          <Button onClick={() => router.push('/dashboard/courses')}>
            Add Subject
          </Button>
        }
      />
    ) : (
      <div className="space-y-4">
        {subjects.map(subject => (
          <div key={subject._id} className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">{subject.title}</h4>
              <p className="text-sm text-muted-foreground">
                {subject.progress}% complete • {subject.totalStudyTime} min studied
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push(`/dashboard/courses/${subject._id}`)}
            >
              Continue
            </Button>
          </div>
        ))}
      </div>
    )}
  </CardContent>
</Card>
```

#### 4. Update Stats Cards

**Change "Courses Enrolled" to "Subjects Added":**
```typescript
<Card>
  <CardHeader className="flex flex-row items-center justify-between pb-2">
    <CardTitle className="text-sm font-medium">Subjects Added</CardTitle>
    <BookOpen className="h-4 w-4 text-muted-foreground" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold">{stats?.totalSubjects || 0}</div>
    <p className="text-xs text-muted-foreground">
      Across all your courses
    </p>
  </CardContent>
</Card>
```

---

### 📄 PAGE 5-6: COURSES PAGE

**Current Issues:**
- ❌ Mock course data
- ❌ No user-created courses
- ❌ No subject/chapter/topic management
- ❌ Topics not numbered properly (should be 1.1, 1.2, etc.)

**Required Changes:**

#### 1. Main Courses Page Structure

```typescript
'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  useEffect(() => {
    loadCourses();
  }, []);
  
  const loadCourses = async () => {
    try {
      const data = await api.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Failed to load courses:', error);
    }
  };
  
  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">My Subjects</h1>
          <p className="text-muted-foreground">
            Organize your learning materials
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Subject
        </Button>
      </div>
      
      {/* My Subjects Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">My Subjects</h2>
        {courses.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map(course => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </section>
      
      {/* Explore Section - Empty for now */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Explore</h2>
        <div className="text-center py-12 text-muted-foreground">
          <p>Coming soon: Discover curated study materials</p>
        </div>
      </section>
      
      <AddSubjectDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSubjectCreated={(newSubject) => {
          setCourses([...courses, newSubject]);
          setIsAddDialogOpen(false);
        }}
      />
    </div>
  );
}
```

#### 2. Subject Detail Page (with Chapters & Topics)

```typescript
// app/(dashboard)/dashboard/courses/[id]/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Plus, FileUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';

export default function SubjectDetailPage() {
  const params = useParams();
  const [subject, setSubject] = useState(null);
  const [expandedChapters, setExpandedChapters] = useState(new Set());
  
  useEffect(() => {
    loadSubjectDetails();
  }, [params.id]);
  
  const loadSubjectDetails = async () => {
    try {
      const data = await api.getCourseDetails(params.id as string);
      setSubject(data);
    } catch (error) {
      console.error('Failed to load subject:', error);
    }
  };
  
  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{subject?.title}</h1>
          <p className="text-muted-foreground">{subject?.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsUploadDialogOpen(true)}>
            <FileUp className="h-4 w-4 mr-2" />
            Upload File
          </Button>
          <Button onClick={() => setIsAddChapterDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Chapter
          </Button>
        </div>
      </div>
      
      {/* Chapters List */}
      <div className="space-y-4">
        {subject?.subjects?.[0]?.chapters?.map((chapter, chapterIndex) => (
          <Card key={chapter._id}>
            <CardHeader 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => toggleChapter(chapter._id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Chapter {chapterIndex + 1}: {chapter.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {chapter.topics?.length || 0} topics
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddTopicDialog(chapter._id);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  {expandedChapters.has(chapter._id) ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </div>
              </div>
            </CardHeader>
            
            {expandedChapters.has(chapter._id) && (
              <CardContent>
                <div className="space-y-2">
                  {chapter.topics?.map((topic, topicIndex) => (
                    <div
                      key={topic._id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-muted-foreground">
                          {chapterIndex + 1}.{topicIndex + 1}
                        </span>
                        <span>{topic.title}</span>
                        {topic.attachedFiles?.length > 0 && (
                          <Badge variant="outline">
                            {topic.attachedFiles.length} files
                          </Badge>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/dashboard/courses/${params.id}/${topic._id}`)}
                      >
                        View
                      </Button>
                    </div>
                  ))}
                  
                  {(!chapter.topics || chapter.topics.length === 0) && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No topics yet</p>
                      <Button
                        variant="link"
                        onClick={() => openAddTopicDialog(chapter._id)}
                      >
                        Add your first topic
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
```

#### 3. File Upload with Subject/Chapter Selection

```typescript
// components/upload-file-dialog.tsx

'use client';

export function UploadFileDialog({ open, onOpenChange }: Props) {
  const [fileType, setFileType] = useState<'general' | 'subject'>('subject');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [file, setFile] = useState<File | null>(null);
  
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  
  // Load subjects
  useEffect(() => {
    if (open) {
      api.getCourses().then(setSubjects);
    }
  }, [open]);
  
  // Load chapters when subject selected
  useEffect(() => {
    if (selectedSubject) {
      api.getCourseDetails(selectedSubject).then(course => {
        const allChapters = course.subjects[0].chapters;
        setChapters(allChapters);
      });
    }
  }, [selectedSubject]);
  
  // Load topics when chapter selected
  useEffect(() => {
    if (selectedChapter) {
      const chapter = chapters.find(ch => ch._id === selectedChapter);
      setTopics(chapter?.topics || []);
    }
  }, [selectedChapter, chapters]);
  
  const handleUpload = async () => {
    if (!file) return;
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Upload file first
      const uploadResult = await api.uploadFile(formData);
      
      // If subject-specific, attach to topic
      if (fileType === 'subject' && selectedTopic) {
        await api.attachFileToTopic(selectedTopic, uploadResult.fileId);
      }
      
      toast({ title: 'File uploaded successfully!' });
      onOpenChange(false);
      
    } catch (error) {
      toast({ title: 'Upload failed', variant: 'destructive' });
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload File</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* File Type Selection */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={fileType === 'general' ? 'default' : 'outline'}
              onClick={() => setFileType('general')}
              className="flex-1"
            >
              General File
            </Button>
            <Button
              type="button"
              variant={fileType === 'subject' ? 'default' : 'outline'}
              onClick={() => setFileType('subject')}
              className="flex-1"
            >
              Subject-Specific
            </Button>
          </div>
          
          {/* File Input */}
          <div>
            <Label>Select File</Label>
            <Input
              type="file"
              accept=".pdf,.docx,.txt,.png,.jpg"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          
          {/* Subject-Specific Options */}
          {fileType === 'subject' && (
            <>
              <div>
                <Label>Subject</Label>
                <Select
                  value={selectedSubject}
                  onValueChange={setSelectedSubject}
                >
                  <option value="">Select subject</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.title}
                    </option>
                  ))}
                </Select>
                {subjects.length === 0 && (
                  <Button
                    variant="link"
                    className="mt-2"
                    onClick={() => setIsCreatingNew(true)}
                  >
                    + Create new subject
                  </Button>
                )}
              </div>
              
              {selectedSubject && (
                <div>
                  <Label>Chapter</Label>
                  <Select
                    value={selectedChapter}
                    onValueChange={setSelectedChapter}
                  >
                    <option value="">Select chapter</option>
                    {chapters.map(chapter => (
                      <option key={chapter._id} value={chapter._id}>
                        {chapter.title}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              
              {selectedChapter && (
                <div>
                  <Label>Topic</Label>
                  <Select
                    value={selectedTopic}
                    onValueChange={setSelectedTopic}
                  >
                    <option value="">Select topic</option>
                    {topics.map(topic => (
                      <option key={topic._id} value={topic._id}>
                        {topic.title}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </>
          )}
          
          <Button onClick={handleUpload} disabled={!file}>
            Upload File
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

---

### 📄 PAGE 7: CALENDAR

**Implementation:**
Refer to the previous calendar-dashboard sync specification. Key points:

1. Block past date task creation
2. Show priority dots (max 3 per day)
3. Sync with dashboard in real-time
4. Allow task creation by clicking dates

---

### 📄 PAGE 8-9: ANALYTICS

**Current Issues:**
- ❌ Mock data
- ❌ Graphs not visible in dark mode
- ❌ Mock achievements

**Required Changes:**

#### 1. Connect to Real API

```typescript
'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { BarChart, LineChart } from 'recharts';

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadAnalytics();
  }, []);
  
  const loadAnalytics = async () => {
    try {
      const [stats, charts] = await Promise.all([
        api.getAnalyticsStats(),
        api.getAnalyticsCharts({ days: 7 }),
      ]);
      
      setAnalyticsData({ stats, charts });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) return <LoadingSkeleton />;
  
  return (
    <div className="container py-8 space-y-8">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard
          title="Study Hours"
          value={`${analyticsData.stats.totalStudyHours}h`}
          change={analyticsData.stats.studyHoursChange}
        />
        <StatsCard
          title="Tasks Completed"
          value={analyticsData.stats.tasksCompleted}
          change={analyticsData.stats.tasksChange}
        />
        <StatsCard
          title="Completion Rate"
          value={`${analyticsData.stats.completionRate}%`}
          change={analyticsData.stats.completionRateChange}
        />
        <StatsCard
          title="Current Streak"
          value={`${analyticsData.stats.currentStreak} days`}
        />
      </div>
      
      {/* Charts */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Study Time Trend</h3>
        <LineChart
          width={800}
          height={300}
          data={analyticsData.charts.studyTime}
        >
          <XAxis dataKey="date" stroke="currentColor" />
          <YAxis stroke="currentColor" />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
            }}
          />
          <Line
            type="monotone"
            dataKey="hours"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
          />
        </LineChart>
      </Card>
      
      {/* Subject Performance */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Subject Performance</h3>
        <BarChart
          width={800}
          height={300}
          data={analyticsData.charts.subjectPerformance}
        >
          <XAxis dataKey="subject" stroke="currentColor" />
          <YAxis stroke="currentColor" />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
            }}
          />
          <Bar dataKey="score" fill="hsl(var(--primary))" />
        </BarChart>
      </Card>
      
      {/* Achievements Section */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Achievements</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {analyticsData.stats.achievements?.map(achievement => (
            <div key={achievement.id} className="p-4 border rounded-lg">
              <div className="text-4xl mb-2">{achievement.icon}</div>
              <h4 className="font-medium">{achievement.title}</h4>
              <p className="text-sm text-muted-foreground">
                {achievement.description}
              </p>
              <div className="mt-2 text-xs text-muted-foreground">
                Earned {new Date(achievement.earnedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
```

#### 2. Fix Dark Mode Chart Visibility

```typescript
// Update chart colors to use CSS variables

<LineChart ...>
  <XAxis
    dataKey="date"
    stroke="hsl(var(--foreground))"  // Uses theme color
  />
  <YAxis stroke="hsl(var(--foreground))" />
  <Tooltip
    contentStyle={{
      backgroundColor: 'hsl(var(--card))',
      border: '1px solid hsl(var(--border))',
      color: 'hsl(var(--card-foreground))',
    }}
  />
  <Line
    type="monotone"
    dataKey="hours"
    stroke="hsl(var(--primary))"
    strokeWidth={2}
  />
</LineChart>
```

---

### 📄 PAGE 10: AI CHAT

**Current Issues:**
- ❌ Mock suggestions
- ❌ No file upload from device
- ❌ Chatbox needs fixing

**Required Changes:**

#### 1. Fix Chatbox and Add File Upload

```typescript
'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api-client';

export function AIChatBox() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
  };
  
  const handleSendMessage = async () => {
    if (!inputMessage.trim() && !attachedFile) return;
    
    // Add user message
    const userMessage = {
      role: 'user',
      content: inputMessage,
      file: attachedFile?.name,
    };
    setMessages([...messages, userMessage]);
    
    setInputMessage('');
    setAttachedFile(null);
    setIsLoading(true);
    
    try {
      // Upload file first if attached
      let fileContext = '';
      if (attachedFile) {
        const formData = new FormData();
        formData.append('file', attachedFile);
        const uploadResult = await api.uploadFile(formData);
        
        // Get file content for context
        fileContext = uploadResult.extractedText || '';
      }
      
      // Send message to AI
      const response = await api.sendChatMessage(
        inputMessage,
        conversationId,
        fileContext
      );
      
      // Add AI response
      setMessages(prev => [...prev, {
        role: 'model',
        content: response.message,
      }]);
      
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'error',
        content: 'Sorry, I encountered an error. Please try again.',
      }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              "flex",
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                "max-w-[80%] rounded-lg p-4",
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              )}
            >
              {message.file && (
                <div className="text-xs mb-2 opacity-70">
                  📎 {message.file}
                </div>
              )}
              <div className="prose prose-sm dark:prose-invert">
                {/* Render markdown */}
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-lg p-4">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Area */}
      <div className="border-t p-4">
        {attachedFile && (
          <div className="flex items-center gap-2 mb-2 p-2 bg-muted rounded">
            <Paperclip className="h-4 w-4" />
            <span className="text-sm flex-1">{attachedFile.name}</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAttachedFile(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.docx,.txt"
            onChange={handleFileSelect}
          />
          <Button
            variant="outline"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <Textarea
            placeholder="Ask anything about your subjects..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="min-h-[60px]"
          />
          <Button onClick={handleSendMessage} disabled={isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
```

#### 2. Replace Mock Suggestions with User Subjects

```typescript
// components/chat-suggestions.tsx

export function ChatSuggestions({ onSuggestionClick }: Props) {
  const [subjects, setSubjects] = useState([]);
  
  useEffect(() => {
    api.getCourses().then(setSubjects);
  }, []);
  
  const suggestions = [
    {
      title: "Learn a topic from your course!",
      action: () => openTopicSelector(),
    },
    ...subjects.slice(0, 3).map(subject => ({
      title: `Study ${subject.title}`,
      action: () => onSuggestionClick(`Help me study ${subject.title}`),
    })),
  ];
  
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {suggestions.map((suggestion, index) => (
        <Button
          key={index}
          variant="outline"
          className="h-auto py-4 text-left justify-start"
          onClick={suggestion.action}
        >
          {suggestion.title}
        </Button>
      ))}
    </div>
  );
}
```

#### 3. Topic Selector Dialog

```typescript
// When user clicks "Learn a topic from your course!"

function TopicSelectorDialog() {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [courses, setCourses] = useState([]);
  const [chapters, setChapters] = useState([]);
  
  // Load courses
  useEffect(() => {
    api.getCourses().then(setCourses);
  }, []);
  
  // Load chapters when course selected
  useEffect(() => {
    if (selectedCourse) {
      api.getCourseDetails(selectedCourse).then(course => {
        setChapters(course.subjects[0].chapters);
      });
    }
  }, [selectedCourse]);
  
  const handleStartLearning = () => {
    const course = courses.find(c => c._id === selectedCourse);
    const chapter = chapters.find(ch => ch._id === selectedChapter);
    
    const message = `I want to learn about ${chapter.title} from ${course.title}`;
    onSuggestionClick(message);
    onClose();
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select a Topic to Learn</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label>Course</Label>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              {courses.map(course => (
                <option key={course._id} value={course._id}>
                  {course.title}
                </option>
              ))}
            </Select>
          </div>
          
          {selectedCourse && (
            <div>
              <Label>Chapter</Label>
              <Select value={selectedChapter} onValueChange={setSelectedChapter}>
                {chapters.map(chapter => (
                  <option key={chapter._id} value={chapter._id}>
                    {chapter.title}
                  </option>
                ))}
              </Select>
            </div>
          )}
          
          <Button
            onClick={handleStartLearning}
            disabled={!selectedChapter}
            className="w-full"
          >
            Start Learning
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

---

### 📄 PAGE 11: FLASHCARDS

**Current Issues:**
- ❌ When generating, doesn't show topic selection options

**Required Changes:**

```typescript
// components/generate-flashcards-dialog.tsx

export function GenerateFlashcardsDialog({ open, onOpenChange }: Props) {
  const [generationMode, setGenerationMode] = useState<'topic' | 'chapter'>('topic');
  const [customTopic, setCustomTopic] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [numberOfCards, setNumberOfCards] = useState(10);
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Generate Flashcards</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Generation Mode Selection */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={generationMode === 'topic' ? 'default' : 'outline'}
              onClick={() => setGenerationMode('topic')}
              className="flex-1"
            >
              Custom Topic
            </Button>
            <Button
              type="button"
              variant={generationMode === 'chapter' ? 'default' : 'outline'}
              onClick={() => setGenerationMode('chapter')}
              className="flex-1"
            >
              From Chapter
            </Button>
          </div>
          
          {/* Custom Topic Input */}
          {generationMode === 'topic' && (
            <div>
              <Label>Topic</Label>
              <Input
                placeholder="e.g., Photosynthesis, Calculus Derivatives"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter any topic you want to study
              </p>
            </div>
          )}
          
          {/* Chapter Selection */}
          {generationMode === 'chapter' && (
            <>
              <div>
                <Label>Subject</Label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <option value="">Select subject</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.title}
                    </option>
                  ))}
                </Select>
              </div>
              
              {selectedSubject && (
                <div>
                  <Label>Chapter</Label>
                  <Select value={selectedChapter} onValueChange={setSelectedChapter}>
                    <option value="">Select chapter</option>
                    {chapters.map(chapter => (
                      <option key={chapter._id} value={chapter._id}>
                        {chapter.title}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </>
          )}
          
          {/* Number of Cards */}
          <div>
            <Label>Number of Cards</Label>
            <Select value={numberOfCards.toString()} onValueChange={(v) => setNumberOfCards(parseInt(v))}>
              <option value="5">5 cards</option>
              <option value="10">10 cards</option>
              <option value="15">15 cards</option>
              <option value="20">20 cards</option>
            </Select>
          </div>
          
          {/* Difficulty */}
          <div>
            <Label>Difficulty</Label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
          </div>
          
          <Button onClick={handleGenerate} className="w-full">
            Generate Flashcards
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

---

### 📄 PAGE 13: QUIZ

**Current Issues:**
- ❌ No timer display
- ❌ Shows correct/incorrect immediately
- ❌ Should only show results after submission

**Required Changes:**

```typescript
'use client';

import { useState, useEffect } from 'react';
import { Timer, CheckCircle, XCircle } from 'lucide-react';

export default function QuizPage() {
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const [quizStartTime, setQuizStartTime] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  
  // Timer countdown
  useEffect(() => {
    if (!quiz || !quizStartTime || isSubmitted) return;
    
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
      const remaining = quiz.timeLimit * 60 - elapsed;
      
      if (remaining <= 0) {
        handleSubmitQuiz();
        clearInterval(interval);
      } else {
        setTimeRemaining(remaining);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [quiz, quizStartTime, isSubmitted]);
  
  const startQuiz = async (quizId: string) => {
    try {
      const data = await api.startQuiz(quizId);
      setQuiz(data);
      setQuizStartTime(Date.now());
      setTimeRemaining(data.timeLimit * 60);
    } catch (error) {
      console.error('Failed to start quiz:', error);
    }
  };
  
  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setUserAnswers({
      ...userAnswers,
      [questionId]: answerIndex,
    });
  };
  
  const handleSubmitQuiz = async () => {
    try {
      const answers = quiz.questions.map(q => ({
        questionId: q._id,
        answer: userAnswers[q._id],
      }));
      
      const result = await api.submitQuiz(quiz._id, { answers });
      setResults(result);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Failed to submit quiz:', error);
    }
  };
  
  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Show results after submission
  if (isSubmitted && results) {
    return (
      <div className="container py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <span className="text-3xl font-bold text-primary">
                {results.score}%
              </span>
            </div>
            <CardTitle>Quiz Complete!</CardTitle>
            <p className="text-muted-foreground">
              You scored {results.correctAnswers} out of {results.questionCount}
            </p>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-6">
              {results.questions.map((question, index) => (
                <div key={index} className="border-b pb-4">
                  <div className="flex items-start gap-2 mb-2">
                    {question.isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">{question.question}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Your answer: {question.options[question.userAnswer]}
                      </p>
                      {!question.isCorrect && (
                        <p className="text-sm text-green-600 mt-1">
                          Correct answer: {question.options[question.correctAnswer]}
                        </p>
                      )}
                      {question.explanation && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          {question.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex gap-2 mt-6">
              <Button onClick={() => router.push('/dashboard/quiz')} className="flex-1">
                Back to Quizzes
              </Button>
              <Button onClick={retryQuiz} variant="outline" className="flex-1">
                Retry Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Quiz in progress
  const currentQuestion = quiz?.questions[currentQuestionIndex];
  
  return (
    <div className="container py-8">
      <Card className="max-w-2xl mx-auto">
        {/* Timer Header */}
        <div className="border-b p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {quiz?.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4" />
            <span className={cn(
              "font-mono text-lg font-semibold",
              timeRemaining < 60 && "text-red-500"
            )}>
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>
        
        <CardContent className="p-6">
          {/* Question */}
          <h3 className="text-xl font-semibold mb-6">
            {currentQuestion?.question}
          </h3>
          
          {/* Options */}
          <div className="space-y-3">
            {currentQuestion?.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(currentQuestion._id, index)}
                className={cn(
                  "w-full p-4 text-left border rounded-lg transition-all",
                  userAnswers[currentQuestion._id] === index
                    ? "border-primary bg-primary/10"
                    : "hover:border-primary/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                    userAnswers[currentQuestion._id] === index
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground"
                  )}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
        
        {/* Navigation */}
        <div className="border-t p-4 flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>
          
          {currentQuestionIndex === quiz?.questions.length - 1 ? (
            <Button onClick={handleSubmitQuiz}>
              Submit Quiz
            </Button>
          ) : (
            <Button onClick={() => setCurrentQuestionIndex(prev => prev + 1)}>
              Next
            </Button>
          )}
        </div>
        
        {/* Progress Bar */}
        <div className="h-1 bg-muted">
          <div
            className="h-full bg-primary transition-all"
            style={{
              width: `${((currentQuestionIndex + 1) / quiz?.questions.length) * 100}%`
            }}
          />
        </div>
      </Card>
    </div>
  );
}
```

**Add Generation Options (same as Flashcards):**
- Option 1: Custom topic
- Option 2: Select from subject → chapter

---

### 📄 PAGE 15: MIND MAPS

**Current Issue:**
- You don't like the current output

**Recommendation:**

Mind maps can be improved with better visualization. Here are 3 options:

**Option 1: Use D3.js for Better Visualization**
```typescript
import * as d3 from 'd3';

function renderMindMap(data) {
  // Create tree layout
  const treeLayout = d3.tree().size([width, height]);
  const root = d3.hierarchy(data);
  treeLayout(root);
  
  // Draw nodes and links with smooth curves
  // Add zoom/pan functionality
  // Color-code by topic hierarchy
}
```

**Option 2: Use React Flow**
```bash
npm install reactflow
```
```typescript
import ReactFlow from 'reactflow';

// Convert mind map data to React Flow format
// Add custom node styling
// Enable dragging and rearranging
```

**Option 3: Interactive Collapsible Tree**
```typescript
// Hierarchical view with expand/collapse
// Click to expand branches
// Color-coded levels
// Export as image
```

**My recommendation:** Use **React Flow** for the best user experience. It's interactive, beautiful, and easy to implement.

Would you like me to implement one of these options?

---

### 📄 PAGE 16: PROFILE

**Current Issues:**
- ❌ Timezone not based on country
- ❌ Can purchase subscription without selecting country

**Required Changes:**

```typescript
// app/(dashboard)/dashboard/settings/page.tsx

'use client';

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    country: '',
    state: '',
    timezone: '',
  });
  
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [timezones, setTimezones] = useState([]);
  
  // Load countries on mount
  useEffect(() => {
    // Use a public API or static list
    fetch('https://restcountries.com/v3.1/all')
      .then(res => res.json())
      .then(data => {
        const countryList = data.map(c => ({
          code: c.cca2,
          name: c.name.common,
          timezones: c.timezones,
        })).sort((a, b) => a.name.localeCompare(b.name));
        setCountries(countryList);
      });
  }, []);
  
  // Load states when country selected
  useEffect(() => {
    if (profile.country) {
      // Fetch states for selected country
      // You can use a states API or maintain a static list
      const selectedCountry = countries.find(c => c.code === profile.country);
      setTimezones(selectedCountry?.timezones || []);
      
      // Auto-select timezone if only one
      if (selectedCountry?.timezones.length === 1) {
        setProfile(prev => ({
          ...prev,
          timezone: selectedCountry.timezones[0],
        }));
      }
    }
  }, [profile.country, countries]);
  
  const handleSave = async () => {
    try {
      await api.updateProfile(profile);
      toast({ title: 'Profile updated successfully!' });
    } catch (error) {
      toast({ title: 'Failed to update profile', variant: 'destructive' });
    }
  };
  
  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Country Selection */}
          <div>
            <Label htmlFor="country">Country</Label>
            <Select
              value={profile.country}
              onValueChange={(value) => setProfile({...profile, country: value})}
            >
              <option value="">Select country</option>
              {countries.map(country => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              Required before purchasing subscription
            </p>
          </div>
          
          {/* State (if applicable) */}
          {profile.country && states.length > 0 && (
            <div>
              <Label htmlFor="state">State/Province</Label>
              <Select
                value={profile.state}
                onValueChange={(value) => setProfile({...profile, state: value})}
              >
                <option value="">Select state</option>
                {states.map(state => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </Select>
            </div>
          )}
          
          {/* Timezone (auto-populated based on country) */}
          {profile.country && timezones.length > 1 && (
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                value={profile.timezone}
                onValueChange={(value) => setProfile({...profile, timezone: value})}
              >
                <option value="">Select timezone</option>
                {timezones.map(tz => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Select>
            </div>
          )}
          
          {profile.country && timezones.length === 1 && (
            <div>
              <Label>Timezone</Label>
              <Input value={timezones[0]} disabled />
            </div>
          )}
          
          <Button onClick={handleSave}>Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Prevent Subscription Purchase Without Country:**

```typescript
// app/(dashboard)/dashboard/pricing/page.tsx

const handleSubscribe = async (planId: string) => {
  // Check if country is selected
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!user.country) {
    toast({
      title: 'Country required',
      description: 'Please select your country in Settings before subscribing.',
      variant: 'destructive',
    });
    router.push('/dashboard/settings');
    return;
  }
  
  // Proceed with Razorpay
  initiatePayment(planId);
};
```

---

### 📄 PAGE 17: PRICING

**Current Issues:**
- ❌ Shows yearly plans
- ❌ No auto-payment/recurring warning

**Required Changes:**

```typescript
// app/(dashboard)/dashboard/pricing/page.tsx

export default function PricingPage() {
  const plans = [
    {
      id: 'pro',
      name: 'Pro',
      price: 249,
      features: [
        '50 AI chats per day',
        '5 flashcard sets per day',
        '3 quizzes per day',
        '2 mind maps per day',
        'Advanced analytics',
      ],
    },
    {
      id: 'student',
      name: 'Student',
      price: 399,
      features: [
        '150 AI chats per day',
        '15 flashcard sets per day',
        '8 quizzes per day',
        '5 mind maps per day',
        'Priority support',
        'Student verification required',
      ],
      badge: 'Best Value',
    },
    {
      id: 'elite',
      name: 'Elite',
      price: 499,
      features: [
        'Same limits as Student',
        'No verification needed',
        'Premium support',
        'Early access to features',
      ],
    },
  ];
  
  return (
    <div className="container py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-xl text-muted-foreground">
          Monthly subscription • Cancel anytime
        </p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
        {plans.map(plan => (
          <Card key={plan.id} className="relative">
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm">
                  {plan.badge}
                </span>
              </div>
            )}
            
            <CardHeader className="text-center">
              <CardTitle>{plan.name}</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">₹{plan.price}</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            
            <CardContent>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button
                onClick={() => handleSubscribe(plan.id)}
                className="w-full"
                variant={plan.badge ? 'default' : 'outline'}
              >
                Subscribe Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Important Notes */}
      <Card className="max-w-3xl mx-auto mt-12 border-yellow-500/50 bg-yellow-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-500" />
            Important Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>
              ⚠️ <strong>Auto-Renewal:</strong> Your subscription will automatically renew each month on the same date. You'll be charged the plan amount unless you cancel.
            </li>
            <li>
              📅 <strong>Billing Cycle:</strong> Monthly billing on the date you subscribe (e.g., subscribe on Jan 15th → billed on 15th each month).
            </li>
            <li>
              🔄 <strong>Cancellation:</strong> Cancel anytime from your account settings. You'll retain access until the end of your current billing period.
            </li>
            <li>
              💳 <strong>Payment Method:</strong> We use Razorpay for secure payment processing. Your card details are never stored on our servers.
            </li>
            <li>
              🎓 <strong>Student Plan:</strong> Requires verification of student status (upload student ID and bonafide certificate). Approval typically takes 24-48 hours.
            </li>
            <li>
              🌍 <strong>Country Requirement:</strong> You must select your country in Settings before subscribing for accurate billing and timezone settings.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## ADDITIONAL FEATURES

### FEATURE 1: Daily Task Countdown Timer

**Already specified in previous conversation** - implement task timer with:
- Countdown from estimated time
- Persistence across refreshes
- Sync across tabs
- Pause/Resume/Stop functionality

### FEATURE 2: Yesterday's Summary on Login

**Create: `components/daily-summary-dialog.tsx`**

```typescript
'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api-client';

export function DailySummaryDialog() {
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState(null);
  
  useEffect(() => {
    checkForSummary();
  }, []);
  
  const checkForSummary = async () => {
    const lastLoginDate = localStorage.getItem('last_login_date');
    const today = new Date().toISOString().split('T')[0];
    
    // Check if user logged in yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (lastLoginDate === yesterdayStr) {
      // Load yesterday's summary
      try {
        const data = await api.getYesterdaySummary();
        setSummary(data);
        setShowSummary(true);
      } catch (error) {
        console.error('Failed to load summary:', error);
      }
    }
    
    // Update last login date
    localStorage.setItem('last_login_date', today);
  };
  
  const handleScheduleTask = async (taskId: string, newDate: string) => {
    try {
      await api.updateTask(taskId, { dueDate: newDate });
      setSummary(prev => ({
        ...prev,
        pendingTasks: prev.pendingTasks.filter(t => t._id !== taskId),
      }));
    } catch (error) {
      console.error('Failed to reschedule task:', error);
    }
  };
  
  if (!summary) return null;
  
  return (
    <Dialog open={showSummary} onOpenChange={setShowSummary}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Yesterday's Summary 📊</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Completed Tasks */}
          <div>
            <h4 className="font-semibold mb-2">Completed ✅</h4>
            {summary.completedTasks.length > 0 ? (
              <ul className="space-y-2">
                {summary.completedTasks.map(task => (
                  <li key={task._id} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="line-through text-muted-foreground">
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No tasks completed</p>
            )}
          </div>
          
          {/* Study Time */}
          <div>
            <h4 className="font-semibold mb-2">Study Time ⏱️</h4>
            <p className="text-2xl font-bold">{summary.totalStudyMinutes} minutes</p>
            <p className="text-sm text-muted-foreground">
              Across {summary.completedTasks.length} tasks
            </p>
          </div>
          
          {/* Pending/Overdue Tasks */}
          {summary.pendingTasks.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 text-orange-500">
                Pending Tasks ⚠️
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                These tasks were due yesterday but not completed:
              </p>
              <div className="space-y-2">
                {summary.pendingTasks.map(task => (
                  <div key={task._id} className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">{task.title}</span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleScheduleTask(task._id, new Date().toISOString().split('T')[0])}
                      >
                        Today
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          // Open date picker
                          const date = prompt('Enter new date (YYYY-MM-DD):');
                          if (date) handleScheduleTask(task._id, date);
                        }}
                      >
                        Reschedule
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Motivation Message */}
          <div className="bg-primary/10 p-4 rounded-lg">
            <p className="text-sm text-center">
              {summary.completedTasks.length > 0
                ? `Great job yesterday! You completed ${summary.completedTasks.length} task${summary.completedTasks.length > 1 ? 's' : ''}. Keep it up! 🎉`
                : "Let's make today productive! Start with your first task. 💪"}
            </p>
          </div>
        </div>
        
        <Button onClick={() => setShowSummary(false)} className="w-full">
          Let's Get Started!
        </Button>
      </DialogContent>
    </Dialog>
  );
}
```

**Add to Dashboard:**
```typescript
// app/(dashboard)/dashboard/page.tsx

export default function DashboardPage() {
  return (
    <>
      <DailySummaryDialog />
      {/* Rest of dashboard */}
    </>
  );
}
```

**Create Backend Endpoint:**
```typescript
// Backend: controllers/analyticsController.js

exports.getYesterdaySummary = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get tasks due yesterday
    const tasks = await Task.find({
      userId: userId,
      dueDate: {
        $gte: yesterday,
        $lt: today,
      },
    });
    
    const completed = tasks.filter(t => t.status === 'completed');
    const pending = tasks.filter(t => t.status !== 'completed');
    
    const totalStudyMinutes = completed.reduce((sum, task) => {
      return sum + (task.actualTimeSpent || 0) / 60;
    }, 0);
    
    res.json({
      success: true,
      summary: {
        completedTasks: completed,
        pendingTasks: pending,
        totalStudyMinutes: Math.round(totalStudyMinutes),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

---

## IMPLEMENTATION CHECKLIST

### Phase 1: Cleanup & Auth (2-3 hours)
- [ ] Remove all V0/Vercel branding
- [ ] Remove mock-api.ts
- [ ] Implement Google OAuth
- [ ] Add OAuth credentials to .env
- [ ] Test authentication flow

### Phase 2: Dashboard & Tasks (4-5 hours)
- [ ] Connect dashboard to real API
- [ ] Implement "Today's Tasks" feature
- [ ] Add Create Task dialog (general + subject-specific)
- [ ] Fix "Continue Learning" section
- [ ] Change "Courses Enrolled" to "Subjects Added"
- [ ] Implement task timer modal
- [ ] Add BroadcastChannel sync

### Phase 3: Courses & Files (3-4 hours)
- [ ] Build course/subject management
- [ ] Implement chapter system
- [ ] Add topic numbering (1.1, 1.2, etc.)
- [ ] Implement file upload with subject selection
- [ ] Create option to add new subjects during upload

### Phase 4: Calendar & Analytics (2-3 hours)
- [ ] Implement calendar sync
- [ ] Add past date validation
- [ ] Add priority dots
- [ ] Connect analytics to real API
- [ ] Fix dark mode chart colors
- [ ] Implement achievements system

### Phase 5: AI Features (4-5 hours)
- [ ] Fix AI Chat chatbox
- [ ] Add file upload to chat
- [ ] Replace mock suggestions
- [ ] Add topic selector for chat
- [ ] Implement flashcard generation options
- [ ] Fix quiz timer and results flow
- [ ] Add quiz generation options
- [ ] Improve mind map visualization

### Phase 6: Profile & Subscription (2-3 hours)
- [ ] Add country selection
- [ ] Implement timezone auto-selection
- [ ] Block subscription without country
- [ ] Remove yearly plans
- [ ] Add auto-payment warnings

### Phase 7: Additional Features (2-3 hours)
- [ ] Implement yesterday's summary
- [ ] Add task rescheduling
- [ ] Test all features end-to-end

---

## ENVIRONMENT VARIABLES REQUIRED

Update `.env.local`:

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_CLIENT_SECRET=your_client_secret

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxx
```

---

## TESTING CHECKLIST

After implementation, test:

- [ ] Google OAuth login works
- [ ] Dashboard loads real data
- [ ] Task creation (general and subject-specific) works
- [ ] Task timer counts down correctly
- [ ] Task timer persists across refresh
- [ ] Calendar blocks past dates
- [ ] Calendar shows priority dots correctly
- [ ] Course/subject/chapter/topic hierarchy works
- [ ] File upload with subject selection works
- [ ] AI Chat file upload works
- [ ] AI Chat suggestions based on user subjects
- [ ] Flashcard generation (both modes) works
- [ ] Quiz timer and results flow correct
- [ ] Analytics displays real data
- [ ] Charts visible in dark mode
- [ ] Country selection affects timezone
- [ ] Subscription blocked without country
- [ ] Yesterday's summary shows on next login
- [ ] Task rescheduling works

---

## NOTES FOR THE AI AGENT

**READ THESE CAREFULLY:**

1. **Always read the PRD before implementing** - The Product Requirements Document contains the complete business logic and user flows.

2. **Use TypeScript properly** - Define interfaces for all API responses and component props.

3. **Error handling is critical** - Every API call must have try-catch and user-friendly error messages.

4. **Mobile responsive** - Use Tailwind's responsive classes (sm:, md:, lg:, xl:).

5. **Dark mode support** - Use CSS variables (hsl(var(--primary))) instead of hardcoded colors.

6. **Loading states** - Show skeletons or spinners while fetching data.

7. **Empty states** - When no data exists, show helpful messages and CTAs.

8. **Real-time sync** - Use BroadcastChannel for cross-tab synchronization.

9. **Validation** - Client-side validation for forms, backend validates too.

10. **Keep it clean** - Remove all console.logs before marking complete.

---

## DEPLOYMENT NOTES

Before deploying:

1. Update API_URL to production backend
2. Use production Razorpay key
3. Use production Google OAuth credentials
4. Test all features in production environment
5. Set up error tracking (Sentry)
6. Enable analytics (if needed)

---

**This specification is comprehensive and production-ready. Follow the implementation checklist in order for best results. Read the PRD before implementing ANY feature. Good luck!** 🚀
