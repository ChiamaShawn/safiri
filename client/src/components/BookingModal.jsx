import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api }    from '../services/api';

export default function BookingModal({ isOpen, onClose, type, item }) {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [step, setStep]               = useState('form');  // form | processing | success
  const [date, setDate]               = useState('');
  const [qty, setQty]                 = useState(1);        // passengers or nights
  const [paymentMethod, setMethod]    = useState('mpesa');
  const [mpesaPhone, setMpesaPhone]   = useState(user?.phone || '');
  const [bookingRef, setBookingRef]   = useState('');
  const [error, setError]             = useState('');

  if (!isOpen || !item) return null;

  const isTransport    = type === 'transport';
  const pricePerUnit   = isTransport ? item.price_kes : item.price_per_night;
  const unitLabel      = isTransport ? 'passenger' : 'night';
  const total          = pricePerUnit * qty;
  const today          = new Date().toISOString().split('T')[0];
  const maxQty         = isTransport ? Math.min(item.available_seats || 6, 6) : (item.max_guests || 4);

  async function handleConfirm() {
    if (!user) { onClose(); navigate('/login'); return; }
    if (!date) { setError('Please select a date'); return; }
    if (paymentMethod === 'mpesa' && !mpesaPhone) { setError('Enter your M-Pesa phone number'); return; }
    setError('');
    setStep('processing');

    try {
      const booking = await api.bookings.create({
        booking_type:   type,
        reference_id:   item.id,
        travel_date:    date,
        passengers:     qty,
        total_amount:   total,
        payment_method: paymentMethod,
        mpesa_phone:    paymentMethod === 'mpesa' ? mpesaPhone : undefined,
      });
      setBookingRef(booking.booking_ref);
      setStep('success');
    } catch (e) {
      setError(e.message);
      setStep('form');
    }
  }

  function handleClose() {
    setStep('form');
    setDate('');
    setQty(1);
    setMethod('mpesa');
    setError('');
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={handleClose}>
      <div
        className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />

        {/* ── FORM ─────────────────────────────────────────────── */}
        {step === 'form' && (
          <>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Book Now</h2>
            <p className="text-sm text-gray-500 mb-4">{item.provider || item.name}</p>

            {/* Item summary */}
            <div className="bg-amber-50 rounded-2xl p-3 mb-4 flex justify-between items-center">
              <div>
                <p className="text-xs text-gray-500">{isTransport ? `${item.origin} → ${item.destination}` : item.description?.slice(0, 50) + '…'}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">
                  KES {pricePerUnit.toLocaleString()} <span className="font-normal text-gray-400">/ {unitLabel}</span>
                </p>
              </div>
              {isTransport && <span className="text-2xl">{item.type === 'bus' ? '🚌' : item.type === 'flight' ? '✈️' : item.type === 'train' ? '🚂' : '🚗'}</span>}
            </div>

            {/* Date */}
            <label className="block mb-3">
              <span className="text-xs font-semibold text-gray-600 mb-1 block">
                {isTransport ? 'Travel Date' : 'Check-in Date'}
              </span>
              <input
                type="date"
                min={today}
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </label>

            {/* Qty */}
            <label className="block mb-4">
              <span className="text-xs font-semibold text-gray-600 mb-1 block">
                {isTransport ? 'Passengers' : 'Nights'}
              </span>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 font-bold text-lg flex items-center justify-center">−</button>
                <span className="text-lg font-bold w-6 text-center text-gray-800">{qty}</span>
                <button onClick={() => setQty(q => Math.min(maxQty, q + 1))}
                  className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold text-lg flex items-center justify-center">+</button>
                <span className="text-xs text-gray-400 ml-1">(max {maxQty})</span>
              </div>
            </label>

            {/* Payment method */}
            <p className="text-xs font-semibold text-gray-600 mb-2">Payment Method</p>
            <div className="flex gap-2 mb-4">
              {['mpesa', 'card', 'wallet'].map(m => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    paymentMethod === m
                      ? 'border-amber-500 bg-amber-50 text-amber-700'
                      : 'border-gray-200 text-gray-500'
                  }`}
                >
                  {m === 'mpesa' ? '📱 M-Pesa' : m === 'card' ? '💳 Card' : '👛 Wallet'}
                </button>
              ))}
            </div>

            {paymentMethod === 'mpesa' && (
              <label className="block mb-4">
                <span className="text-xs font-semibold text-gray-600 mb-1 block">M-Pesa Phone Number</span>
                <input
                  type="tel"
                  placeholder="07XX XXX XXX"
                  value={mpesaPhone}
                  onChange={e => setMpesaPhone(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </label>
            )}

            {paymentMethod === 'card' && (
              <label className="block mb-4">
                <span className="text-xs font-semibold text-gray-600 mb-1 block">Card Number</span>
                <input
                  type="text"
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </label>
            )}

            {error && <p className="text-red-500 text-xs mb-3">{error}</p>}

            {/* Total + confirm */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div>
                <p className="text-xs text-gray-400">Total</p>
                <p className="text-xl font-bold text-gray-900">KES {total.toLocaleString()}</p>
              </div>
              <button
                onClick={handleConfirm}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3 rounded-2xl transition-colors"
              >
                Confirm Booking
              </button>
            </div>
          </>
        )}

        {/* ── PROCESSING ────────────────────────────────────────── */}
        {step === 'processing' && (
          <div className="flex flex-col items-center py-10 gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
            <p className="text-sm font-semibold text-gray-700">
              {paymentMethod === 'mpesa' ? 'Processing M-Pesa payment…' : 'Confirming your booking…'}
            </p>
            <p className="text-xs text-gray-400 text-center">
              {paymentMethod === 'mpesa' ? `An STK push has been sent to ${mpesaPhone}` : 'Please wait a moment'}
            </p>
          </div>
        )}

        {/* ── SUCCESS ───────────────────────────────────────────── */}
        {step === 'success' && (
          <div className="flex flex-col items-center py-6 gap-3 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-3xl">✅</div>
            <h2 className="text-lg font-bold text-gray-900">Booking Confirmed!</h2>
            <p className="text-sm text-gray-500">Your booking reference</p>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-3">
              <p className="text-xl font-bold text-amber-600 tracking-widest">{bookingRef}</p>
            </div>
            <p className="text-xs text-gray-400">
              KES {total.toLocaleString()} paid via {paymentMethod === 'mpesa' ? 'M-Pesa' : paymentMethod === 'card' ? 'Card' : 'Wallet'}
            </p>
            <div className="flex gap-3 mt-2 w-full">
              <button onClick={handleClose}
                className="flex-1 py-2.5 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-600">
                Close
              </button>
              <button
                onClick={() => { handleClose(); navigate('/bookings'); }}
                className="flex-1 py-2.5 bg-amber-500 rounded-2xl text-sm font-bold text-white">
                View My Trips
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
