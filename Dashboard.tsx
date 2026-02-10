import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { User, College } from '../types';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

interface Props {
  user: User;
  setUser: (u: User | null) => void;
}

const Dashboard: React.FC<Props> = ({ user, setUser }) => {
  const [choices, setChoices] = useState<any[]>([]);
  const [recommended, setRecommended] = useState<College[]>([]);

  useEffect(() => {
    api.get('/api/choices').then(setChoices).catch(console.error);
    
    api.get('/api/colleges').then((all: College[]) => {
        // Recommendations: Score >= Required Score AND Score <= Required + 10 (Realistic match)
        const recs = all.filter(c => 
            user.score && 
            user.score >= c.min_score_required &&
            user.score <= c.min_score_required + 15
        ).slice(0, 3);
        setRecommended(recs.length ? recs : all.slice(0,3)); // Fallback if no exact match
    }).catch(console.error);
  }, [user.score]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={user} setUser={setUser} />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        
        {/* Welcome Section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
                <p className="text-slate-500">Welcome back, {user.full_name}</p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-sm">
                <span className="text-slate-400 mr-2">Governorate:</span>
                <span className="font-bold text-slate-700">{user.governorate || "Not Set"}</span>
            </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">My Score</div>
                <div className="text-3xl font-extrabold text-horus-blue">{Number(user.score).toFixed(1)}%</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Saved Colleges</div>
                <div className="text-3xl font-extrabold text-horus-gold">{choices.length}</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 md:col-span-2 flex items-center justify-between relative overflow-hidden group">
                <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-blue-50 to-transparent"></div>
                <div className="relative z-10">
                    <h3 className="font-bold text-slate-800 text-lg">Calculate Route</h3>
                    <p className="text-slate-500 text-sm">Find the fastest path to campus.</p>
                </div>
                <Link to="/map" className="relative z-10 px-6 py-3 bg-horus-blue text-white rounded-xl font-bold hover:bg-blue-900 transition shadow-lg">Open Map</Link>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Col: Saved Choices */}
            <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-800">Your Selection List</h2>
                    <Link to="/map" className="text-sm text-horus-gold font-bold hover:underline">Add New</Link>
                </div>
                
                {choices.length === 0 ? (
                    <div className="bg-white p-12 rounded-xl border border-dashed border-slate-300 text-center">
                        <div className="text-4xl mb-4 opacity-50">📂</div>
                        <h3 className="text-slate-800 font-bold">No Colleges Saved Yet</h3>
                        <p className="text-slate-500 text-sm mb-6">Browse the directory or map to add colleges.</p>
                        <div className="flex gap-4 justify-center">
                            <Link to="/colleges" className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-bold hover:bg-slate-200">Browse Directory</Link>
                            <Link to="/map" className="px-4 py-2 bg-horus-blue text-white rounded-lg font-bold">Go to Map</Link>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                        {choices.map((c, i) => (
                            <div key={i} className="p-5 border-b border-gray-100 last:border-0 hover:bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-50 text-horus-blue flex items-center justify-center font-bold text-lg">{i+1}</div>
                                    <div>
                                        <div className="font-bold text-slate-800 text-lg">{c.college_name || "Unknown College"}</div>
                                        <div className="text-sm text-slate-500">{c.university_name}</div>
                                        {c.hub_name && (
                                            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                                                via {c.hub_name}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right pl-16 sm:pl-0">
                                    {c.route_distance_m > 0 ? (
                                        <>
                                            <div className="font-bold text-slate-800 text-lg">{(c.route_distance_m/1000).toFixed(1)} <span className="text-sm font-normal text-slate-500">km</span></div>
                                            <div className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded inline-block">{(c.route_time_s/60).toFixed(0)} min travel</div>
                                        </>
                                    ) : (
                                        <Link to="/map" className="inline-block text-xs bg-slate-800 text-white px-3 py-2 rounded-lg font-bold hover:bg-black transition">
                                            Calculate Route
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Right Col: Recommendations */}
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800">Top Matches</h2>
                <div className="space-y-4">
                    {recommended.map(college => (
                        <div key={college.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition cursor-pointer group relative overflow-hidden">
                            <div className="absolute top-0 right-0 bg-horus-gold text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">98% Match</div>
                            <h3 className="font-bold text-slate-800 group-hover:text-horus-blue transition mb-1">{college.name}</h3>
                            <p className="text-xs text-slate-500 mb-4">{college.university_name}</p>
                            
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="bg-slate-50 p-2 rounded text-center">
                                    <div className="text-slate-400">Score</div>
                                    <div className="font-bold text-slate-800">{college.min_score_required}%</div>
                                </div>
                                <div className="bg-slate-50 p-2 rounded text-center">
                                    <div className="text-slate-400">Fees</div>
                                    <div className="font-bold text-slate-800">{college.fees.toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                    <Link to="/colleges" className="block text-center p-3 border border-dashed border-horus-blue text-horus-blue rounded-xl font-bold text-sm hover:bg-blue-50 transition">
                        View All Colleges
                    </Link>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
