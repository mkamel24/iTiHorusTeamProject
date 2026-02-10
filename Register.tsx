import React, { useState } from 'react';
import { api } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '', password: '', full_name: '', role: 'student', phone: '', governorate: '', high_school_score: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/auth/register', formData);
      if (res.ok) {
        alert("Account created successfully!");
        navigate('/login');
      }
    } catch (err: any) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-10">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-horus-blue">Create Account</h2>
          <Link to="/login" className="text-sm text-slate-500 hover:text-horus-gold">Back to Login</Link>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
              <input name="full_name" required className="input-field" onChange={handleChange} />
            </div>
             <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input name="email" type="email" required className="input-field" onChange={handleChange} />
            </div>
             <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input name="password" type="password" required className="input-field" onChange={handleChange} />
            </div>
             <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone</label>
              <input name="phone" className="input-field" onChange={handleChange} />
            </div>
             <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Governorate</label>
              <input name="governorate" className="input-field" onChange={handleChange} />
            </div>
             <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">High School Score (%)</label>
              <input name="high_school_score" type="number" step="0.1" className="input-field" onChange={handleChange} />
            </div>
             <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Account Type</label>
              <select name="role" className="input-field" onChange={handleChange}>
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <button type="submit" className="w-full bg-horus-gold text-white font-bold py-4 rounded-xl hover:bg-yellow-600 transition-colors shadow-lg shadow-yellow-900/10">
            Register Now
          </button>
        </form>
      </div>
      <style>{`
        .input-field {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          border: 1px solid #e2e8f0;
          outline: none;
          transition: all 0.2s;
        }
        .input-field:focus {
          border-color: #c5a059;
          box-shadow: 0 0 0 3px rgba(197, 160, 89, 0.1);
        }
      `}</style>
    </div>
  );
};

export default Register;
