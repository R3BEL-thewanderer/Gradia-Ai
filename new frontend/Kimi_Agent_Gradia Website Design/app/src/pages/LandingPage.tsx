import { useEffect, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navigation from '../components/Navigation';
import HeroSection from '../sections/HeroSection';

// Lazy-load below-the-fold sections for performance
const FeatureCardsSection = lazy(() => import('../sections/FeatureCardsSection'));
const AIChatSection = lazy(() => import('../sections/AIChatSection'));
const FlashcardsSection = lazy(() => import('../sections/FlashcardsSection'));
const MindMapSection = lazy(() => import('../sections/MindMapSection'));
const QuizSection = lazy(() => import('../sections/QuizSection'));
const PlannerSection = lazy(() => import('../sections/PlannerSection'));
const CourseBuilderSection = lazy(() => import('../sections/CourseBuilderSection'));
const AnalyticsSection = lazy(() => import('../sections/AnalyticsSection'));
const WeeklyReportsSection = lazy(() => import('../sections/WeeklyReportsSection'));
const FinalCTASection = lazy(() => import('../sections/FinalCTASection'));

gsap.registerPlugin(ScrollTrigger);

const LandingPage = () => {
  useEffect(() => {
    // Global snap configuration for pinned sections
    const setupGlobalSnap = () => {
      const pinned = ScrollTrigger.getAll()
        .filter(st => st.vars.pin)
        .sort((a, b) => a.start - b.start);

      const maxScroll = ScrollTrigger.maxScroll(window);
      if (!maxScroll || pinned.length === 0) return;

      const pinnedRanges = pinned.map(st => ({
        start: st.start / maxScroll,
        end: (st.end ?? st.start) / maxScroll,
        center: (st.start + ((st.end ?? st.start) - st.start) * 0.5) / maxScroll,
      }));

      ScrollTrigger.create({
        snap: {
          snapTo: (value: number) => {
            const inPinned = pinnedRanges.some(
              r => value >= r.start - 0.02 && value <= r.end + 0.02
            );
            if (!inPinned) return value;

            const target = pinnedRanges.reduce(
              (closest, r) =>
                Math.abs(r.center - value) < Math.abs(closest - value)
                  ? r.center
                  : closest,
              pinnedRanges[0]?.center ?? 0
            );
            return target;
          },
          duration: { min: 0.15, max: 0.35 },
          delay: 0,
          ease: 'power2.out',
        },
      });
    };

    // Delay to ensure all ScrollTriggers are created
    const timer = setTimeout(setupGlobalSnap, 500);

    return () => {
      clearTimeout(timer);
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);

  return (
    <div className="relative">
      {/* Grain overlay */}
      <div className="grain-overlay" />

      {/* Vignette overlay */}
      <div className="vignette-overlay" />

      {/* Navigation */}
      <Navigation />

      {/* Main content */}
      <main className="relative">
        {/* Hero loads eagerly (above the fold) */}
        <HeroSection className="z-10" />

        {/* Below-the-fold sections lazy-loaded */}
        <Suspense fallback={null}>
          <FeatureCardsSection className="z-20" />
          <AIChatSection className="z-30" />
          <FlashcardsSection className="z-40" />
          <MindMapSection className="z-50" />
          <QuizSection className="z-[60]" />
          <PlannerSection className="z-[70]" />
          <CourseBuilderSection className="z-[80]" />
          <AnalyticsSection className="z-[90]" />
          <WeeklyReportsSection className="z-[100]" />
          <FinalCTASection className="z-[110]" />
        </Suspense>
      </main>
    </div>
  );
};

export default LandingPage;
