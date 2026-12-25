import { useState } from 'react';
import { Banknote, CreditCard, Building2, Smartphone, AlertCircle } from 'lucide-react';

function PaymentMethodSelector({ onSelect, onBack, isSubmitting }) {
  const [selectedMethod, setSelectedMethod] = useState('COD');
  const [bankTransferInfo, setBankTransferInfo] = useState({
    transactionReference: '',
    bankName: ''
  });
  const [showBankDetails, setShowBankDetails] = useState(false);

  const paymentMethods = [
    {
      id: 'COD',
      name: 'Cash on Delivery',
      description: 'Pay when you receive your order',
      icon: Banknote,
      recommended: true,
      available: true
    },
    {
      id: 'BANK_TRANSFER',
      name: 'Bank Transfer',
      description: 'Transfer to our bank account',
      icon: Building2,
      available: true
    },
    {
      id: 'TELEBIRR',
      name: 'Telebirr',
      description: 'Pay with Telebirr mobile money',
      icon: Smartphone,
      available: false,
      comingSoon: true
    },
    {
      id: 'CHAPA',
      name: 'Chapa Payment',
      description: 'Pay with cards via Chapa',
      icon: CreditCard,
      available: false,
      comingSoon: true
    }
  ];

  const handleSubmit = () => {
    const paymentData = {
      paymentMethod: selectedMethod
    };

    // Add bank transfer info if applicable
    if (selectedMethod === 'BANK_TRANSFER') {
      paymentData.paymentInfo = {
        transactionReference: bankTransferInfo.transactionReference.trim(),
        bankName: bankTransferInfo.bankName.trim()
      };
    }

    onSelect(paymentData);
  };

  return (
    <div className="space-y-6">
      {/* Payment Methods */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Select Payment Method
        </h3>

        <div className="space-y-3">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            const isSelected = selectedMethod === method.id;
            const isDisabled = !method.available || isSubmitting;

            return (
              <button
                key={method.id}
                type="button"
                onClick={() => {
                  if (method.available) {
                    setSelectedMethod(method.id);
                    if (method.id === 'BANK_TRANSFER') {
                      setShowBankDetails(true);
                    } else {
                      setShowBankDetails(false);
                    }
                  }
                }}
                disabled={isDisabled}
                className={`w-full p-4 rounded-lg border-2 transition text-left flex items-start gap-4 ${
                  isSelected
                    ? 'border-jiji-green bg-jiji-green-light'
                    : isDisabled
                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                    : 'border-gray-200 hover:border-jiji-green hover:bg-gray-50'
                }`}
              >
                <div className={`flex-shrink-0 p-2 rounded-lg ${
                  isSelected ? 'bg-jiji-green text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">{method.name}</span>
                    {method.recommended && (
                      <span className="bg-jiji-orange text-white text-xs px-2 py-0.5 rounded-full font-medium">
                        Recommended
                      </span>
                    )}
                    {method.comingSoon && (
                      <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full font-medium">
                        Coming Soon
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{method.description}</p>
                </div>

                <div className="flex-shrink-0">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    isSelected
                      ? 'border-jiji-green bg-jiji-green'
                      : 'border-gray-300'
                  }`}>
                    {isSelected && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bank Transfer Details */}
      {selectedMethod === 'BANK_TRANSFER' && showBankDetails && (
        <div className="bg-jiji-green-light border border-jiji-green rounded-lg p-6 animate-fadeIn">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle className="w-5 h-5 text-jiji-green flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Bank Transfer Instructions</h4>
              <div className="bg-white rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Bank Name:</span>
                  <span className="font-semibold">Commercial Bank of Ethiopia</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Account Name:</span>
                  <span className="font-semibold">Jiji Ethiopia</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Account Number:</span>
                  <span className="font-semibold">1000123456789</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Transaction Reference Number
              </label>
              <input
                type="text"
                value={bankTransferInfo.transactionReference}
                onChange={(e) => setBankTransferInfo(prev => ({
                  ...prev,
                  transactionReference: e.target.value
                }))}
                placeholder="Enter transaction reference"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition"
                disabled={isSubmitting}
              />
              <p className="text-xs text-gray-500 mt-1">
                Reference number from your bank transfer receipt
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Bank Name
              </label>
              <input
                type="text"
                value={bankTransferInfo.bankName}
                onChange={(e) => setBankTransferInfo(prev => ({
                  ...prev,
                  bankName: e.target.value
                }))}
                placeholder="e.g., Commercial Bank of Ethiopia"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition"
                disabled={isSubmitting}
              />
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-gray-700">
              <p className="font-medium mb-1">⚠️ Important:</p>
              <p>Your order will be processed after we verify your payment. This may take 1-2 business days.</p>
            </div>
          </div>
        </div>
      )}

      {/* COD Notice */}
      {selectedMethod === 'COD' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm">
          <p className="font-medium text-gray-900 mb-1">✓ Cash on Delivery</p>
          <p className="text-gray-700">
            Pay in cash when your order is delivered to you. Please ensure you have the exact amount ready.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:cursor-not-allowed text-gray-700 font-semibold py-3 rounded-lg transition"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Placing Order...
            </>
          ) : (
            'Place Order'
          )}
        </button>
      </div>
    </div>
  );
}

export default PaymentMethodSelector;
