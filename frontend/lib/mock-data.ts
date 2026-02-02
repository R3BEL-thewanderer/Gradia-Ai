/**
 * GRADIA - Demo Mock Data
 * Pre-populated data for demo/screen recording purposes
 */

// ============================================
// MOCK USER
// ============================================
export const mockUser = {
    _id: 'demo-user-001',
    name: 'Ashish Singh',
    email: 'ashish@gradia.edu',
    role: 'user' as const,
    educationLevel: 'Undergraduate',
    subscription: {
        plan: 'pro' as const,
        status: 'active' as const,
    },
};

// ============================================
// MOCK COURSES / SUBJECTS
// ============================================
export const mockCourses = [
    {
        _id: 'course-1',
        title: 'Computer Science',
        description: 'B.Tech CSE Semester 4',
        progress: 68,
        totalStudyTime: 4520,
        subjects: [
            {
                _id: 'sub-1',
                name: 'Data Structures & Algorithms',
                color: '#3B82F6',
                chapters: [
                    {
                        _id: 'ch-1',
                        title: 'Arrays & Linked Lists',
                        topics: [
                            { _id: 't-1', title: 'Array Operations', completed: true },
                            { _id: 't-2', title: 'Linked List Implementation', completed: true },
                            { _id: 't-3', title: 'Doubly Linked Lists', completed: false },
                        ],
                    },
                    {
                        _id: 'ch-2',
                        title: 'Trees & Graphs',
                        topics: [
                            { _id: 't-4', title: 'Binary Trees', completed: true },
                            { _id: 't-5', title: 'Graph Traversal (BFS/DFS)', completed: false },
                        ],
                    },
                ],
            },
            {
                _id: 'sub-2',
                name: 'Operating Systems',
                color: '#10B981',
                chapters: [
                    {
                        _id: 'ch-3',
                        title: 'Process Management',
                        topics: [
                            { _id: 't-6', title: 'Process Scheduling', completed: true },
                            { _id: 't-7', title: 'Deadlocks', completed: false },
                        ],
                    },
                ],
            },
            {
                _id: 'sub-3',
                name: 'Database Management',
                color: '#F59E0B',
                chapters: [
                    {
                        _id: 'ch-4',
                        title: 'SQL Fundamentals',
                        topics: [
                            { _id: 't-8', title: 'SELECT Queries', completed: true },
                            { _id: 't-9', title: 'JOINs & Subqueries', completed: true },
                        ],
                    },
                ],
            },
        ],
    },
    {
        _id: 'course-2',
        title: 'Mathematics',
        description: 'Engineering Mathematics III',
        progress: 45,
        totalStudyTime: 2180,
        subjects: [
            {
                _id: 'sub-4',
                name: 'Calculus',
                color: '#8B5CF6',
                chapters: [
                    {
                        _id: 'ch-5',
                        title: 'Differential Equations',
                        topics: [
                            { _id: 't-10', title: 'First Order ODEs', completed: true },
                            { _id: 't-11', title: 'Second Order ODEs', completed: false },
                        ],
                    },
                ],
            },
            {
                _id: 'sub-5',
                name: 'Linear Algebra',
                color: '#EC4899',
                chapters: [
                    {
                        _id: 'ch-6',
                        title: 'Matrices',
                        topics: [
                            { _id: 't-12', title: 'Matrix Operations', completed: true },
                            { _id: 't-13', title: 'Eigenvalues & Eigenvectors', completed: false },
                        ],
                    },
                ],
            },
        ],
    },
];

