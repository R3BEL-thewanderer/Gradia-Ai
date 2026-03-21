import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface PlannerSectionProps {
  className?: string;
}

const PlannerSection = ({ className = '' }: PlannerSectionProps) => {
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
          { x: '-60vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          headline,
          { x: '40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          body,
          { x: '40vw', opacity: 0 },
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
          { x: '18vw', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          image,
          { x: 0, opacity: 1 },
          { x: '-14vw', opacity: 0.35, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  const tasks = [
    { title: 'Review Biology Chapter 5', time: '9:00 AM', completed: true, priority: 'high' },
    { title: 'Math Problem Set', time: '11:00 AM', completed: false, priority: 'medium' },
    { title: 'History Essay Draft', time: '2:00 PM', completed: false, priority: 'high' },
    { title: 'Flashcard Review', time: '4:00 PM', completed: false, priority: 'low' },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-400 bg-red-400/10';
      case 'medium':
        return 'text-yellow-400 bg-yellow-400/10';
      case 'low':
        return 'text-green-400 bg-green-400/10';
      default:
        return 'text-gray-400 bg-gray-400/10';
    }
  };

  return (
    <section
      ref={sectionRef}
      className={`pinned-section bg-[#7FA1B5] ${className}`}
    >
      {/* Left image panel */}
      <div
        ref={imageRef}
        className="photo-panel left-0 w-[52vw] gradient-bg-2"
      >
        <div className="w-full h-full flex items-center justify-center p-12">
          {/* Calendar/Task interface mockup */}
          <div className="w-full max-w-md bg-[rgba(43,60,67,0.95)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(246,247,251,0.1)]">
            {/* Header */}
            <div className="px-6 py-4 bg-[rgba(246,247,251,0.05)] border-b border-[rgba(246,247,251,0.1)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[#F6F7FB] font-semibold">Today's Tasks</h3>
                <span className="text-[rgba(246,247,251,0.5)] text-sm">Monday, Jan 15</span>
              </div>
              
              {/* Calendar mini */}
              <div className="flex gap-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((_day, i) => (
                  <div
                    key={i}
                    className={`flex-1 aspect-square rounded-lg flex items-center justify-center text-sm ${
                      i === 1
                        ? 'bg-[#F4B23A] text-[#2B3C43] font-semibold'
                        : 'bg-[rgba(246,247,251,0.05)] text-[rgba(246,247,251,0.5)]'
                    }`}
                  >
                    {i + 12}
                  </div>
                ))}
              </div>
            </div>

            {/* Task list */}
            <div className="p-6 space-y-3">
              {tasks.map((task, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border transition-all duration-300 ${
                    task.completed
                      ? 'border-[rgba(246,247,251,0.08)] bg-[rgba(246,247,251,0.03)]'
                      : 'border-[rgba(246,247,251,0.15)] bg-[rgba(246,247,251,0.05)]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 ${task.completed ? 'text-green-400' : 'text-[rgba(246,247,251,0.3)]'}`}>
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${task.completed ? 'text-[rgba(246,247,251,0.5)] line-through' : 'text-[#F6F7FB]'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1 text-xs text-[rgba(246,247,251,0.5)]">
                          <Clock className="w-3 h-3" />
                          {task.time}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add task button */}
            <div className="px-6 pb-6">
              <button className="w-full py-3 rounded-xl border border-dashed border-[rgba(246,247,251,0.2)] text-[rgba(246,247,251,0.5)] text-sm hover:bg-[rgba(246,247,251,0.05)] transition-colors">
                + Add new task
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right content panel */}
      <div
        ref={contentRef}
        className="content-panel left-[52vw] w-[48vw] bg-[#7FA1B5]"
      >
        <div className="max-w-[36vw] pl-[2vw]">
          {/* Icon badge */}
          <div className="w-14 h-14 rounded-2xl bg-[rgba(246,247,251,0.15)] flex items-center justify-center mb-8">
            <Calendar className="w-7 h-7 text-[#F6F7FB]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Plan your week.
            <br />
            <span className="text-[#2B3C43]">Protect your time.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.9)] mb-10 max-w-[32vw]"
          >
            Drag tasks onto your calendar, set priorities, and get gentle 
            nudges before deadlines. Sync across all your devices and never 
            miss a study session.
          </p>

          {/* Features */}
          <div className="space-y-4 mb-10">
            {[
              { icon: AlertCircle, text: 'Smart deadline reminders' },
              { icon: CheckCircle2, text: 'Recurring study sessions' },
              { icon: Clock, text: 'Time blocking & focus mode' },
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <feature.icon className="w-5 h-5 text-[#F4B23A]" />
                <span className="text-[rgba(246,247,251,0.85)] text-sm">{feature.text}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div ref={ctaRef}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-primary flex items-center gap-2 bg-[#2B3C43] text-[#F6F7FB] hover:bg-[#3a4f58]"
            >
              Open Planner
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlannerSection;
