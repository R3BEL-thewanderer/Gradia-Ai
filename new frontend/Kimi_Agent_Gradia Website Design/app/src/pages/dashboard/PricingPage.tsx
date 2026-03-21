import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Sparkles, Zap, Crown, Star } from 'lucide-react';

const PricingPage = () => {
  const [region, setRegion] = useState<'india' | 'international'>('india');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      id: 'free',
      name: 'Free',
      icon: Star,
      price: { india: 0, international: 0 },
      description: 'Perfect for getting started',
      features: [
        { text: '10 AI Chats per day', included: true },
        { text: '2 Flashcard decks per week', included: true },
        { text: '1 Mind Map per week', included: true },
        { text: 'Basic Reports', included: true },
        { text: 'Quizzes', included: false },
        { text: 'PDF Export', included: false },
        { text: 'Priority Support', included: false },
      ],
      cta: 'Current Plan',
      disabled: true,
      popular: false,
    },
    {
      id: 'pro',
      name: 'Pro',
      icon: Zap,
      price: { india: 249, international: 3 },
      description: 'Most Popular',
      features: [
        { text: '50 AI Chats per day', included: true },
        { text: '5 Flashcard decks per day', included: true },
        { text: '3 Quizzes per day', included: true },
        { text: '2 Mind Maps per day', included: true },
        { text: 'AI Weekly Reports', included: true },
        { text: 'PDF Export', included: false },
        { text: 'Priority Support', included: false },
      ],
      cta: 'Upgrade to Pro',
      disabled: false,
      popular: true,
    },
    {
      id: 'student',
      name: 'Student',
      icon: Sparkles,
      price: { india: 399, international: 5 },
      description: 'For serious learners',
      features: [
        { text: '150 AI Chats per day', included: true },
        { text: '15 Flashcard decks per day', included: true },
        { text: '8 Quizzes per day', included: true },
        { text: '5 Mind Maps per day', included: true },
        { text: 'Advanced Analytics', included: true },
        { text: 'PDF Export', included: true },
        { text: 'Priority Support', included: false },
      ],
      cta: 'Upgrade to Student',
      disabled: false,
      popular: false,
    },
    {
      id: 'elite',
      name: 'Elite',
      icon: Crown,
      price: { india: 499, international: 7 },
      description: 'Everything & more',
      features: [
        { text: 'Unlimited AI Chats', included: true },
        { text: 'Unlimited Flashcards', included: true },
        { text: 'Unlimited Quizzes', included: true },
        { text: 'Unlimited Mind Maps', included: true },
        { text: 'Advanced Analytics', included: true },
        { text: 'PDF Export', included: true },
        { text: 'Priority Support + Early Access', included: true },
      ],
      cta: 'Go Elite',
      disabled: false,
      popular: false,
    },
  ];

  const currency = region === 'india' ? '₹' : '$';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[#F6F7FB] mb-2">Choose Your Plan</h1>
        <p className="text-[rgba(246,247,251,0.6)]">Upgrade to unlock more AI-powered features</p>
      </div>

      {/* Region toggle */}
      <div className="flex justify-center">
        <div className="inline-flex p-1 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)]">
          <button
            onClick={() => setRegion('india')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              region === 'india'
                ? 'bg-[#F4B23A] text-[#2B3C43]'
                : 'text-[rgba(246,247,251,0.7)] hover:text-[#F6F7FB]'
            }`}
          >
            India (INR) 🇮🇳
          </button>
          <button
            onClick={() => setRegion('international')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              region === 'international'
                ? 'bg-[#F4B23A] text-[#2B3C43]'
                : 'text-[rgba(246,247,251,0.7)] hover:text-[#F6F7FB]'
            }`}
          >
            International (USD) 🌍
          </button>
        </div>
      </div>

      {/* Billing cycle */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-4">
          <span className={`text-sm ${billingCycle === 'monthly' ? 'text-[#F6F7FB]' : 'text-[rgba(246,247,251,0.5)]'}`}>
            Monthly
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              billingCycle === 'yearly' ? 'bg-[#F4B23A]' : 'bg-[rgba(246,247,251,0.2)]'
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                billingCycle === 'yearly' ? 'left-7' : 'left-1'
              }`}
            />
          </button>
          <span className={`text-sm ${billingCycle === 'yearly' ? 'text-[#F6F7FB]' : 'text-[rgba(246,247,251,0.5)]'}`}>
            Yearly
            <span className="ml-2 px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-xs">
              Save 20%
            </span>
          </span>
        </div>
      </div>

      {/* Plans grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative rounded-2xl p-6 border ${
              plan.popular
                ? 'bg-[rgba(244,178,58,0.1)] border-[#F4B23A]'
                : 'bg-[rgba(246,247,251,0.05)] border-[rgba(246,247,251,0.08)]'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#F4B23A] text-[#2B3C43] text-xs font-semibold">
                Most Popular
              </div>
            )}

            <div className="text-center mb-6">
              <div className={`w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center ${
                plan.popular ? 'bg-[#F4B23A]' : 'bg-[rgba(246,247,251,0.1)]'
              }`}>
                <plan.icon className={`w-6 h-6 ${plan.popular ? 'text-[#2B3C43]' : 'text-[#F6F7FB]'}`} />
              </div>
              <h3 className="text-xl font-bold text-[#F6F7FB]">{plan.name}</h3>
              <p className="text-sm text-[rgba(246,247,251,0.5)]">{plan.description}</p>
            </div>

            <div className="text-center mb-6">
              <span className="text-4xl font-bold text-[#F6F7FB]">
                {currency}{plan.price[region]}
              </span>
              <span className="text-[rgba(246,247,251,0.5)]">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
            </div>

            <ul className="space-y-3 mb-6">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                  {feature.included ? (
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                  ) : (
                    <X className="w-5 h-5 text-[rgba(246,247,251,0.3)] flex-shrink-0" />
                  )}
                  <span className={feature.included ? 'text-[rgba(246,247,251,0.8)]' : 'text-[rgba(246,247,251,0.4)]'}>
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>

            <button
              disabled={plan.disabled}
              className={`w-full py-3 rounded-xl font-semibold transition-all ${
                plan.disabled
                  ? 'bg-[rgba(246,247,251,0.1)] text-[rgba(246,247,251,0.5)] cursor-not-allowed'
                  : plan.popular
                  ? 'bg-[#F4B23A] text-[#2B3C43] hover:bg-[#e5a335]'
                  : 'bg-[rgba(246,247,251,0.1)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.15)]'
              }`}
            >
              {plan.cta}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Feature comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
      >
        <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">Feature Comparison</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(246,247,251,0.1)]">
                <th className="text-left py-3 px-4 text-[rgba(246,247,251,0.6)] font-medium">Feature</th>
                <th className="text-center py-3 px-4 text-[#F6F7FB] font-medium">Free</th>
                <th className="text-center py-3 px-4 text-[#F4B23A] font-medium">Pro</th>
                <th className="text-center py-3 px-4 text-[#7FA1B5] font-medium">Student</th>
                <th className="text-center py-3 px-4 text-[#F6F7FB] font-medium">Elite</th>
              </tr>
            </thead>
            <tbody>
              {[
                { feature: 'AI Chats', free: '10/day', pro: '50/day', student: '150/day', elite: 'Unlimited' },
                { feature: 'Flashcards', free: '2/week', pro: '5/day', student: '15/day', elite: 'Unlimited' },
                { feature: 'Quizzes', free: '-', pro: '3/day', student: '8/day', elite: 'Unlimited' },
                { feature: 'Mind Maps', free: '1/week', pro: '2/day', student: '5/day', elite: 'Unlimited' },
                { feature: 'AI Reports', free: 'Basic', pro: 'Weekly', student: 'Advanced', elite: 'Advanced' },
                { feature: 'PDF Export', free: '-', pro: '-', student: '✓', elite: '✓' },
                { feature: 'Support', free: 'Standard', pro: 'Standard', student: 'Standard', elite: 'Priority' },
              ].map((row, i) => (
                <tr key={i} className="border-b border-[rgba(246,247,251,0.05)]">
                  <td className="py-3 px-4 text-[#F6F7FB]">{row.feature}</td>
                  <td className="text-center py-3 px-4 text-[rgba(246,247,251,0.6)]">{row.free}</td>
                  <td className="text-center py-3 px-4 text-[rgba(246,247,251,0.8)]">{row.pro}</td>
                  <td className="text-center py-3 px-4 text-[rgba(246,247,251,0.8)]">{row.student}</td>
                  <td className="text-center py-3 px-4 text-[#F6F7FB]">{row.elite}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* FAQ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center"
      >
        <p className="text-[rgba(246,247,251,0.6)]">
          Have questions?{' '}
          <button className="text-[#F4B23A] hover:underline">Contact our support team</button>
        </p>
      </motion.div>
    </div>
  );
};

export default PricingPage;
