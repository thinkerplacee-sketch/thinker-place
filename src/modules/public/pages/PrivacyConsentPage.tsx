import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, FileText, CheckCircle } from 'lucide-react';

export function PrivacyConsentPage() {
  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">Privacy & Consent</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            How ThinkerPlace ARMS collects, uses, and protects your personal data during the hiring process.
          </p>
        </motion.div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 md:p-12 space-y-12">
          
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-slate-900">1. Data Collection</h2>
            </div>
            <div className="prose prose-slate max-w-none text-slate-600">
              <p>We collect information you provide directly to us during the application process, including but not limited to:</p>
              <ul className="list-disc pl-5 space-y-2 mt-4">
                <li>Contact information (name, email, phone number)</li>
                <li>Professional experience and employment history</li>
                <li>Educational background and qualifications</li>
                <li>Resume, cover letter, and portfolio documents</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-slate-900">2. Usage of Information</h2>
            </div>
            <div className="prose prose-slate max-w-none text-slate-600">
              <p>The information we collect is used solely for the purpose of evaluating your candidacy for employment at ThinkerPlace. This includes:</p>
              <ul className="list-disc pl-5 space-y-2 mt-4">
                <li>Assessing your skills and qualifications for open positions</li>
                <li>Communicating with you about the hiring process</li>
                <li>Verifying references and background information (with explicit consent)</li>
                <li>Improving our recruitment and hiring processes</li>
              </ul>
            </div>
          </section>
          
          <section>
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-slate-900">3. Your Consent</h2>
            </div>
            <div className="bg-indigo-50/50 rounded-xl p-6 border border-indigo-100">
              <p className="text-slate-700 italic">
                By submitting an application using ThinkerPlace ARMS, you explicitly consent to the collection, processing, and temporary storage of your personal data for recruitment purposes as outlined in this policy. You retain the right to withdraw this consent or request data deletion at any time.
              </p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
