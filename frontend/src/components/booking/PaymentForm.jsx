import React, { useState } from 'react';
import { IoCardOutline, IoPhonePortraitOutline, IoBusinessOutline, IoCheckmarkCircle } from 'react-icons/io5';

const POPULAR_BANKS = [
  'HDFC Bank',
  'State Bank of India (SBI)',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank'
];

export default function PaymentForm({
  selectedMethod = 'card',
  onMethodChange,
  paymentDetails,
  onDetailsChange
}) {
  const [method, setMethod] = useState(selectedMethod);

  const handleMethodSelect = (newMethod) => {
    setMethod(newMethod);
    if (onMethodChange) onMethodChange(newMethod);
  };

  const handleInputChange = (field, value) => {
    if (onDetailsChange) {
      onDetailsChange({
        ...paymentDetails,
        [field]: value
      });
    }
  };

  const autofillTestCard = () => {
    const testData = {
      cardNumber: '4532 •••• •••• 8892',
      expiry: '08/29',
      cvv: '842',
      cardholderName: 'Priya Sharma',
      postalCode: '400001'
    };
    if (onDetailsChange) onDetailsChange(testData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">Pay with</h3>
        {method === 'card' && (
          <button
            type="button"
            onClick={autofillTestCard}
            className="text-xs font-semibold text-primary underline hover:opacity-80"
          >
            Auto-fill test card
          </button>
        )}
      </div>

      {/* Payment Method Selector Tabs */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleMethodSelect('card')}
          className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
            method === 'card'
              ? 'border-black bg-gray-50 ring-1 ring-black text-black'
              : 'border-gray-200 text-gray-600 hover:border-gray-400'
          }`}
        >
          <IoCardOutline className="w-5 h-5" />
          <span className="text-xs font-semibold">Credit/Debit</span>
        </button>

        <button
          type="button"
          onClick={() => handleMethodSelect('upi')}
          className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
            method === 'upi'
              ? 'border-black bg-gray-50 ring-1 ring-black text-black'
              : 'border-gray-200 text-gray-600 hover:border-gray-400'
          }`}
        >
          <IoPhonePortraitOutline className="w-5 h-5" />
          <span className="text-xs font-semibold">UPI</span>
        </button>

        <button
          type="button"
          onClick={() => handleMethodSelect('net_banking')}
          className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
            method === 'net_banking'
              ? 'border-black bg-gray-50 ring-1 ring-black text-black'
              : 'border-gray-200 text-gray-600 hover:border-gray-400'
          }`}
        >
          <IoBusinessOutline className="w-5 h-5" />
          <span className="text-xs font-semibold">Net Banking</span>
        </button>
      </div>

      {/* Form Fields: Credit/Debit Card */}
      {method === 'card' && (
        <div className="border border-gray-300 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-black focus-within:border-black divide-y divide-gray-300">
          <div className="p-3 bg-white">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Card number
            </label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={paymentDetails?.cardNumber || ''}
              onChange={(e) => handleInputChange('cardNumber', e.target.value)}
              className="w-full text-sm font-medium border-none p-0 focus:ring-0 text-gray-900 placeholder:text-gray-400"
            />
          </div>

          <div className="grid grid-cols-2 divide-x divide-gray-300 bg-white">
            <div className="p-3">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Expiration
              </label>
              <input
                type="text"
                placeholder="MM/YY"
                value={paymentDetails?.expiry || ''}
                onChange={(e) => handleInputChange('expiry', e.target.value)}
                className="w-full text-sm font-medium border-none p-0 focus:ring-0 text-gray-900 placeholder:text-gray-400"
              />
            </div>
            <div className="p-3">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                CVV
              </label>
              <input
                type="password"
                placeholder="123"
                maxLength={4}
                value={paymentDetails?.cvv || ''}
                onChange={(e) => handleInputChange('cvv', e.target.value)}
                className="w-full text-sm font-medium border-none p-0 focus:ring-0 text-gray-900 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="p-3 bg-white">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Cardholder name
            </label>
            <input
              type="text"
              placeholder="Name on card"
              value={paymentDetails?.cardholderName || ''}
              onChange={(e) => handleInputChange('cardholderName', e.target.value)}
              className="w-full text-sm font-medium border-none p-0 focus:ring-0 text-gray-900 placeholder:text-gray-400"
            />
          </div>
        </div>
      )}

      {/* Form Fields: UPI */}
      {method === 'upi' && (
        <div className="space-y-4">
          <div className="border border-gray-300 rounded-xl p-3 focus-within:ring-1 focus-within:ring-black focus-within:border-black bg-white">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              UPI ID / VPA
            </label>
            <input
              type="text"
              placeholder="username@okhdfcbank"
              value={paymentDetails?.upiId || ''}
              onChange={(e) => handleInputChange('upiId', e.target.value)}
              className="w-full text-sm font-medium border-none p-0 focus:ring-0 text-gray-900 placeholder:text-gray-400 mt-1"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <IoCheckmarkCircle className="w-4 h-4 text-green-600" />
            <span>Google Pay, PhonePe, Paytm, BHIM and all bank UPI supported</span>
          </div>
        </div>
      )}

      {/* Form Fields: Net Banking */}
      {method === 'net_banking' && (
        <div className="space-y-4">
          <div className="border border-gray-300 rounded-xl p-3 focus-within:ring-1 focus-within:ring-black focus-within:border-black bg-white">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Select your bank
            </label>
            <select
              value={paymentDetails?.bank || POPULAR_BANKS[0]}
              onChange={(e) => handleInputChange('bank', e.target.value)}
              className="w-full text-sm font-medium border-none p-0 focus:ring-0 text-gray-900 mt-1 bg-transparent cursor-pointer"
            >
              {POPULAR_BANKS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-gray-500">
            You will be redirected to your bank's portal to authorize the transaction securely.
          </p>
        </div>
      )}
    </div>
  );
}
