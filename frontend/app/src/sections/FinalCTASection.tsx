import { useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Star, Zap, Github, Twitter, Linkedin, Instagram } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface FinalCTASectionProps {
  className?: string;
}

const FinalCTASection = ({ className = '' }: FinalCTASectionProps) => {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const cta = ctaRef.current;
    const footer = footerRef.current;

    if (!section || !cta || !footer) return;

    const ctx = gsap.context(() => {
      // Flowing section - animate on scroll
      gsap.fromTo(
        cta.querySelectorAll('.animate-item'),
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          scrollTrigger: {
            trigger: cta,
            start: 'top 75%',
            end: 'top 50%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        footer.querySelectorAll('.footer-col'),
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          scrollTrigger: {
            trigger: footer,
            start: 'top 85%',
            end: 'top 65%',
            scrub: 0.5,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const footerLinks = {
    Product: ['Features', 'Pricing', 'AI Chat', 'Flashcards', 'Quizzes', 'Mind Maps'],
    Company: ['About', 'Blog', 'Careers', 'Contact'],
    Legal: ['Privacy Policy', 'Terms of Service'],
  };

  const socialLinks = [
    { icon: Github, href: '#', label: 'GitHub' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
    { icon: Instagram, href: '#', label: 'Instagram' },
  ];

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className={`relative ${className}`}
    >
      {/* CTA Block */}
      <div
        ref={ctaRef}
        className="bg-[#7FA1B5] py-24 px-6"
      >
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="animate-item inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(43,60,67,0.2)] mb-8"
          >
            <Zap className="w-4 h-4 text-[#F4B23A]" />
            <span className="text-sm text-[#F6F7FB]">Start for free today</span>
          </motion.div>

          <h2 className="animate-item text-[clamp(36px,5vw,56px)] font-bold text-[#F6F7FB] leading-tight mb-6">
            Ready to study
            <br />
            <span className="text-[#2B3C43]">smarter?</span>
          </h2>

          <p className="animate-item text-lg text-[rgba(246,247,251,0.9)] mb-10 max-w-xl mx-auto">
            Start free. Upgrade when you need more power. No credit card required 
            to get started.
          </p>

          <div className="animate-item flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-[#2B3C43] text-[#F6F7FB] font-semibold rounded-full flex items-center justify-center gap-2 hover:bg-[#3a4f58] transition-colors shadow-lg"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-4 bg-transparent text-[#F6F7FB] font-semibold rounded-full border border-[rgba(246,247,251,0.3)] hover:bg-[rgba(246,247,251,0.1)] transition-colors"
            >
              View Pricing
            </motion.button>
          </div>

          {/* Trust indicators */}
          <div className="animate-item flex items-center justify-center gap-8 text-sm text-[rgba(246,247,251,0.8)]">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>10,000+ students</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-[#F4B23A] fill-[#F4B23A]" />
              <span>4.9 rating</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Block */}
      <div
        ref={footerRef}
        className="bg-[#2B3C43] py-16 px-6 lg:px-12"
      >
        <div className="max-w-7xl mx-auto">
          {/* Footer top */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Logo & description */}
            <div className="col-span-2 footer-col">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#F4B23A] flex items-center justify-center">
                  <span className="text-[#2B3C43] font-bold text-xl font-display">G</span>
                </div>
                <span className="text-[#F6F7FB] font-bold text-xl font-display">Gradia</span>
              </div>
              <p className="text-[rgba(246,247,251,0.6)] text-sm max-w-xs mb-6">
                AI-powered study companion for students. Learn smarter, not harder.
              </p>
              {/* Social links */}
              <div className="flex gap-3">
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.href}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-lg bg-[rgba(246,247,251,0.08)] flex items-center justify-center text-[rgba(246,247,251,0.6)] hover:bg-[rgba(246,247,251,0.15)] hover:text-[#F6F7FB] transition-colors"
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Product links */}
            <div className="footer-col">
              <h4 className="text-[#F6F7FB] font-semibold text-sm mb-4">Product</h4>
              <ul className="space-y-3">
                {footerLinks.Product.map((link, index) => (
                  <li key={index}>
                    <a
                      href="#"
                      className="text-[rgba(246,247,251,0.6)] text-sm hover:text-[#F6F7FB] transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company links */}
            <div className="footer-col">
              <h4 className="text-[#F6F7FB] font-semibold text-sm mb-4">Company</h4>
              <ul className="space-y-3">
                {footerLinks.Company.map((link, index) => (
                  <li key={index}>
                    <a
                      href="#"
                      className="text-[rgba(246,247,251,0.6)] text-sm hover:text-[#F6F7FB] transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal links */}
            <div className="footer-col">
              <h4 className="text-[#F6F7FB] font-semibold text-sm mb-4">Legal</h4>
              <ul className="space-y-3">
                {footerLinks.Legal.map((link, index) => (
                  <li key={index}>
                    <a
                      href="#"
                      className="text-[rgba(246,247,251,0.6)] text-sm hover:text-[#F6F7FB] transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Footer bottom */}
          <div className="pt-8 border-t border-[rgba(246,247,251,0.1)] flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[rgba(246,247,251,0.5)] text-sm">
              © 2026 Gradia. All rights reserved.
            </p>
            <p className="text-[rgba(246,247,251,0.4)] text-sm">
              Made with ❤️ by R3BEL
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
