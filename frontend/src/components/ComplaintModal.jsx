import { useState } from 'react';
import { X, AlertCircle, CheckCircle, Loader2, MessageSquareWarning } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL
  ? (import.meta.env.VITE_API_URL.endsWith('/api')
      ? import.meta.env.VITE_API_URL
      : import.meta.env.VITE_API_URL + '/api')
  : 'http://localhost:5000/api';

const CATEGORIES = [
  'Product Issue',
  'Wrong Item',
  'Delivery Problem',
  'Payment Issue',
  'Seller Problem',
  'Refund Request',
  'Other',
];

function ComplaintModal({ onClose, sessionId }) {
  const [category, setCategory] = useState('Product Issue');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { resolved, message, id }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, category, sessionId }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({
        resolved: false,
        message: 'Could not reach the server. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn">

        {/* Header */}
        <div className="bg-jiji-green text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5" />
            <h2 className="font-semibold text-base">File a Complaint</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Result view */}
          {result ? (
            <div className="text-center space-y-4">
              {result.resolved ? (
                <>
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                  <p className="font-semibold text-gray-800">Resolved by AI Support</p>
                  <p className="text-sm text-gray-600 bg-green-50 rounded-xl p-3 text-left">
                    {result.message}
                  </p>
                  <p className="text-xs text-gray-400">Reference #{result.id}</p>
                </>
              ) : (
                <>
                  <AlertCircle className="w-12 h-12 text-orange-500 mx-auto" />
                  <p className="font-semibold text-gray-800">Submitted to Support Team</p>
                  <p className="text-sm text-gray-600 bg-orange-50 rounded-xl p-3 text-left">
                    {result.message}
                  </p>
                  {result.id && (
                    <p className="text-xs text-gray-400">Reference #{result.id}</p>
                  )}
                </>
              )}
              <button
                onClick={onClose}
                className="w-full py-2.5 bg-jiji-green hover:bg-jiji-green-dark text-white rounded-xl font-medium transition text-sm"
              >
                Close
              </button>
            </div>
          ) : (
            /* Form view */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-jiji-green bg-gray-50"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Describe your complaint
                </label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell us what happened..."
                  rows={4}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-jiji-green bg-gray-50 resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="flex-1 py-2.5 bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ComplaintModal;
