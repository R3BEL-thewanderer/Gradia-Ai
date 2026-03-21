import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, BookOpen, Folder, FileText, ChevronRight, ChevronDown, Upload } from 'lucide-react';

interface Topic {
  id: number;
  name: string;
  files: number;
}

interface Chapter {
  id: number;
  name: string;
  topics: Topic[];
}

interface Subject {
  id: number;
  name: string;
  chapters: Chapter[];
}

interface Course {
  id: number;
  name: string;
  description: string;
  subjectCount: number;
  progress: number;
  subjects: Subject[];
}

const CoursesPage = () => {
  const [courses] = useState<Course[]>([
    {
      id: 1,
      name: 'Biology 101',
      description: 'Introduction to cellular biology, genetics, and ecology',
      subjectCount: 4,
      progress: 65,
      subjects: [
        {
          id: 1,
          name: 'Cell Biology',
          chapters: [
            {
              id: 1,
              name: 'Cell Structure',
              topics: [
                { id: 1, name: 'Organelles', files: 3 },
                { id: 2, name: 'Cell Membrane', files: 2 },
              ],
            },
            {
              id: 2,
              name: 'Cell Division',
              topics: [
                { id: 3, name: 'Mitosis', files: 4 },
                { id: 4, name: 'Meiosis', files: 3 },
              ],
            },
          ],
        },
        {
          id: 2,
          name: 'Genetics',
          chapters: [
            {
              id: 3,
              name: 'DNA & RNA',
              topics: [
                { id: 5, name: 'DNA Structure', files: 5 },
                { id: 6, name: 'Transcription', files: 3 },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 2,
      name: 'Advanced Mathematics',
      description: 'Calculus, linear algebra, and differential equations',
      subjectCount: 3,
      progress: 42,
      subjects: [],
    },
    {
      id: 3,
      name: 'Chemistry Fundamentals',
      description: 'Atomic structure, chemical bonding, and reactions',
      subjectCount: 5,
      progress: 78,
      subjects: [],
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCourse, setExpandedCourse] = useState<number | null>(1);
  const [expandedSubject, setExpandedSubject] = useState<number | null>(null);
  const [expandedChapter, setExpandedChapter] = useState<number | null>(null);

  const filteredCourses = courses.filter(course =>
    course.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F6F7FB]">Courses</h1>
          <p className="text-[rgba(246,247,251,0.75)]">Manage your learning materials</p>
        </div>
        <button className="px-5 py-2.5 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_8px30px_rgba(244,178,58,0.35)] transition-all">
          <Plus className="w-5 h-5" />
          Create Course
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.65)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search courses..."
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.5)] focus:outline-none focus:border-[#F4B23A] transition-colors"
        />
      </div>

      {/* Courses list */}
      <div className="space-y-4">
        {filteredCourses.map((course) => (
          <motion.div
            key={course.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl border border-[rgba(246,247,251,0.08)] overflow-hidden"
          >
            {/* Course header */}
            <div
              className="p-5 flex items-center gap-4 cursor-pointer hover:bg-[rgba(246,247,251,0.03)] transition-colors"
              onClick={() => setExpandedCourse(expandedCourse === course.id ? null : course.id)}
            >
              <div className="w-12 h-12 rounded-xl bg-[rgba(127,161,181,0.2)] flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-[#7FA1B5]" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-[#F6F7FB]">{course.name}</h3>
                <p className="text-sm text-[rgba(246,247,251,0.75)]">{course.description}</p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-sm text-[rgba(246,247,251,0.75)]">{course.subjectCount} subjects</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-24 h-2 bg-[rgba(246,247,251,0.1)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F4B23A] rounded-full"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-[#F4B23A]">{course.progress}%</span>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[rgba(246,247,251,0.75)] transition-transform ${expandedCourse === course.id ? 'rotate-180' : ''
                    }`}
                />
              </div>
            </div>

            {/* Expanded content */}
            <AnimatePresence>
              {expandedCourse === course.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 border-t border-[rgba(246,247,251,0.08)]">
                    {/* Subjects */}
                    <div className="mt-4 space-y-2">
                      {course.subjects.map((subject) => (
                        <div key={subject.id} className="space-y-2">
                          {/* Subject header */}
                          <div
                            className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(127,161,181,0.1)] cursor-pointer hover:bg-[rgba(127,161,181,0.15)] transition-colors"
                            onClick={() => setExpandedSubject(expandedSubject === subject.id ? null : subject.id)}
                          >
                            <Folder className="w-5 h-5 text-[#7FA1B5]" />
                            <span className="text-[#F6F7FB] font-medium flex-1">{subject.name}</span>
                            <ChevronRight
                              className={`w-4 h-4 text-[rgba(246,247,251,0.75)] transition-transform ${expandedSubject === subject.id ? 'rotate-90' : ''
                                }`}
                            />
                          </div>

                          {/* Chapters */}
                          <AnimatePresence>
                            {expandedSubject === subject.id && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: 'auto' }}
                                exit={{ height: 0 }}
                                className="ml-6 overflow-hidden"
                              >
                                <div className="space-y-2">
                                  {subject.chapters.map((chapter) => (
                                    <div key={chapter.id} className="space-y-2">
                                      {/* Chapter header */}
                                      <div
                                        className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(246,247,251,0.05)] cursor-pointer hover:bg-[rgba(246,247,251,0.08)] transition-colors"
                                        onClick={() => setExpandedChapter(expandedChapter === chapter.id ? null : chapter.id)}
                                      >
                                        <FileText className="w-4 h-4 text-[rgba(246,247,251,0.6)]" />
                                        <span className="text-[rgba(246,247,251,0.85)] flex-1">{chapter.name}</span>
                                        <ChevronRight
                                          className={`w-4 h-4 text-[rgba(246,247,251,0.65)] transition-transform ${expandedChapter === chapter.id ? 'rotate-90' : ''
                                            }`}
                                        />
                                      </div>

                                      {/* Topics */}
                                      <AnimatePresence>
                                        {expandedChapter === chapter.id && (
                                          <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: 'auto' }}
                                            exit={{ height: 0 }}
                                            className="ml-6 overflow-hidden"
                                          >
                                            <div className="space-y-2">
                                              {chapter.topics.map((topic) => (
                                                <div
                                                  key={topic.id}
                                                  className="flex items-center justify-between p-3 rounded-xl bg-[rgba(246,247,251,0.03)] border border-[rgba(246,247,251,0.05)]"
                                                >
                                                  <span className="text-[rgba(246,247,251,0.7)] text-sm">{topic.name}</span>
                                                  <div className="flex items-center gap-3">
                                                    <span className="text-xs text-[rgba(246,247,251,0.65)]">{topic.files} files</span>
                                                    <button className="p-2 rounded-lg hover:bg-[rgba(246,247,251,0.08)] text-[rgba(246,247,251,0.75)] hover:text-[#F6F7FB] transition-colors">
                                                      <Upload className="w-4 h-4" />
                                                    </button>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>

                    {/* Add subject button */}
                    <button className="mt-4 w-full py-3 rounded-xl border border-dashed border-[rgba(246,247,251,0.3)] text-[rgba(246,247,251,0.75)] hover:bg-[rgba(246,247,251,0.05)] transition-colors flex items-center justify-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Subject
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CoursesPage;
;
