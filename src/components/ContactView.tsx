import React, { useState } from 'react';
import { Mail, Send, CheckCircle, MessageSquare } from 'lucide-react';

export const ContactView: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold">
          <Mail className="w-3.5 h-3.5" />
          <span>Get in Touch</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#FAF6EE]">Contact & Feedback</h1>
        <p className="text-xs text-[#8AA89B]">
          Have questions, suggestions, or feedback regarding Hadith references? Send us a message.
        </p>
      </div>

      {submitted ? (
        <div className="p-8 rounded-2xl bg-[#061712] border border-[#D4AF37]/40 text-center space-y-3">
          <CheckCircle className="w-12 h-12 text-[#D4AF37] mx-auto animate-bounce" />
          <h2 className="font-serif text-xl font-bold text-[#FAF6EE]">Message Received!</h2>
          <p className="text-xs text-[#8AA89B]">
            JazakAllah Khair for reaching out. Our team will review your message promptly.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="px-4 py-2 rounded-xl bg-[#0E352B] text-xs font-semibold text-[#FAF6EE] hover:bg-[#124236]"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-[#061712] border border-[#C5A059]/30 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@domain.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Your message or feedback..."
              className="w-full p-3.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#E5C365] text-[#061712] font-bold text-xs tracking-wide shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send Message</span>
          </button>
        </form>
      )}
    </div>
  );
};
