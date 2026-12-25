import { useState, useEffect } from 'react';
import { User, Phone, MapPin, Home, MessageSquare } from 'lucide-react';

function CheckoutForm({ onSubmit, isSubmitting, prefill }) {
  const [formData, setFormData] = useState({
    customerName: prefill?.customerName || '',
    customerPhone: prefill?.customerPhone || '',
    customerEmail: prefill?.customerEmail || '',
    region: prefill?.deliveryAddress?.region || 'Addis Ababa',
    area: prefill?.deliveryAddress?.area || '',
    street: prefill?.deliveryAddress?.street || '',
    instructions: prefill?.deliveryAddress?.instructions || ''
  });

  // Update form if prefill changes (AI collects more fields while form is open)
  useEffect(() => {
    if (!prefill) return;
    setFormData(prev => ({
      customerName: prefill.customerName || prev.customerName,
      customerPhone: prefill.customerPhone || prev.customerPhone,
      customerEmail: prefill.customerEmail || prev.customerEmail,
      region: prefill.deliveryAddress?.region || prev.region,
      area: prefill.deliveryAddress?.area || prev.area,
      street: prefill.deliveryAddress?.street || prev.street,
      instructions: prefill.deliveryAddress?.instructions || prev.instructions
    }));
  }, [prefill]);

  const [errors, setErrors] = useState({});

  const ethiopianRegions = [
    'Addis Ababa',
    'Dire Dawa',
    'Afar',
    'Amhara',
    'Benishangul-Gumuz',
    'Gambela',
    'Harari',
    'Oromia',
    'Sidama',
    'Somali',
    'Southern Nations',
    'Tigray'
  ];

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Full name is required';
    } else if (formData.customerName.trim().length < 2) {
      newErrors.customerName = 'Name must be at least 2 characters';
    }

    // Phone validation (Ethiopian format)
    const phoneRegex = /^(\+251|0)?[9][0-9]{8}$/;
    const cleanPhone = formData.customerPhone.replace(/[\s-]/g, '');
    if (!cleanPhone) {
      newErrors.customerPhone = 'Phone number is required';
    } else if (!phoneRegex.test(cleanPhone)) {
      newErrors.customerPhone = 'Invalid Ethiopian phone (e.g., 0912345678)';
    }

    // Address validation
    if (!formData.region) {
      newErrors.region = 'Region is required';
    }
    if (!formData.area.trim()) {
      newErrors.area = 'Area/Neighborhood is required';
    }
    if (!formData.street.trim()) {
      newErrors.street = 'Street address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit({
        customerName: formData.customerName.trim(),
        customerPhone: formData.customerPhone.trim(),
        customerEmail: formData.customerEmail.trim(),
        deliveryAddress: {
          region: formData.region,
          area: formData.area.trim(),
          street: formData.street.trim(),
          instructions: formData.instructions.trim()
        }
      });
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* AI pre-fill banner */}
      {prefill?.customerName && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
          <span className="text-green-600 text-lg">🤖</span>
          <p className="text-sm text-green-800">
            Your details were filled in by the AI assistant. Please review and confirm.
          </p>
        </div>
      )}
      {/* Personal Information */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-jiji-green" />
          Personal Information
        </h3>

        <div className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.customerName}
              onChange={(e) => handleChange('customerName', e.target.value)}
              placeholder="Abebe Kebede"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition ${
                errors.customerName ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting}
            />
            {errors.customerName && (
              <p className="text-red-500 text-sm mt-1">{errors.customerName}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Phone className="w-4 h-4 inline mr-1" />
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.customerPhone}
              onChange={(e) => handleChange('customerPhone', e.target.value)}
              placeholder="0912345678 or +251912345678"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition ${
                errors.customerPhone ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting}
            />
            {errors.customerPhone && (
              <p className="text-red-500 text-sm mt-1">{errors.customerPhone}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              We'll use this to contact you about your order
            </p>
          </div>

          {/* Email (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email (Optional)
            </label>
            <input
              type="email"
              value={formData.customerEmail}
              onChange={(e) => handleChange('customerEmail', e.target.value)}
              placeholder="abebe@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition"
              disabled={isSubmitting}
            />
          </div>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-jiji-green" />
          Delivery Address
        </h3>

        <div className="space-y-4">
          {/* Region/City */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Region/City <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.region}
              onChange={(e) => handleChange('region', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition ${
                errors.region ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting}
            >
              {ethiopianRegions.map(region => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>
            {errors.region && (
              <p className="text-red-500 text-sm mt-1">{errors.region}</p>
            )}
          </div>

          {/* Area/Neighborhood */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Home className="w-4 h-4 inline mr-1" />
              Area/Neighborhood <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.area}
              onChange={(e) => handleChange('area', e.target.value)}
              placeholder="e.g., Bole, Piassa, CMC"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition ${
                errors.area ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting}
            />
            {errors.area && (
              <p className="text-red-500 text-sm mt-1">{errors.area}</p>
            )}
          </div>

          {/* Street Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Street Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.street}
              onChange={(e) => handleChange('street', e.target.value)}
              placeholder="e.g., Near Atlas Hotel, Building 123"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition ${
                errors.street ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting}
            />
            {errors.street && (
              <p className="text-red-500 text-sm mt-1">{errors.street}</p>
            )}
          </div>

          {/* Delivery Instructions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <MessageSquare className="w-4 h-4 inline mr-1" />
              Delivery Instructions (Optional)
            </label>
            <textarea
              value={formData.instructions}
              onChange={(e) => handleChange('instructions', e.target.value)}
              placeholder="e.g., Call when arriving, 2nd floor, security code 1234"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition resize-none"
              disabled={isSubmitting}
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-jiji-green hover:bg-jiji-green-dark disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-lg transition flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          'Continue to Payment'
        )}
      </button>
    </form>
  );
}

export default CheckoutForm;
