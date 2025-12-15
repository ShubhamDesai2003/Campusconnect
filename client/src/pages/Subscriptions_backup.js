import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { createSubscription } from '../store/slices/paymentsSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Subscriptions = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.payments);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const plans = [
    {
      id: 'basic',
      name: 'Basic Plan',
      price: 299,
      duration: '1 Month',
      features: [
        'Create up to 5 posts per day',
        'Connect with up to 50 friends',
        'Basic resume builder',
        'Standard support',
        'Mobile app access'
      ],
      popular: false,
      color: 'blue'
    },
    {
      id: 'premium',
      name: 'Premium Plan',
      price: 799,
      duration: '3 Months',
      features: [
        'Unlimited posts',
        'Unlimited friend connections',
        'Advanced resume builder with AI suggestions',
        'Priority support',
        'Desktop & mobile app access',
        'Profile verification badge',
        'Advanced analytics'
      ],
      popular: true,
      color: 'purple'
    },
    {
      id: 'enterprise',
      name: 'Enterprise Plan',
      price: 1499,
      duration: '6 Months',
      features: [
        'All Premium features',
        'Custom resume templates',
        'Career counseling sessions (2 per month)',
        'Internship placement assistance',
        'Direct employer connections',
        'Custom profile URL',
        '24/7 dedicated support'
      ],
      popular: false,
      color: 'green'
    }
  ];

  const getCurrentTime = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC +5:30
    const istTime = new Date(now.getTime() + istOffset);
    return istTime;
  };

  const isPaymentTimeAllowed = () => {
    const currentTime = getCurrentTime();
    const currentHour = currentTime.getUTCHours();
    return currentHour >= 10 && currentHour < 11; // 10:00 AM - 11:00 AM IST
  };

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) {
      alert('Please select a plan first');
      return;
    }

    if (!isPaymentTimeAllowed()) {
      alert('Payments are only allowed between 10:00 AM - 11:00 AM IST. Please try again during this time window.');
      return;
    }

    try {
      const subscriptionData = {
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amount: selectedPlan.price,
        paymentMethod,
        currency: 'INR'
      };

      await dispatch(createSubscription(subscriptionData));
      
      alert(`Successfully subscribed to ${selectedPlan.name}!`);
    } catch (error) {
      alert('Subscription failed. Please try again.');
    }
  };

  const formatTime = (hour) => {
    return hour.toString().padStart(2, '0') + ':00';
  };

  const timeAllowed = isPaymentTimeAllowed();
  const currentTime = getCurrentTime();
  const currentHourIST = currentTime.getUTCHours();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Unlock premium features and accelerate your career growth
          </p>
          
          {/* Payment Time Notice */}
          <div className={`inline-block px-6 py-3 rounded-lg text-sm font-medium ${
            timeAllowed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            {timeAllowed ? (
              <>
                ✅ Payment window is currently OPEN (10:00 AM - 11:00 AM IST)
              </>
            ) : (
              <>
                ⏰ Payment window: 10:00 AM - 11:00 AM IST (Currently {formatTime(currentHourIST)} IST)
              </>
            )}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
                selectedPlan?.id === plan.id
                  ? `border-${plan.color}-500 transform scale-105`
                  : 'border-gray-200 hover:border-gray-300'
              } ${plan.popular ? 'ring-4 ring-purple-100' : ''}`}
              onClick={() => handlePlanSelect(plan)}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-purple-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="p-8">
                <div className="text-center mb-6">
                  <h3 className={`text-2xl font-bold text-${plan.color}-600 mb-2`}>
                    {plan.name}
                  </h3>
                  <div className="flex items-center justify-center mb-2">
                    <span className="text-4xl font-bold text-gray-900">₹{plan.price}</span>
                    <span className="text-gray-600 ml-2">/ {plan.duration}</span>
                  </div>
                  <p className="text-gray-500">
                    {plan.duration === '1 Month' ? '₹299/month' : 
                     plan.duration === '3 Months' ? '₹266/month' : '₹250/month'}
                  </p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <svg className={`w-5 h-5 text-${plan.color}-500 mr-3 mt-0.5 flex-shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <button
                  onClick={() => handlePlanSelect(plan)}
                  className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
                    selectedPlan?.id === plan.id
                      ? `bg-${plan.color}-500 text-white`
                      : `border border-${plan.color}-500 text-${plan.color}-500 hover:bg-${plan.color}-50`
                  }`}
                >
                  {selectedPlan?.id === plan.id ? 'Selected' : 'Select Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Section */}
        {selectedPlan && (
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Subscription</h2>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Selected Plan</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-gray-900">{selectedPlan.name}</h4>
                    <p className="text-gray-600">{selectedPlan.duration}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">₹{selectedPlan.price}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Method</h3>
              <div className="space-y-3">
                <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <div className="ml-3 flex items-center">
                    <div className="bg-blue-100 rounded p-2 mr-3">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Razorpay</p>
                      <p className="text-sm text-gray-600">Credit/Debit Card, Net Banking, UPI, Wallets</p>
                    </div>
                  </div>
                </label>
                
                <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <div className="ml-3 flex items-center">
                    <div className="bg-purple-100 rounded p-2 mr-3">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Stripe</p>
                      <p className="text-sm text-gray-600">International Credit/Debit Cards</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Subscribe Button */}
            <button
              onClick={handleSubscribe}
              disabled={loading || !timeAllowed}
              className={`w-full py-4 px-6 rounded-lg font-medium text-lg transition-colors ${
                !timeAllowed 
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : loading
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <LoadingSpinner size="small" className="mr-2" />
                  Processing...
                </div>
              ) : !timeAllowed ? (
                'Payment Window Closed'
              ) : (
                `Subscribe for ₹${selectedPlan.price}`
              )}
            </button>

            {!timeAllowed && (
              <p className="text-center text-sm text-gray-600 mt-4">
                Payments are only processed between 10:00 AM - 11:00 AM IST.
                <br />
                Current time: {formatTime(currentHourIST)} IST
              </p>
            )}
            
            <div className="mt-6 text-center text-sm text-gray-600">
              <p>
                🔒 Secure payment processing • 💰 Full refund within 7 days • 📞 24/7 support
              </p>
              <p className="mt-2">
                By subscribing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        )}

        {/* Features Comparison */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
            Compare All Features
          </h2>
          
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Features</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Basic</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Premium</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Posts per day</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">5</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Unlimited</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Unlimited</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Friend connections</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">50</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Unlimited</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Unlimited</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Resume templates</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Basic (5)</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Advanced (15)</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Custom</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Career counseling</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">✅</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Profile verification</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">✅</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">✅</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Support</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Standard</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Priority</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">24/7 Dedicated</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;