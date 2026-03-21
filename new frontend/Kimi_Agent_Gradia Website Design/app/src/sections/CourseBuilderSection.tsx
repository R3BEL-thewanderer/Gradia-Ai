import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, Folder, FileText, ChevronRight, Plus } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface CourseBuilderSectionProps {
  className?: string;
}

const CourseBuilderSection = ({ className = '' }: CourseBuilderSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const image = imageRef.current;
    const headline = headlineRef.current;
    const body = bodyRef.current;
    const cta = ctaRef.current;

    if (!section || !image || !headline || !body || !cta) return;

    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
        },
      });

      // ENTRANCE (0% - 30%)
      scrollTl
        .fromTo(
          image,
          { x: '60vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          headline,
          { x: '-40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          body,
          { x: '-40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0.06
        )
        .fromTo(
          cta,
          { y: '18vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.1
        );

      // SETTLE (30% - 70%): Hold

      // EXIT (70% - 100%)
      scrollTl
        .fromTo(
          [headline, body, cta],
          { x: 0, opacity: 1 },
          { x: '-18vw', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          image,
          { x: 0, opacity: 1 },
          { x: '14vw', opacity: 0.35, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  const courseStructure = [
    {
      name: 'Biology 101',
      expanded: true,
      subjects: [
        {
          name: 'Cell Biology',
          chapters: [
            { name: 'Cell Structure', topics: 5 },
            { name: 'Cell Division', topics: 4 },
          ],
        },
        {
          name: 'Genetics',
          chapters: [
            { name: 'DNA & RNA', topics: 6 },
            { name: 'Inheritance', topics: 5 },
          ],
        },
      ],
    },
  ];

  return (
    <section
      ref={sectionRef}
      className={`pinned-section bg-[#2B3C43] ${className}`}
    >
      {/* Left content panel */}
      <div
        ref={contentRef}
        className="content-panel left-0 w-[48vw] bg-[#2B3C43]"
      >
        <div className="max-w-[36vw] pl-[8vw]">
          {/* Icon badge */}
          <div className="w-14 h-14 rounded-2xl bg-[rgba(244,178,58,0.15)] flex items-center justify-center mb-8">
            <BookOpen className="w-7 h-7 text-[#F4B23A]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Build courses that
            <br />
            <span className="text-[#F4B23A]">stay organized.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.85)] mb-10 max-w-[32vw]"
          >
            Structure subjects, chapters, and topics. Attach notes, links, and 
            files so everything lives in one place. The hierarchical organization 
            keeps your study materials perfectly structured.
          </p>

          {/* Hierarchy visualization */}
          <div className="flex items-center gap-4 mb-10">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-lg bg-[#F4B23A] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#2B3C43]" />
              </div>
              <span className="text-xs text-[rgba(246,247,251,0.5)] mt-1">Course</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[rgba(246,247,251,0.3)]" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-lg bg-[rgba(127,161,181,0.4)] flex items-center justify-center">
                <Folder className="w-5 h-5 text-[#F6F7FB]" />
              </div>
              <span className="text-xs text-[rgba(246,247,251,0.5)] mt-1">Subject</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[rgba(246,247,251,0.3)]" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-lg bg-[rgba(246,247,251,0.15)] flex items-center justify-center">
                <FileText className="w-5 h-5 text-[#F6F7FB]" />
              </div>
              <span className="text-xs text-[rgba(246,247,251,0.5)] mt-1">Topic</span>
            </div>
          </div>

          {/* CTA */}
          <div ref={ctaRef}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-primary flex items-center gap-2"
            >
              Start Building
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Right image panel */}
      <div
        ref={imageRef}
        className="photo-panel left-[48vw] w-[52vw] gradient-bg-3"
      >
        <div className="w-full h-full flex items-center justify-center p-12">
          {/* Course structure mockup */}
          <div className="w-full max-w-md bg-[rgba(43,60,67,0.95)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(246,247,251,0.1)]">
            {/* Header */}
            <div className="px-6 py-4 bg-[rgba(246,247,251,0.05)] border-b border-[rgba(246,247,251,0.1)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4B23A] flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-[#2B3C43]" />
                </div>
                <div>
                  <p className="text-[#F6F7FB] font-semibold text-sm">Biology 101</p>
                  <p className="text-[rgba(246,247,251,0.5)] text-xs">4 subjects • 24 topics</p>
                </div>
              </div>
              <button className="p-2 rounded-lg hover:bg-[rgba(246,247,251,0.08)] transition-colors">
                <Plus className="w-5 h-5 text-[rgba(246,247,251,0.6)]" />
              </button>
            </div>

            {/* Course tree */}
            <div className="p-6 space-y-4">
              {courseStructure[0].subjects.map((subject, sIndex) => (
                <div key={sIndex} className="space-y-2">
                  {/* Subject */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(127,161,181,0.15)] border border-[rgba(127,161,181,0.2)]">
                    <Folder className="w-5 h-5 text-[#7FA1B5]" />
                    <span className="text-[#F6F7FB] text-sm font-medium">{subject.name}</span>
                    <span className="ml-auto text-xs text-[rgba(246,247,251,0.5)]">
                      {subject.chapters.length} chapters
                    </span>
                  </div>

                  {/* Chapters */}
                  <div className="ml-6 space-y-2">
                    {subject.chapters.map((chapter, cIndex) => (
                      <div
                        key={cIndex}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.08)]"
                      >
                        <FileText className="w-4 h-4 text-[rgba(246,247,251,0.5)]" />
                        <span className="text-[rgba(246,247,251,0.85)] text-sm">{chapter.name}</span>
                        <span className="ml-auto text-xs text-[rgba(246,247,251,0.4)]">
                          {chapter.topics} topics
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Progress */}
            <div className="px-6 pb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[rgba(246,247,251,0.5)]">Course Progress</span>
                <span className="text-xs text-[#F4B23A] font-medium">42%</span>
              </div>
              <div className="h-2 bg-[rgba(246,247,251,0.1)] rounded-full overflow-hidden">
                <div className="w-[42%] h-full bg-[#F4B23A] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CourseBuilderSection;
