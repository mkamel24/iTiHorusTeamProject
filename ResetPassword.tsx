import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const ResetPassword: React.FC = () => {
  const [formData, setFormData] = useState({ email: '', code: '', newPassword: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/auth/reset-password', formData);
      if (res.ok) {
        alert("Password reset successfully!");
        navigate('/login');
      }
    } catch (e: any) {
      alert(e.message || "Invalid code or email");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-horus-blue mb-6">Set New Password</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="email" 
            required 
            placeholder="Email Address" 
            className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-horus-gold"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
          <input 
            type="text" 
            required 
            placeholder="Reset Code (Check Console)" 
            className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-horus-gold tracking-widest uppercase"
            value={formData.code}
            onChange={e => setFormData({...formData, code: e.target.value})}
          />
          <input 
            type="password" 
            required 
            placeholder="New Password" 
            className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-horus-gold"
            value={formData.newPassword}
            onChange={e => setFormData({...formData, newPassword: e.target.value})}
          />
          <button type="submit" className="w-full bg-horus-gold text-white py-3 rounded-lg font-bold shadow-lg">Update Password</button>
        </form>
        
        <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-gray-500 hover:text-horus-blue">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;