import React from 'react';
import Navbar from '../components/Navbar';
import { User } from '../types';

interface Props {
  user: User;
  setUser: (u: User | null) => void;
}

const AdminDashboard: React.FC<Props> = ({ user, setUser }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={user} setUser={setUser} />
      <div className="max-w-7xl mx-auto w-full p-8">
        
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">System Online</span>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-slate-500 text-sm mb-1">Total Users</div>
                <div className="text-2xl font-bold text-slate-800">1,240</div>
                <div className="text-green-500 text-xs font-bold">+12% this week</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-slate-500 text-sm mb-1">Active Routes</div>
                <div className="text-2xl font-bold text-slate-800">856</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-slate-500 text-sm mb-1">Universities</div>
                <div className="text-2xl font-bold text-slate-800">24</div>
            </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-slate-500 text-sm mb-1">Server Status</div>
                <div className="text-2xl font-bold text-green-600">Healthy</div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content: User Table */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="font-bold text-slate-800">Recent Registrations</h2>
                    <button className="text-horus-blue text-sm font-bold">View All</button>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs text-slate-500 uppercase">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        <tr>
                            <td className="p-4 font-bold text-slate-700">Ahmed Mohamed</td>
                            <td className="p-4 text-slate-500">ahmed.m@email.com</td>
                            <td className="p-4">Student</td>
                            <td className="p-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Active</span></td>
                        </tr>
                        <tr>
                            <td className="p-4 font-bold text-slate-700">Sara Ali</td>
                            <td className="p-4 text-slate-500">sara.ali@email.com</td>
                            <td className="p-4">Student</td>
                            <td className="p-4"><span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">Pending</span></td>
                        </tr>
                         <tr>
                            <td className="p-4 font-bold text-slate-700">Mahmoud Hassan</td>
                            <td className="p-4 text-slate-500">m.hassan@edu.eg</td>
                            <td className="p-4 font-bold text-horus-blue">Admin</td>
                            <td className="p-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Active</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Sidebar: System Actions */}
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h2 className="font-bold text-slate-800 mb-4">GIS Data Management</h2>
                    <div className="space-y-3">
                        <button className="w-full py-2 bg-blue-50 text-horus-blue rounded-lg font-bold text-sm hover:bg-blue-100 text-left px-4 flex justify-between items-center">
                            Upload Universities Shapefile <span>⬆️</span>
                        </button>
                         <button className="w-full py-2 bg-blue-50 text-horus-blue rounded-lg font-bold text-sm hover:bg-blue-100 text-left px-4 flex justify-between items-center">
                            Upload Hubs Data <span>⬆️</span>
                        </button>
                        <button className="w-full py-2 bg-blue-50 text-horus-blue rounded-lg font-bold text-sm hover:bg-blue-100 text-left px-4 flex justify-between items-center">
                            Update Housing Records <span>🔄</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h2 className="font-bold text-slate-800 mb-4">Traffic Analysis (Mock)</h2>
                    <div className="h-32 bg-gray-50 rounded flex items-end justify-between px-2 pb-2">
                         {/* Simple CSS Bar Chart */}
                         <div className="w-6 bg-horus-blue/50 h-[40%] rounded-t"></div>
                         <div className="w-6 bg-horus-blue/60 h-[70%] rounded-t"></div>
                         <div className="w-6 bg-horus-blue/80 h-[50%] rounded-t"></div>
                         <div className="w-6 bg-horus-blue h-[90%] rounded-t"></div>
                         <div className="w-6 bg-horus-blue/70 h-[60%] rounded-t"></div>
                    </div>
                    <p className="text-xs text-center text-slate-400 mt-2">Server Request Volume (Last 24h)</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
