'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('restaurant');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [responseTone, setResponseTone] = useState('professional');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth/login'); return; }
      const { data } = await supabase.from('business_profiles').select('*').eq('user_id', user.id).single();
      if (data) {
        setProfileId(data.id);
        setBusinessName(data.business_name || '');
        setBusinessType(data.business_type || 'restaurant');
        setContactEmail(data.contact_email || '');
        setContactPhone(data.contact_phone || '');
        setResponseTone(data.response_tone || 'professional');
        setWebhookUrl(data.webhook_url || '');
      }
    }
    load();
  }, [router, supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const payload = {
      user_id: user.id,
      business_name: businessName,
      business_type: businessType,
      contact_email: contactEmail || null,
      contact_phone: contactPhone || null,
      response_tone: responseTone,
      webhook_url: webhookUrl || null,
    };

    if (profileId) {
      await supabase.from('business_profiles').update(payload).eq('id', profileId);
    } else {
      await supabase.from('business_profiles').insert(payload);
    }

    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold"><span className="gradient-text">ReviewReply</span></Link>
          <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition">Dashboard</Link>
          <Link href="/dashboard/settings" className="text-sm text-white font-medium">Settings</Link>
        </div>
        <button onClick={handleLogout} className="text-sm text-slate-400 hover:text-white transition">Log Out</button>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-8">Settings</h1>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Business Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 block mb-1">Business Name</label>
                <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 block mb-1">Contact Email</label>
                  <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="hello@yourbusiness.com" className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 block mb-1">Contact Phone</label>
                  <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="(555) 123-4567" className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Response Preferences</h3>
            <div>
              <label className="text-sm text-slate-400 block mb-1">Default Response Tone</label>
              <select value={responseTone} onChange={(e) => setResponseTone(e.target.value)} className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500">
                <option value="professional">Professional & Empathetic</option>
                <option value="concise">Concise & Direct</option>
                <option value="personal">Personal & Heartfelt</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">You can always override this per response. We generate all 3 tones regardless.</p>
            </div>
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Webhook Integration</h3>
            <p className="text-xs text-slate-500 mb-4">Get notified in Slack, Zapier, or any custom system when you generate a response. We&apos;ll POST the review data + response to your URL.</p>
            <div>
              <label className="text-sm text-slate-400 block mb-1">Webhook URL</label>
              <input type="url" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://hooks.slack.com/..." className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
            </div>
            <div className="mt-3 bg-slate-800/50 rounded-lg p-3">
              <p className="text-xs text-slate-400 font-mono">POST payload includes: event, platform, stars, sentiment, urgency, complaints[], response_tone, action_items_count, timestamp</p>
            </div>
          </div>

          <button type="submit" disabled={saving} className={`btn-primary w-full ${saved ? '!bg-green-600' : ''}`}>
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
