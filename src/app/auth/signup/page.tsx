'use client';
import Link from 'next/link';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('restaurant');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    if (data.user) {
      await supabase.from('business_profiles').insert({
        user_id: data.user.id,
        business_name: businessName,
        business_type: businessType,
        response_tone: 'professional',
      });
    }
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card w-full max-w-md">
        <Link href="/" className="text-xl font-bold block text-center mb-6">
          <span className="gradient-text">ReviewReply</span>
        </Link>
        <h1 className="text-2xl font-bold text-center mb-2">Start your free trial</h1>
        <p className="text-sm text-slate-400 text-center mb-6">14 days free · No credit card required</p>
        {error && <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-3 text-sm text-red-300 mb-4">{error}</div>}
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 block mb-1">Business Name</label>
            <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required placeholder="Joe's Pizza" className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-1">Business Type</label>
            <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500">
              <option value="restaurant">Restaurant</option>
              <option value="hotel">Hotel</option>
              <option value="salon">Salon / Spa</option>
              <option value="dentist">Dentist / Medical</option>
              <option value="default">Other</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Creating account...' : 'Start Free Trial →'}</button>
        </form>
        <p className="text-sm text-slate-400 text-center mt-4">
          Already have an account? <Link href="/auth/login" className="text-cyan-400 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
