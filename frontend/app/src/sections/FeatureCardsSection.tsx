import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { MessageSquare, Layers, Network } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface FeatureCardsSectionProps {
  className?: string;
}

const FeatureCardsSection = ({ className = '' }: FeatureCardsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const card1 = card1Ref.current;
    const card2 = card2Ref.current;
    const card3 = card3Ref.current;

    if (!section || !card1 || !card2 || !card3) return;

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

      // ENTRANCE (0% - 30%): Cards rise from bottom
      scrollTl
        .fromTo(
          card1,
          { y: '110vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          card2,
          { y: '110vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.04
        )
        .fromTo(
          card3,
          { y: '110vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.08
        );

      // SETTLE (30% - 70%): Hold position

      // EXIT (70% - 100%): Cards drift up
      scrollTl
        .fromTo(
          [card1, card2, card3],
          { y: 0, opacity: 1 },
          { y: '-40vh', opacity: 0, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  const features = [
    {
      ref: card1Ref,
      icon: MessageSquare,
      title: 'AI Study Companion',
      description: 'Ask anything. Get explanations, summaries, and examples in seconds.',
      gradient: 'from-[#3a5560] to-[#2B3C43]',
      iconBg: 'bg-[rgba(244,178,58,0.2)]',
      iconColor: 'text-[#F4B23A]',
    },
    {
      ref: card2Ref,
      icon: Layers,
      title: 'Smart Flashcards',
      description: 'Generate decks from your notes and review with spaced repetition.',
      gradient: 'from-[#4a6b7a] to-[#3d5a66]',
      iconBg: 'bg-[rgba(127,161,181,0.25)]',
      iconColor: 'text-[#7FA1B5]',
    },
    {
      ref: card3Ref,
      icon: Network,
      title: 'Mind Maps & Quizzes',
      description: 'Turn topics into visual maps and auto-built quizzes.',
      gradient: 'from-[#5a7b8a] to-[#4a6b7a]',
      iconBg: 'bg-[rgba(246,247,251,0.12)]',
      iconColor: 'text-[#F6F7FB]',
    },
  ];

  return (
    <section
      id="features"
      ref={sectionRef}
      className={`pinned-section bg-[#2B3C43] flex items-center justify-center ${className}`}
    >
      <div className="w-full px-[6vw]">
        {/* Section header */}
        <div className="text-center mb-12">
          <span className="gradia-micro-label mb-4 block">CORE FEATURES</span>
          <h2 className="text-[clamp(28px,3.2vw,44px)] font-bold text-[#F6F7FB] leading-tight">
            Everything you need to <span className="text-[#F4B23A]">excel</span>
          </h2>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              ref={feature.ref}
              className="group relative"
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ duration: 0.3 }}
            >
              <div
                className={`relative h-[72vh] max-h-[600px] rounded-[32px] overflow-hidden bg-gradient-to-b ${feature.gradient} border border-[rgba(246,247,251,0.1)] shadow-card transition-shadow duration-500 group-hover:shadow-card-hover`}
              >
                {/* Card content */}
                <div className="absolute inset-0 p-8 flex flex-col">
                  {/* Icon */}
                  <div
                    className={`w-14 h-14 rounded-2xl ${feature.iconBg} flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110`}
                  >
                    <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold text-[#F6F7FB] mb-4">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="text-[rgba(246,247,251,0.75)] leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Decorative illustration */}
                  <div className="flex-1 mt-8 relative">
                    <div className="absolute inset-0 flex items-end justify-center">
                      {index === 0 && (
                        <svg viewBox="0 0 200 150" className="w-full h-auto opacity-60">
                          <rect x="20" y="40" width="160" height="100" rx="8" fill="rgba(246,247,251,0.08)" />
                          <rect x="30" y="55" width="80" height="8" rx="2" fill="rgba(244,178,58,0.4)" />
                          <rect x="30" y="70" width="120" height="6" rx="2" fill="rgba(246,247,251,0.2)" />
                          <rect x="30" y="82" width="100" height="6" rx="2" fill="rgba(246,247,251,0.15)" />
                          <circle cx="160" cy="30" r="20" fill="rgba(244,178,58,0.15)" />
                        </svg>
                      )}
                      {index === 1 && (
                        <svg viewBox="0 0 200 150" className="w-full h-auto opacity-60">
                          <rect x="30" y="20" width="60" height="80" rx="6" fill="rgba(246,247,251,0.08)" />
                          <rect x="110" y="40" width="60" height="80" rx="6" fill="rgba(246,247,251,0.06)" />
                          <rect x="40" y="35" width="35" height="5" rx="1" fill="rgba(127,161,181,0.5)" />
                          <rect x="40" y="48" width="25" height="4" rx="1" fill="rgba(246,247,251,0.2)" />
                          <rect x="120" y="55" width="35" height="5" rx="1" fill="rgba(127,161,181,0.4)" />
                        </svg>
                      )}
                      {index === 2 && (
                        <svg viewBox="0 0 200 150" className="w-full h-auto opacity-60">
                          <circle cx="100" cy="75" r="30" fill="rgba(244,178,58,0.15)" />
                          <line x1="100" y1="45" x2="100" y2="20" stroke="rgba(246,247,251,0.3)" strokeWidth="2" />
                          <line x1="130" y1="75" x2="170" y2="75" stroke="rgba(246,247,251,0.2)" strokeWidth="2" />
                          <line x1="115" y1="55" x2="145" y2="35" stroke="rgba(246,247,251,0.25)" strokeWidth="2" />
                          <circle cx="100" cy="20" r="8" fill="rgba(246,247,251,0.2)" />
                          <circle cx="170" cy="75" r="8" fill="rgba(246,247,251,0.15)" />
                          <circle cx="145" cy="35" r="6" fill="rgba(244,178,58,0.3)" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hover glow effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(244,178,58,0.1)] to-transparent" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureCardsSection;
