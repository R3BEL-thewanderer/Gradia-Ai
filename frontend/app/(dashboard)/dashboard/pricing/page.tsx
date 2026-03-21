"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  CreditCard,
  Check,
  Sparkles,
  Zap,
  Crown,
  BookOpen,
  Brain,
  Target,
  Network,
  Clock,
  Users,
} from "lucide-react"

const plans = [
  {
    id: "free",
    name: "Free",
    description: "Essential for casual learners",
    price: {
      IN: { monthly: 0, yearly: 0 },
      US: { monthly: 0, yearly: 0 }
    },
    icon: BookOpen,
    color: "bg-muted text-muted-foreground",
    features: [
      "10 AI Chats / day",
      "2 Flashcards / week",
      "1 Mind Map / week",
      "Basic Weekly Reports",
    ],
    limitations: [
      "No Quizzes",
      "No PDF Exports",
      "Standard Support",
    ],
    cta: "Current Plan",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For dedicated students",
    price: {
      IN: { monthly: 249, yearly: 2490 },
      US: { monthly: 9.99, yearly: 99.99 }
    },
    icon: Zap,
    color: "bg-primary text-primary-foreground",
    features: [
      "50 AI Chats / day",
      "5 Flashcards / day",
      "3 Quizzes / day",
      "2 Mind Maps / day",
      "AI Weekly Reports",
    ],
    limitations: [
      "No Priority Support",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "student",
    name: "Student",
    description: "Power user toolkit",
    price: {
      IN: { monthly: 399, yearly: 3990 },
      US: { monthly: 14.99, yearly: 149.99 }
    },
    icon: Target,
    color: "bg-chart-4 text-chart-4-foreground",
    features: [
      "150 AI Chats / day",
      "15 Flashcards / day",
      "8 Quizzes / day",
      "5 Mind Maps / day",
      "Advanced Analytics",
    ],
    limitations: [],
    cta: "Upgrade to Student",
    popular: false,
  },
  {
    id: "elite",
    name: "Elite",
    description: "Ultimate learning experience",
    price: {
      IN: { monthly: 499, yearly: 4990 },
      US: { monthly: 19.99, yearly: 199.99 }
    },
    icon: Crown,
    color: "bg-chart-5 text-chart-5-foreground",
    features: [
      "Everything in Student",
      "Priority Support",
      "Early Access Features",
      "Dedicated Resources",
    ],
    limitations: [],
    cta: "Go Elite",
    popular: false,
  },
]

const features = [
  {
    icon: Brain,
    title: "AI Study Chat",
    description: "Get instant help with any topic",
    plans: ["free", "pro", "student", "elite"],
  },
  {
    icon: Sparkles,
    title: "Smart Flashcards",
    description: "AI-generated from any content",
    plans: ["free", "pro", "student", "elite"],
  },
  {
    icon: Target,
    title: "Adaptive Quizzes",
    description: "Questions that adapt to your level",
    plans: ["pro", "student", "elite"],
  },
  {
    icon: Network,
    title: "Mind Maps",
    description: "Visualize complex topics",
    plans: ["free", "pro", "student", "elite"],
  },
  {
    icon: Clock,
    title: "Study Analytics",
    description: "Track your progress over time",
    plans: ["pro", "student", "elite"],
  },
  {
    icon: Users,
    title: "Priority Support",
    description: "Skip the queue",
    plans: ["elite"],
  },
]

export default function PricingPage() {
  const [region, setRegion] = useState<'IN' | 'INTL'>('IN')

  // Note: Auto-detection removed in favor of manual selection as requested
  // useEffect(() => {
  //   const detectCountry = async () => { ... }
  // }, [])

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
        </div>
        <div className="flex justify-center mb-8">
          <div className="relative inline-flex items-center p-1 bg-muted/50 rounded-full border border-border/50">
            {(['IN', 'INTL'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={`relative px-6 py-2 rounded-full text-sm font-medium transition-colors duration-200 focus:outline-none ${region === r ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {region === r && (
                  <motion.div
                    layoutId="activeRegion"
                    className="absolute inset-0 bg-background rounded-full shadow-sm border border-border/50"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {r === 'IN' ? 'India (INR) 🇮🇳' : 'International (USD) 🌍'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <h1 className="text-3xl font-semibold mb-2">Choose Your Plan</h1>
        <p className="text-muted-foreground max-w-md mx-auto mb-4">
          Unlock your full learning potential with our flexible pricing plans.
        </p>

        {region === 'INTL' && (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-500/10 text-yellow-600 rounded-full text-xs font-semibold border border-yellow-500/20 mb-4 animate-pulse">
            <Sparkles className="h-3 w-3" />
            Limited Time International Offer
          </div>
        )}
      </motion.div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {plans.map((plan, index) => {
          const Icon = plan.icon
          // Determine price based on selected region
          const isIndia = region === 'IN'
          const priceObj = isIndia ? plan.price.IN : plan.price.US
          const price = priceObj.monthly
          const symbol = isIndia ? "₹" : "$"
          const period = "/month"

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`relative border-border/50 bg-card/50 backdrop-blur-sm h-full flex flex-col cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40 ${plan.popular ? "border-primary shadow-lg scale-[1.02]" : ""
                  }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-4">
                  <div className={`h-12 w-12 rounded-xl ${plan.color} flex items-center justify-center mx-auto mb-4`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="text-center mb-6">
                    <span className="text-4xl font-bold">
                      {symbol}{price}
                    </span>
                    {price > 0 && (
                      <span className="text-muted-foreground">{period}</span>
                    )}
                  </div>

                  <div className="space-y-3 flex-1">
                    {/* Dynamic feature list based on plan and region */}
                    {plan.features.map((feature) => {
                      let displayFeature = feature

                      // Special handling for Elite plan limits in International region
                      if (region === 'INTL' && plan.id === 'elite') {
                        if (feature.includes('150 AI Chats')) displayFeature = "250 AI Chats / day"
                        if (feature.includes('15 Flashcards')) displayFeature = "25 Flashcards / day"
                        if (feature.includes('5 Mind Maps')) displayFeature = "10 Mind Maps / day"
                      }

                      return (
                        <div key={feature} className="flex items-center gap-3">
                          <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                            <Check className="h-3 w-3 text-accent" />
                          </div>
                          <span className="text-sm">{displayFeature}</span>
                        </div>
                      )
                    })}
                    {plan.limitations.map((limitation) => (
                      <div key={limitation} className="flex items-center gap-3 text-muted-foreground">
                        <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center shrink-0">
                          <span className="text-xs">-</span>
                        </div>
                        <span className="text-sm">{limitation}</span>
                      </div>
                    ))}
                  </div>

                  <Button
                    className={`w-full mt-6 ${plan.id === "free"
                      ? ""
                      : plan.popular
                        ? ""
                        : "bg-chart-3 hover:bg-chart-3/90"
                      }`}
                    variant={plan.id === "free" ? "outline" : "default"}
                    disabled={plan.id === "free"}
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Feature Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-2xl font-semibold text-center mb-8">All Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => (
            <Card key={feature.title} className="border-border/50 bg-card/30">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {feature.description}
                    </p>
                    <div className="flex gap-2">
                      {feature.plans.map((plan) => (
                        <Badge key={plan} variant="secondary" className="text-xs">
                          {plan.charAt(0).toUpperCase() + plan.slice(1)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* FAQ or CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-16 text-center"
      >
        <Card className="border-border/50 bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur-sm">
          <CardContent className="py-12">
            <h2 className="text-2xl font-semibold mb-2">Need a custom plan?</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Contact us for enterprise pricing, educational discounts, or custom features
            </p>
            <Button variant="outline" size="lg">
              Contact Sales
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
