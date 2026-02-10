import React from 'react';
import { Link } from 'react-router-dom';

const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="py-6 px-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-horus-blue rounded-lg flex items-center justify-center text-white shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            </div>
            <span className="text-2xl font-bold text-horus-blue">EduRoute</span>
        </div>
        <div className="flex gap-4">
            <Link to="/login" className="text-slate-600 font-semibold hover:text-horus-blue px-4 py-2">Login</Link>
            <Link to="/register" className="bg-horus-gold text-white px-6 py-2 rounded-full font-bold hover:bg-yellow-600 transition shadow-lg shadow-yellow-900/20">Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4 py-20 bg-gradient-to-b from-white to-blue-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-horus-blue/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="max-w-4xl mx-auto text-center z-10">
            <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-horus-blue text-xs font-bold tracking-widest mb-6">THE FUTURE OF EDUCATION PLANNING</span>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 leading-tight">
                Find Your Path. <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-horus-blue to-horus-gold">Build Your Future.</span>
            </h1>
            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
                EduRoute uses advanced GIS technology to help Egyptian students find the best universities based on scores, location, and transportation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="px-8 py-4 bg-horus-blue text-white rounded-xl font-bold text-lg hover:bg-blue-900 transition shadow-xl transform hover:-translate-y-1">Start Your Journey</Link>
                <Link to="/login" className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-lg hover:bg-gray-50 transition">Student Login</Link>
            </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-horus-gold/50 transition duration-300">
                <div className="w-12 h-12 bg-blue-100 text-horus-blue rounded-xl flex items-center justify-center mb-4 text-2xl">🎓</div>
                <h3 className="text-xl font-bold mb-2">Smart Matching</h3>
                <p className="text-slate-500">We analyze your high school score to recommend the best colleges that accept your grades.</p>
            </div>
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-horus-gold/50 transition duration-300">
                <div className="w-12 h-12 bg-yellow-100 text-yellow-700 rounded-xl flex items-center justify-center mb-4 text-2xl">📍</div>
                <h3 className="text-xl font-bold mb-2">GIS Navigation</h3>
                <p className="text-slate-500">Calculate travel times, find bus hubs, and see the exact distance from your home to campus.</p>
            </div>
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-horus-gold/50 transition duration-300">
                <div className="w-12 h-12 bg-green-100 text-green-700 rounded-xl flex items-center justify-center mb-4 text-2xl">🏠</div>
                <h3 className="text-xl font-bold mb-2">Housing Locator</h3>
                <p className="text-slate-500">Find student housing nearby your chosen university to ensure a comfortable stay.</p>
            </div>
        </div>
      </section>
      
      <footer className="py-8 text-center text-slate-400 text-sm border-t border-gray-100">
        &copy; 2024 EduRoute Decision Support System. All rights reserved.
      </footer>
    </div>
  );
};

export default Landing;
