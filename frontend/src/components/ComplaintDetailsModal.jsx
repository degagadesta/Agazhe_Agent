import React, { useState } from 'react';
import { X, MessageSquare, ClipboardList, AlertCircle } from 'lucide-react';

const ComplaintDetailsModal = ({ complaint, onClose, onUpdateStatus, onResponse }) => {
  const [responseText, setResponseText] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitResponse = async () => {
    if (!responseText.trim()) return;
    setIsSubmitting(true);
    try {
      await onResponse(complaint.complaintReference, responseText.trim(), internalNote.trim());
      setResponseText('');
      setInternalNote('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statuses = ['open', 'in_review', 'waiting_for_customer', 'resolved', 'closed'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Complaint Details</h2>
            <p className="text-sm text-gray-600 mt-1">{complaint.complaintReference}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Meta info */}
          <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div><p className="text-gray-500">Customer</p><p className="font-medium text-gray-900">{complaint.customerName || '—'}</p></div>
            <div><p className="text-gray-500">Phone</p><p className="font-medium text-gray-900">{complaint.customerPhone}</p></div>
            <div><p className="text-gray-500">Category</p><p className="font-medium text-gray-900 capitalize">{(complaint.category || '').replace(/_/g, ' ').toLowerCase()}</p></div>
            <div><p className="text-gray-500">Status</p><p className="font-medium text-gray-900 capitalize">{complaint.status.replace(/_/g, ' ')}</p></div>
            <div><p className="text-gray-500">Related Order</p><p className="font-medium text-gray-900">{complaint.orderReference || 'None'}</p></div>
            <div><p className="text-gray-500">Submitted</p><p className="font-medium text-gray-900">{new Date(complaint.createdAt).toLocaleString()}</p></div>
          </div>

          {/* Original complaint */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500" /> Original Complaint
            </h3>
            <p className="text-gray-800 whitespace-pre-wrap">{complaint.complaintText}</p>
          </div>

          {/* AI escalation reason */}
          {complaint.escalationReason && (
            <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <ClipboardList className="w-4 h-4" /> Why AI Escalated
              </h3>
              <p className="text-blue-900">{complaint.escalationReason}</p>
            </div>
          )}

          {/* Order snapshot */}
          {complaint.orderSnapshot && (
            <div className="border border-gray-200 rounded-lg p-4 text-sm">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Related Order Snapshot</h3>
              <p>Status: {complaint.orderSnapshot.orderStatus} · Payment: {complaint.orderSnapshot.paymentStatus} · Total: {complaint.orderSnapshot.total?.toLocaleString()} ETB</p>
            </div>
          )}

          {/* Admin responses */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-jiji-green" /> Admin Responses
            </h3>
            {complaint.adminResponses?.length > 0 ? (
              <div className="space-y-3">
                {complaint.adminResponses.map((r, i) => (
                  <div key={i} className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-gray-800">{r.text}</p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(r.timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No responses yet.</p>
            )}
          </div>

          {/* Write response */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Send Response to Customer</h3>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Write your response — the customer's AI assistant will read this to them..."
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jiji-green focus:border-transparent"
            />
            <textarea
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="Internal note (optional, not shown to customer)"
              rows="2"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jiji-green focus:border-transparent text-sm"
            />
            <button
              onClick={handleSubmitResponse}
              disabled={isSubmitting || !responseText.trim()}
              className="bg-jiji-green text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
            >
              {isSubmitting ? 'Sending...' : 'Send Response'}
            </button>
          </div>

          {/* Status update */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Update Status</h3>
            <div className="flex flex-wrap gap-2">
              {statuses.map(s => (
                <button
                  key={s}
                  onClick={() => onUpdateStatus(complaint.complaintReference, s)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize transition ${
                    complaint.status === s
                      ? 'bg-jiji-green text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {s.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Status history */}
          {complaint.statusHistory?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Status History</h3>
              <div className="space-y-1 text-sm">
                {complaint.statusHistory.map((h, i) => (
                  <p key={i} className="text-gray-600">
                    <span className="font-medium capitalize">{h.status.replace(/_/g, ' ')}</span>
                    {' — '}{new Date(h.timestamp).toLocaleString()}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Internal notes */}
          {complaint.internalNotes && (
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Internal Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap text-sm">{complaint.internalNotes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetailsModal;
