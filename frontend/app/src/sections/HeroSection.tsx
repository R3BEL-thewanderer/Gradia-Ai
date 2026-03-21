import { useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Users, Star } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  className?: string;
}

const HeroSection = ({ className = '' }: HeroSectionProps) => {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    const image = imageRef.current;
    const headline = headlineRef.current;
    const subheadline = subheadlineRef.current;
    const cta = ctaRef.current;
    const glow = glowRef.current;

    if (!section || !content || !image || !headline || !subheadline || !cta || !glow) return;

    const ctx = gsap.context(() => {
      // Initial load animation
      const loadTl = gsap.timeline({ delay: 0.3 });

      loadTl
        .fromTo(
          image,
          { x: '-60vw', opacity: 0 },
          { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }
        )
        .fromTo(
          headline,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' },
          '-=0.5'
        )
        .fromTo(
          subheadline,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' },
          '-=0.4'
        )
        .fromTo(
          cta,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.5, ease: 'power2.out' },
          '-=0.3'
        )
        .fromTo(
          glow,
          { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 0.18, duration: 1.1, ease: 'power2.out' },
          '-=0.8'
        );

      // Scroll-driven exit animation
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
          onLeaveBack: () => {
            // Reset all elements when scrolling back to top
            gsap.set([headline, subheadline, cta], { y: 0, opacity: 1, x: 0 });
            gsap.set(image, { x: 0, opacity: 1 });
            gsap.set(glow, { y: 0, opacity: 0.18 });
          },
        },
      });

      // ENTRANCE (0% - 30%): Hold position (already visible from load animation)
      // SETTLE (30% - 70%): Hold position
      // EXIT (70% - 100%): Elements exit

      scrollTl
        .fromTo(
          [headline, subheadline, cta],
          { y: 0, opacity: 1 },
          { y: '-18vh', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          image,
          { x: 0, opacity: 1 },
          { x: '-18vw', opacity: 0.35, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          glow,
          { y: 0, opacity: 0.18 },
          { y: '-10vh', opacity: 0, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`pinned-section bg-[#2B3C43] ${className}`}
    >
      {/* Glow decoration */}
      <div
        ref={glowRef}
        className="absolute left-[46vw] top-[-18vh] w-[42vw] h-[42vw] rounded-full bg-[rgba(244,178,58,0.18)] blur-[80px] pointer-events-none"
      />

      {/* Left image panel */}
      <div
        ref={imageRef}
        className="photo-panel left-0 w-[52vw] gradient-bg-1"
      >
        <div className="w-full h-full flex items-center justify-center relative">
          {/* Abstract study illustration */}
          <div className="relative w-[80%] h-[70%]">
            <svg viewBox="0 0 400 300" className="w-full h-full">
              {/* Laptop */}
              <rect x="80" y="140" width="240" height="140" rx="8" fill="rgba(246,247,251,0.1)" />
              <rect x="90" y="150" width="220" height="120" rx="4" fill="rgba(246,247,251,0.05)" />
              {/* Screen content */}
              <rect x="100" y="165" width="80" height="8" rx="2" fill="rgba(244,178,58,0.6)" />
              <rect x="100" y="180" width="120" height="6" rx="2" fill="rgba(246,247,251,0.3)" />
              <rect x="100" y="192" width="100" height="6" rx="2" fill="rgba(246,247,251,0.2)" />
              <rect x="100" y="204" width="140" height="6" rx="2" fill="rgba(246,247,251,0.2)" />
              {/* Floating cards */}
              <rect x="20" y="60" width="80" height="100" rx="12" fill="rgba(244,178,58,0.15)" />
              <rect x="30" y="75" width="50" height="6" rx="2" fill="rgba(244,178,58,0.5)" />
              <rect x="30" y="90" width="40" height="4" rx="1" fill="rgba(246,247,251,0.3)" />
              <rect x="30" y="100" width="45" height="4" rx="1" fill="rgba(246,247,251,0.2)" />
              
              <rect x="300" y="40" width="70" height="90" rx="10" fill="rgba(246,247,251,0.08)" />
              <rect x="310" y="55" width="40" height="6" rx="2" fill="rgba(246,247,251,0.4)" />
              
              {/* Connection lines */}
              <path d="M100 140 Q60 100 60 160" stroke="rgba(244,178,58,0.3)" strokeWidth="2" fill="none" />
              <path d="M300 140 Q335 100 335 130" stroke="rgba(246,247,251,0.2)" strokeWidth="2" fill="none" />
              
              {/* Glowing orbs */}
              <circle cx="350" cy="200" r="20" fill="rgba(244,178,58,0.2)" />
              <circle cx="50" cy="220" r="15" fill="rgba(246,247,251,0.1)" />
            </svg>
          </div>
        </div>
      </div>

      {/* Right content panel */}
      <div
        ref={contentRef}
        className="content-panel left-[52vw] w-[48vw] bg-[#2B3C43]"
      >
        <div className="max-w-[36vw] pl-[2vw]">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(244,178,58,0.15)] border border-[rgba(244,178,58,0.25)] mb-8"
          >
            <Sparkles className="w-4 h-4 text-[#F4B23A]" />
            <span className="text-sm font-medium text-[#F4B23A]">Powered by Google Gemini AI</span>
          </motion.div>

          {/* Headline */}
          <h1
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Study smarter.
            <br />
            <span className="text-[#F4B23A]">Create faster.</span>
          </h1>

          {/* Subheadline */}
          <p
            ref={subheadlineRef}
            className="gradia-body text-[rgba(246,247,251,0.85)] mb-10 max-w-[32vw]"
          >
            AI-powered tools for flashcards, quizzes, mind maps, and course planning. 
            Your ultimate study companion that adapts to how you learn.
          </p>

          {/* CTA buttons */}
          <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 mb-8">
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/register')}
              className="gradia-btn-primary flex items-center justify-center gap-2"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-secondary"
            >
              See How It Works
            </motion.button>
          </div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="flex items-center gap-6 text-sm text-[rgba(246,247,251,0.6)]"
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>10,000+ students</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-[#F4B23A] fill-[#F4B23A]" />
              <span>4.9 rating</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
