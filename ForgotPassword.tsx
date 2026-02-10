import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/auth/forgot-password', { email });
      if (res.ok) {
        setSent(true);
      }
    } catch (e) {
      alert("Error processing request");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-horus-blue mb-2">Reset Password</h2>
        
        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-gray-500 mb-4">Enter your email to receive a reset code.</p>
            <input 
              type="email" 
              required 
              placeholder="Enter email" 
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-horus-gold"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <button type="submit" className="w-full bg-horus-blue text-white py-3 rounded-lg font-bold">Send Code</button>
          </form>
        ) : (
          <div className="text-center">
             <div className="text-green-500 text-5xl mb-4">✉️</div>
             <p className="text-gray-600 mb-6">If an account exists, we sent a code to <b>{email}</b>.</p>
             <button onClick={() => navigate('/reset-password')} className="w-full bg-horus-gold text-white py-3 rounded-lg font-bold">Enter Code</button>
          </div>
        )}
        
        <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-gray-500 hover:text-horus-blue">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;