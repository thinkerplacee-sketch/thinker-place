import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "Do you offer remote work options?",
    answer: "Yes. Many of our roles are remote-first or hybrid. The specific location requirements are detailed on each job description."
  },
  {
    question: "How long does the hiring process typically take?",
    answer: "On average, our process takes between 2 to 4 weeks from application to offer, depending on the role's seniority and scheduling availability."
  },
  {
    question: "Do I need a university degree to apply?",
    answer: "Not necessarily. While some highly specialized roles may require specific academic backgrounds, we value demonstrable skills, experience, and critical thinking above all."
  },
  {
    question: "Can I apply for multiple roles at once?",
    answer: "We recommend applying to the 1-2 roles that best match your experience and career goals rather than submitting generic applications across all openings."
  },
  {
    question: "What is your interview format like?",
    answer: "Our interviews vary by role but generally consist of an initial recruiter screen, a hiring manager interview, a technical/skills assessment (if applicable), and a final panel interview."
  }
];

export function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">Frequently Asked Questions</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Find answers to common questions about working at ThinkerPlace.
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className={cn(
                "bg-white border rounded-2xl overflow-hidden transition-all duration-200",
                openIndex === index ? "border-indigo-200 shadow-md shadow-indigo-100" : "border-slate-200 shadow-sm"
              )}
            >
              <button
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-bold text-slate-900 text-lg">{faq.question}</span>
                <ChevronDown 
                  className={cn(
                    "w-5 h-5 text-slate-400 transition-transform duration-300 shrink-0",
                    openIndex === index && "rotate-180 text-indigo-600"
                  )} 
                />
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 pt-2 text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