// ============================================
// MOCK FLASHCARD SETS
// ============================================
export const mockFlashcardSets = [
    {
        _id: 'deck-1',
        topic: 'Data Structures',
        cards: [
            { _id: 'fc-1', front: 'What is a Stack?', back: 'A linear data structure that follows LIFO (Last In, First Out) principle. Elements are added and removed from the same end called the "top".', difficulty: 'easy' },
            { _id: 'fc-2', front: 'What is the time complexity of Binary Search?', back: 'O(log n) - Binary search divides the search space in half with each comparison, making it logarithmic.', difficulty: 'medium' },
            { _id: 'fc-3', front: 'Explain Big O Notation', back: 'Big O notation describes the upper bound of algorithm complexity. It represents the worst-case scenario of how runtime or space grows as input size increases.', difficulty: 'medium' },
            { _id: 'fc-4', front: 'What is a Hash Table?', back: 'A data structure that maps keys to values using a hash function. Provides O(1) average time complexity for insert, delete, and search operations.', difficulty: 'medium' },
            { _id: 'fc-5', front: 'Difference between Array and Linked List?', back: 'Arrays have fixed size with O(1) access but O(n) insertion. Linked Lists have dynamic size with O(n) access but O(1) insertion at head.', difficulty: 'easy' },
        ],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'deck-2',
        topic: 'Operating Systems',
        cards: [
            { _id: 'fc-6', front: 'What is a Process?', back: 'A program in execution. It includes the program code, current activity (PC, registers), stack, data section, and heap.', difficulty: 'easy' },
            { _id: 'fc-7', front: 'What is Deadlock?', back: 'A situation where two or more processes are waiting for each other to release resources, causing all of them to be blocked indefinitely.', difficulty: 'medium' },
            { _id: 'fc-8', front: 'Explain Virtual Memory', back: 'A memory management technique that uses both hardware and software to allow a computer to use more memory than physically available by using disk space.', difficulty: 'hard' },
        ],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'deck-3',
        topic: 'Database Management',
        cards: [
            { _id: 'fc-9', front: 'What is Normalization?', back: 'The process of organizing data to reduce redundancy and improve data integrity. Common forms: 1NF, 2NF, 3NF, BCNF.', difficulty: 'medium' },
            { _id: 'fc-10', front: 'What is ACID in databases?', back: 'Atomicity (all or nothing), Consistency (valid state), Isolation (concurrent transactions), Durability (permanent changes).', difficulty: 'medium' },
        ],
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

// ============================================
// MOCK QUIZZES
// ============================================
export const mockQuizzes = [
    {
        _id: 'quiz-1',
        title: 'DSA Fundamentals',
        difficulty: 'medium',
        questionCount: 10,
        timeLimit: 15,
        status: 'completed' as const,
        score: 85,
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'quiz-2',
        title: 'SQL Mastery',
        difficulty: 'hard',
        questionCount: 15,
        timeLimit: 20,
        status: 'completed' as const,
        score: 72,
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'quiz-3',
        title: 'Operating Systems Basics',
        difficulty: 'easy',
        questionCount: 8,
        timeLimit: 10,
        status: 'not_started' as const,
    },
];

// ============================================
// MOCK TASKS / CALENDAR
// ============================================
const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const dayAfter = new Date(today);
dayAfter.setDate(dayAfter.getDate() + 2);
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);

export const mockTasks = [
    {
        _id: 'task-1',
        title: 'Complete Binary Tree Assignment',
        dueDate: tomorrow.toISOString(),
        priority: 'high' as const,
        status: 'in_progress' as const,
        estimatedMinutes: 90,
        subjectName: 'Data Structures',
    },
    {
        _id: 'task-2',
        title: 'Review SQL JOINs Chapter',
        dueDate: today.toISOString(),
        priority: 'medium' as const,
        status: 'pending' as const,
        estimatedMinutes: 45,
        subjectName: 'Database Management',
    },
    {
        _id: 'task-3',
        title: 'Practice Deadlock Problems',
        dueDate: dayAfter.toISOString(),
        priority: 'medium' as const,
        status: 'pending' as const,
        estimatedMinutes: 60,
        subjectName: 'Operating Systems',
    },
    {
        _id: 'task-4',
        title: 'Solve Differential Equations Set 5',
        dueDate: dayAfter.toISOString(),
        priority: 'low' as const,
        status: 'pending' as const,
        estimatedMinutes: 40,
        subjectName: 'Calculus',
    },
    {
        _id: 'task-5',
        title: 'Array Operations Quiz',
        dueDate: yesterday.toISOString(),
        priority: 'high' as const,
        status: 'completed' as const,
        estimatedMinutes: 30,
        subjectName: 'Data Structures',
    },
];

// ============================================
// MOCK AI CHAT MESSAGES
// ============================================
export const mockChatMessages = [
    {
        id: '1',
        role: 'user' as const,
        content: 'Can you explain the difference between BFS and DFS?',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
        id: '2',
        role: 'assistant' as const,
        content: `Great question! Here's a comparison of **BFS (Breadth-First Search)** and **DFS (Depth-First Search)**:

## BFS (Breadth-First Search)
- **Strategy**: Explores all neighbors at the current depth before moving to the next level
- **Data Structure**: Uses a **Queue** (FIFO)
- **Memory**: O(V) - can be high for wide graphs
- **Best for**: Finding shortest path in unweighted graphs

## DFS (Depth-First Search)  
- **Strategy**: Explores as far as possible along each branch before backtracking
- **Data Structure**: Uses a **Stack** (or recursion)
- **Memory**: O(h) where h is height - more memory efficient
- **Best for**: Topological sorting, detecting cycles, maze solving

**Key Difference**: BFS finds the shortest path, DFS uses less memory but may not find the optimal path.`,
        timestamp: new Date(Date.now() - 28 * 60 * 1000),
    },
    {
        id: '3',
        role: 'user' as const,
        content: 'What is the time complexity for both?',
        timestamp: new Date(Date.now() - 25 * 60 * 1000),
    },
    {
        id: '4',
        role: 'assistant' as const,
        content: `Both BFS and DFS have the same time complexity:

## Time Complexity: **O(V + E)**
Where:
- **V** = Number of vertices (nodes)
- **E** = Number of edges

This is because both algorithms:
1. Visit each vertex exactly once → O(V)
2. Explore each edge exactly once → O(E)

## Space Complexity Difference:
- **BFS**: O(V) - Queue can hold all vertices at widest level
- **DFS**: O(V) worst case, but typically O(h) where h is the height of the graph

For a **tree** specifically, h = log(V) for balanced trees, making DFS more space-efficient! 🌳`,
        timestamp: new Date(Date.now() - 23 * 60 * 1000),
    },
];

// ============================================
// MOCK ANALYTICS DATA
// ============================================
export const mockAnalytics = {
    totalStudyHours: 45.5,
    tasksCompleted: 28,
    completionRate: 82,
    currentStreak: 7,
    weeklyGoal: 20,
    weeklyProgress: 14.5,

    studyTimeByDay: [
        { date: 'Mon', hours: 2.5 },
        { date: 'Tue', hours: 3.2 },
        { date: 'Wed', hours: 1.8 },
        { date: 'Thu', hours: 4.0 },
        { date: 'Fri', hours: 2.0 },
        { date: 'Sat', hours: 3.5 },
        { date: 'Sun', hours: 1.5 },
    ],

    subjectProgress: [
        { name: 'Data Structures', progress: 75, color: '#3B82F6' },
        { name: 'Operating Systems', progress: 60, color: '#10B981' },
        { name: 'Database Management', progress: 85, color: '#F59E0B' },
        { name: 'Calculus', progress: 45, color: '#8B5CF6' },
        { name: 'Linear Algebra', progress: 55, color: '#EC4899' },
    ],

    quizScores: [
        { name: 'DSA Quiz 1', score: 85, date: '2025-01-28' },
        { name: 'SQL Quiz', score: 72, date: '2025-01-30' },
        { name: 'OS Basics', score: 90, date: '2025-02-01' },
    ],

    achievements: [
        { id: 'streak-7', title: 'Week Warrior', description: '7 day study streak!', icon: '🔥', earnedAt: new Date().toISOString() },
        { id: 'quiz-master', title: 'Quiz Master', description: 'Scored above 80% in 3 quizzes', icon: '🏆', earnedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'early-bird', title: 'Early Bird', description: 'Studied before 7 AM', icon: '🌅', earnedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    ],
};

// ============================================
// MOCK DASHBOARD STATS
// ============================================
export const mockDashboardStats = {
    totalSubjects: 5,
    totalStudyHours: 45.5,
    tasksCompleted: 28,
    currentStreak: 7,
    upcomingTasks: mockTasks.filter(t => t.status !== 'completed').slice(0, 3),
    recentActivity: [
        { type: 'quiz', title: 'Completed DSA Quiz', time: '2 hours ago', icon: '📝' },
        { type: 'flashcard', title: 'Reviewed 15 flashcards', time: '4 hours ago', icon: '🃏' },
        { type: 'study', title: 'Studied Binary Trees', time: 'Yesterday', icon: '📚' },
        { type: 'task', title: 'Completed SQL Assignment', time: 'Yesterday', icon: '✅' },
    ],
};

// ============================================
// DEMO MODE FLAG
// ============================================
export const DEMO_MODE = true;
