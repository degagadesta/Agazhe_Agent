import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Trash2, RefreshCw, AlertCircle, Lock, LogOut } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL
  ? (import.meta.env.VITE_API_URL.endsWith('/api')
    ? import.meta.env.VITE_API_URL
    : import.meta.env.VITE_API_URL + '/api')
  : 'http://localhost:5000/api';

const ADMIN_TOKEN = 'agazhe-admin-2024';
const STORAGE_KEY = 'agazhe_admin_auth';

function AdminPanel({ onBack }) {
  const [authed, setAuthed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [replyText, setReplyText] = useState({});
  const [filter, setFilter] = useState('all'); // all | pending | resolved

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/complaints`, {
        headers: { 'x-admin-token': ADMIN_TOKEN },
      });
      const data = await res.json();
      setComplaints(data.complaints || []);
    } catch {
      // silently fail — will show empty list
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) fetchComplaints();
  }, [authed, fetchComplaints]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_TOKEN) {
      localStorage.setItem(STORAGE_KEY, 'true');
      setAuthed(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect password');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthed(false);
  };

  const handleResolve = async (id) => {
    const reply = replyText[id] || '';
    try {
      await fetch(`${API_BASE}/complaints/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': ADMIN_TOKEN,
        },
        body: JSON.stringify({ adminReply: reply, status: 'resolved' }),
      });
      fetchComplaints();
    } catch { }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this complaint?')) return;
    try {
      await fetch(`${API_BASE}/complaints/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-token': ADMIN_TOKEN },
      });
      setComplaints(prev => prev.filter(c => c.id !== id));
    } catch { }
  };

  const filtered = complaints.filter(c =>
    filter === 'all' ? true : c.status === filter
  );
  const pendingCount = complaints.filter(c => c.status === 'pending').length;

  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Lock className="w-6 h-6 text-jiji-green" />
            <h1 className="text-xl font-bold text-gray-800">Admin Login</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Admin password"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-jiji-green"
            />
            {loginError && (
              <p className="text-xs text-red-500">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 bg-jiji-green hover:bg-jiji-green-dark text-white rounded-xl font-medium transition text-sm"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-jiji-green text-white px-6 py-4 flex items-center justify-between shadow">
        <h1 className="text-lg font-bold">Agazhe Admin — Complaints</h1>
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="px-3 py-1.5 hover:bg-white/20 rounded-lg transition text-sm"
            >
              ← Back
            </button>
          )}
          <button
            onClick={fetchComplaints}
            className="p-2 hover:bg-white/20 rounded-lg transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-white/20 rounded-lg transition text-sm"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total', value: complaints.length, color: 'bg-blue-50 text-blue-700' },
            { label: 'Pending', value: pendingCount, color: 'bg-orange-50 text-orange-700' },
            { label: 'Resolved', value: complaints.length - pendingCount, color: 'bg-green-50 text-green-700' },
          ].map(s => (
            <div key={s.label} className={`rounded-xl p-4 text-center ${s.color}`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4">
          {['all', 'pending', 'resolved'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize transition ${filter === f
                ? 'bg-jiji-green text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-jiji-green'
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">No complaints found.</div>
        ) : (
          <div className="space-y-4">
            {filtered.map(c => (
              <div
                key={c.id}
                className={`bg-white rounded-2xl shadow-sm border ${c.status === 'pending' ? 'border-orange-200' : 'border-green-100'
                  } p-5`}
              >
                {/* Meta */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                      #{c.id}
                    </span>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                      {c.category}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'pending'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-green-100 text-green-700'
                      }`}>
                      {c.status}
                    </span>
                    {c.resolvedByAI && (
                      <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">
                        AI resolved
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(c.timestamp).toLocaleString()}
                  </span>
                </div>

                {/* User message */}
                <p className="text-sm text-gray-800 mb-2">
                  <span className="font-medium text-gray-500 mr-1">User:</span>
                  {c.message}
                </p>

                {/* AI response if any */}
                {c.aiResponse && (
                  <p className="text-sm text-gray-700 bg-purple-50 rounded-xl px-3 py-2 mb-2">
                    <span className="font-medium text-purple-700 mr-1">AI:</span>
                    {c.aiResponse}
                  </p>
                )}

                {/* Admin reply if any */}
                {c.adminReply && (
                  <p className="text-sm text-gray-700 bg-green-50 rounded-xl px-3 py-2 mb-2">
                    <span className="font-medium text-green-700 mr-1">Admin:</span>
                    {c.adminReply}
                  </p>
                )}

                {/* Actions — only for pending */}
                {c.status === 'pending' && (
                  <div className="flex gap-2 mt-3">
                    <input
                      type="text"
                      placeholder="Type a reply (optional)..."
                      value={replyText[c.id] || ''}
                      onChange={e => setReplyText(prev => ({ ...prev, [c.id]: e.target.value }))}
                      className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-jiji-green"
                    />
                    <button
                      onClick={() => handleResolve(c.id)}
                      title="Mark resolved"
                      className="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition flex items-center gap-1 text-xs font-medium"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Resolve
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      title="Delete"
                      className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {c.status === 'resolved' && (
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="mt-2 text-xs text-red-400 hover:text-red-600 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
