import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { User, College } from '../types';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

interface Props {
  user: User;
  setUser: (u: User | null) => void;
}

const Colleges: React.FC<Props> = ({ user, setUser }) => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [filter, setFilter] = useState('');
  
  // Modal State
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [aiInfo, setAiInfo] = useState<{ description?: string, sources?: string[] } | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/colleges').then(setColleges).catch(console.error);
  }, []);

  // Fetch AI info when a college is selected
  useEffect(() => {
    if (selectedCollege) {
        setLoadingAi(true);
        setAiInfo(null);
        api.post('/api/ai/college-info', { 
            name: selectedCollege.name, 
            university: selectedCollege.university_name 
        })
        .then(setAiInfo)
        .catch(err => console.error("AI Fetch Failed", err))
        .finally(() => setLoadingAi(false));
    }
  }, [selectedCollege]);

  const saveToDashboard = async () => {
    if (!selectedCollege) return;
    setSaving(true);
    try {
        await api.post('/api/choices', {
            college_id: selectedCollege.id,
            college_name: selectedCollege.name,
            university_name: selectedCollege.university_name
        });
        alert("College saved to your Dashboard!");
        setSelectedCollege(null);
    } catch (e) {
        alert("Failed to save.");
    } finally {
        setSaving(false);
    }
  };

  const filtered = colleges.filter(c => 
    c.name.toLowerCase().includes(filter.toLowerCase()) || 
    (c.university_name && c.university_name.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 relative">
      <Navbar user={user} setUser={setUser} />
      
      <div className="bg-horus-blue py-12 px-4">
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-2">University Directory</h1>
            <p className="text-blue-200">Browse all available faculties and programs.</p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 -mt-8">
        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-lg mb-8 flex gap-4">
            <div className="flex-1 relative">
                <span className="absolute left-3 top-3 text-slate-400">🔍</span>
                <input 
                    type="text" 
                    placeholder="Search by college or university name..." 
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-horus-gold"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                />
            </div>
            <div className="hidden md:block text-sm text-slate-500 py-2">
                Showing {filtered.length} results
            </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {filtered.map(college => (
                <div key={college.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition duration-300 flex flex-col">
                    <div className="h-32 bg-gradient-to-br from-slate-200 to-slate-300 relative">
                        <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-20">🏛️</div>
                        <div className="absolute bottom-0 left-0 p-4 bg-gradient-to-t from-black/50 to-transparent w-full">
                            <h3 className="text-white font-bold text-lg leading-tight">{college.university_name}</h3>
                        </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                        <h4 className="text-xl font-bold text-slate-800 mb-2">{college.name}</h4>
                        
                        <div className="space-y-3 mb-6 flex-1">
                             <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Min Score</span>
                                <span className={`font-bold ${user.score && user.score >= college.min_score_required ? 'text-green-600' : 'text-red-500'}`}>{college.min_score_required}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Annual Fees</span>
                                <span className="font-bold text-slate-800">{college.fees.toLocaleString()} EGP</span>
                            </div>
                        </div>

                        <button 
                            onClick={() => setSelectedCollege(college)}
                            className="w-full py-2 border border-horus-blue text-horus-blue rounded-lg font-bold hover:bg-horus-blue hover:text-white transition"
                        >
                            View Details
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </main>

      {/* College Details Modal */}
      {selectedCollege && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedCollege(null)}></div>
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-200">
                
                {/* Modal Header */}
                <div className="bg-horus-blue p-6 text-white flex justify-between items-start">
                    <div>
                        <h2 className="text-2xl font-bold">{selectedCollege.name}</h2>
                        <p className="text-blue-200">{selectedCollege.university_name}</p>
                    </div>
                    <button onClick={() => setSelectedCollege(null)} className="p-2 hover:bg-white/10 rounded-full transition">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    
                    {/* AI Powered Description */}
                    <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2">
                             <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 flex items-center gap-1">
                                <svg className="w-3 h-3 text-purple-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 15h-2v-2h2zm0-4h-2V7h2z"/></svg>
                                AI Insights & Search Grounding
                             </span>
                        </div>
                        {loadingAi ? (
                            <div className="animate-pulse space-y-2">
                                <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                                <div className="h-3 bg-slate-200 rounded w-full"></div>
                                <div className="h-3 bg-slate-200 rounded w-2/3"></div>
                            </div>
                        ) : aiInfo ? (
                            <>
                                <p className="text-sm text-slate-600 leading-relaxed mb-3">
                                    {aiInfo.description}
                                </p>
                                {aiInfo.sources && aiInfo.sources.length > 0 && (
                                    <div className="text-xs text-slate-400">
                                        Source: <a href={aiInfo.sources[0]} target="_blank" rel="noreferrer" className="text-horus-blue underline hover:text-horus-gold">Google Search</a>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-xs text-red-400">Could not fetch AI insights.</p>
                        )}
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 rounded-lg bg-green-50 text-center">
                            <div className="text-xs text-green-600 font-bold uppercase">Min Score</div>
                            <div className="text-2xl font-bold text-green-800">{selectedCollege.min_score_required}%</div>
                        </div>
                        <div className="p-4 rounded-lg bg-blue-50 text-center">
                             <div className="text-xs text-blue-600 font-bold uppercase">Annual Fees</div>
                             <div className="text-2xl font-bold text-blue-800">{selectedCollege.fees.toLocaleString()} <span className="text-sm">EGP</span></div>
                        </div>
                        <div className="p-4 rounded-lg bg-orange-50 text-center">
                             <div className="text-xs text-orange-600 font-bold uppercase">Capacity</div>
                             <div className="text-2xl font-bold text-orange-800">{selectedCollege.capacity}</div>
                        </div>
                        <div className="p-4 rounded-lg bg-purple-50 text-center">
                             <div className="text-xs text-purple-600 font-bold uppercase">Duration</div>
                             <div className="text-2xl font-bold text-purple-800">{selectedCollege.education_period} <span className="text-sm">Years</span></div>
                        </div>
                    </div>

                </div>

                {/* Modal Footer */}
                <div className="p-6 border-t border-gray-100 flex gap-4 bg-gray-50">
                    <button 
                        onClick={() => setSelectedCollege(null)}
                        className="flex-1 py-3 text-slate-500 font-bold hover:bg-gray-200 rounded-xl transition"
                    >
                        Close
                    </button>
                    <button 
                        onClick={saveToDashboard}
                        disabled={saving}
                        className="flex-[2] py-3 bg-horus-gold text-white font-bold rounded-xl shadow-lg hover:bg-yellow-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {saving ? "Saving..." : "Save to Dashboard"}
                    </button>
                </div>

            </div>
        </div>
      )}
    </div>
  );
};

export default Colleges;
