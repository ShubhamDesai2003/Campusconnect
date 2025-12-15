import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { createSubscription } from '../store/slices/paymentsSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const PlanCard = ({ plan, isSelected, onSelect, loading }) => {
  const { t } = useTranslation();

  return (
    <div 
      className="card"
      style={{
        position: 'relative',
        border: isSelected ? `2px solid var(--primary-blue)` : '1px solid var(--medium-gray)',
        transform: isSelected ? 'translateY(-4px)' : 'none',
        transition: 'all var(--transition-fast)',
        cursor: 'pointer',
        background: isSelected ? 'linear-gradient(135deg, #f8faff 0%, #ffffff 100%)' : 'var(--white)'
      }}
      onClick={() => onSelect(plan)}
    >
      {/* Popular Badge */}
      {plan.popular && (
        <div style={{
          position: 'absolute',
          top: '-12px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'var(--accent-green)',
          color: 'var(--white)',
          padding: 'var(--space-xs) var(--space-md)',
          borderRadius: '20px',
          fontSize: '0.75rem',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          zIndex: 10,
          whiteSpace: 'nowrap'
        }}>
          ⭐ Most Popular
        </div>
      )}

      {/* Plan Header */}
      <div style={{textAlign: 'center', marginBottom: 'var(--space-lg)'}}>
        <div style={{
          width: '64px',
          height: '64px',
          margin: '0 auto var(--space-md)',
          borderRadius: '50%',
          background: plan.id === 'basic' 
            ? 'linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)'
            : plan.id === 'premium'
            ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)'
            : 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.5rem'
        }}>
          {plan.id === 'basic' ? '🚀' : plan.id === 'premium' ? '💎' : '🏆'}
        </div>
        
        <h3 className="text-h3" style={{color: 'var(--dark-gray)', marginBottom: 'var(--space-xs)'}}>
          {plan.name}
        </h3>
        
        <div style={{marginBottom: 'var(--space-sm)'}}>
          <span className="text-h1" style={{color: 'var(--primary-blue)', fontWeight: '700'}}>
            ₹{plan.price}
          </span>
          <span className="text-body" style={{color: 'var(--secondary-gray)'}}>
            /{plan.duration}
          </span>
        </div>

        <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
          {plan.description || `Perfect for ${plan.id} users`}
        </p>
      </div>

      {/* Features List */}
      <div style={{marginBottom: 'var(--space-xl)'}}>
        <h4 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)'}}>
          What's included:
        </h4>
        <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
          {plan.features.map((feature, index) => (
            <li key={index} style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-sm)',
              marginBottom: 'var(--space-sm)',
              color: 'var(--dark-gray)'
            }}>
              <span style={{
                color: 'var(--accent-green)',
                fontWeight: '600',
                fontSize: '1rem',
                marginTop: '2px'
              }}>
                ✓
              </span>
              <span className="text-body-small" style={{lineHeight: '1.5'}}>
                {feature}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Button */}
      <button
        disabled={loading}
        className={isSelected ? 'btn btn-primary' : 'btn btn-outline'}
        style={{
          width: '100%',
          fontWeight: '600',
          position: 'relative'
        }}
      >
        {loading && isSelected ? (
          <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', justifyContent: 'center'}}>
            <LoadingSpinner size="small" />
            <span>Processing...</span>
          </div>
        ) : isSelected ? (
          `✓ Selected - ${plan.name}`
        ) : (
          `Choose ${plan.name}`
        )}
      </button>
    </div>
  );
};

const PaymentMethodCard = ({ method, isSelected, onSelect }) => {
  const icons = {
    razorpay: '💳',
    upi: '📱',
    netbanking: '🏦',
    wallet: '👛'
  };

  const labels = {
    razorpay: 'Credit/Debit Card',
    upi: 'UPI Payment',
    netbanking: 'Net Banking',
    wallet: 'Digital Wallet'
  };

  return (
    <div
      onClick={() => onSelect(method)}
      style={{
        padding: 'var(--space-md)',
        border: isSelected ? '2px solid var(--primary-blue)' : '1px solid var(--medium-gray)',
        borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
        backgroundColor: isSelected ? '#f8faff' : 'var(--white)'
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-md)'}}>
        <div style={{fontSize: '1.5rem'}}>
          {icons[method]}
        </div>
        <div style={{flex: 1}}>
          <div className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
            {labels[method]}
          </div>
          <div className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
            {method === 'razorpay' && 'Visa, Mastercard, American Express'}
            {method === 'upi' && 'Google Pay, PhonePe, Paytm UPI'}
            {method === 'netbanking' && 'All major banks supported'}
            {method === 'wallet' && 'Paytm, PhonePe, Amazon Pay'}
          </div>
        </div>
        <div style={{
          width: '20px',
          height: '20px',
          border: isSelected ? '6px solid var(--primary-blue)' : '2px solid var(--medium-gray)',
          borderRadius: '50%',
          transition: 'all var(--transition-fast)'
        }} />
      </div>
    </div>
  );
};

const Subscriptions = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.payments);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [showPayment, setShowPayment] = useState(false);

  const plans = [
    {
      id: 'bronze',
      name: 'Bronze Plan',
      price: 100,
      duration: '1 Month',
      description: 'Apply to 3 internships per month',
      features: [
        'Apply to 3 internships per month',
        'Basic profile features',
        'Standard email support',
        'Mobile app access',
        'Basic resume builder'
      ],
      popular: false
    },
    {
      id: 'silver',
      name: 'Silver Plan',
      price: 300,
      duration: '1 Month',
      description: 'Apply to 5 internships per month',
      features: [
        'Apply to 5 internships per month',
        'Enhanced profile features',
        'Priority email support',
        'Desktop & mobile app access',
        'Advanced resume builder',
        'Profile analytics'
      ],
      popular: true
    },
    {
      id: 'gold',
      name: 'Gold Plan',
      price: 1000,
      duration: '1 Month',
      description: 'Unlimited internship applications',
      features: [
        'Unlimited internship applications',
        'Premium profile features',
        '24/7 priority support',
        'All platform access',
        'AI-powered resume builder',
        'Advanced analytics',
        'Direct employer connections',
        'Career counseling sessions'
        'Advanced reporting and insights'
      ],
      popular: false
    }
  ];

  const paymentMethods = ['razorpay', 'upi', 'netbanking', 'wallet'];

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
  };

  const handlePaymentProceed = () => {
    if (selectedPlan) {
      setShowPayment(true);
    }
  };

  const handlePaymentSubmit = async () => {
    if (selectedPlan && paymentMethod) {
      try {
        // First create the order
        const orderData = {
          plan: selectedPlan.id.toLowerCase(), // bronze, silver, gold
          duration: selectedPlan.duration || 1
        };
        
        console.log('Creating order with:', orderData);
        const orderResult = await dispatch(createSubscription(orderData)).unwrap();
        
        if (orderResult.success && orderResult.razorpayOrder) {
          // Open Razorpay payment gateway
          const options = {
            key: process.env.REACT_APP_RAZORPAY_KEY_ID,
            amount: orderResult.razorpayOrder.amount,
            currency: orderResult.razorpayOrder.currency,
            name: 'CampusConnect',
            description: `${selectedPlan.name} Subscription`,
            order_id: orderResult.razorpayOrder.id,
            handler: async (response) => {
              // Payment successful, verify the payment
              try {
                const verifyData = {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  paymentId: orderResult.payment._id
                };
                
                await dispatch(verifyPayment(verifyData)).unwrap();
                alert('Payment successful! Your subscription is now active.');
                setShowPayment(false);
                setSelectedPlan(null);
              } catch (error) {
                console.error('Payment verification failed:', error);
                alert('Payment verification failed. Please contact support.');
              }
            },
            prefill: {
              name: 'User Name', // You can get this from Redux state
              email: 'user@example.com' // You can get this from Redux state
            },
            theme: {
              color: '#2563EB'
            }
          };

          if (window.Razorpay) {
            const razorpayInstance = new window.Razorpay(options);
            razorpayInstance.open();
          } else {
            alert('Razorpay SDK not loaded. Please refresh the page and try again.');
          }
        }
      } catch (error) {
        console.error('Order creation failed:', error);
        alert('Failed to create order: ' + error.message);
      }
    }
  };

  const goBackToPlans = () => {
    setShowPayment(false);
    setSelectedPlan(null);
  };

  if (showPayment && selectedPlan) {
    return (
      <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
        <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
          {/* Header */}
          <div className="flex items-center gap-md mb-xl">
            <button
              onClick={goBackToPlans}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary-blue)',
                fontSize: '1.5rem',
                cursor: 'pointer'
              }}
            >
              ← 
            </button>
            <div>
              <h1 className="text-h1 mb-sm" style={{color: 'var(--dark-gray)'}}>
                Complete Your Purchase
              </h1>
              <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
                Secure payment powered by Razorpay
              </p>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-xl)', alignItems: 'start'}}>
            {/* Order Summary */}
            <div className="card">
              <h2 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
                Order Summary
              </h2>
              
              <div style={{
                padding: 'var(--space-md)',
                backgroundColor: 'var(--light-gray)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 'var(--space-lg)'
              }}>
                <div className="flex justify-between items-center mb-md">
                  <div>
                    <h3 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
                      {selectedPlan.name}
                    </h3>
                    <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                      {selectedPlan.duration} subscription
                    </p>
                  </div>
                  <div className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
                    ₹{selectedPlan.price}
                  </div>
                </div>
              </div>

              <div style={{borderTop: '1px solid var(--medium-gray)', paddingTop: 'var(--space-md)'}}>
                <div className="flex justify-between items-center mb-md">
                  <span className="text-body" style={{color: 'var(--secondary-gray)'}}>Subtotal</span>
                  <span className="text-body">₹{selectedPlan.price}</span>
                </div>
                <div className="flex justify-between items-center mb-md">
                  <span className="text-body" style={{color: 'var(--secondary-gray)'}}>GST (18%)</span>
                  <span className="text-body">₹{Math.round(selectedPlan.price * 0.18)}</span>
                </div>
                <div className="flex justify-between items-center" style={{
                  paddingTop: 'var(--space-md)',
                  borderTop: '1px solid var(--medium-gray)',
                  fontWeight: '600',
                  fontSize: '1.125rem'
                }}>
                  <span style={{color: 'var(--dark-gray)'}}>Total</span>
                  <span style={{color: 'var(--primary-blue)'}}>₹{selectedPlan.price + Math.round(selectedPlan.price * 0.18)}</span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card">
              <h2 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
                Payment Method
              </h2>
              
              <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)'}}>
                {paymentMethods.map((method) => (
                  <PaymentMethodCard
                    key={method}
                    method={method}
                    isSelected={paymentMethod === method}
                    onSelect={setPaymentMethod}
                  />
                ))}
              </div>

              <button
                onClick={handlePaymentSubmit}
                disabled={loading}
                className="btn btn-primary"
                style={{width: '100%', fontSize: '1.125rem', fontWeight: '600'}}
              >
                {loading ? (
                  <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', justifyContent: 'center'}}>
                    <LoadingSpinner size="small" />
                    <span>Processing Payment...</span>
                  </div>
                ) : (
                  `Pay ₹${selectedPlan.price + Math.round(selectedPlan.price * 0.18)} Securely`
                )}
              </button>

              <div style={{
                textAlign: 'center',
                marginTop: 'var(--space-md)',
                color: 'var(--secondary-gray)',
                fontSize: '0.875rem'
              }}>
                🔒 Your payment is secured with 256-bit SSL encryption
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Header */}
        <div style={{textAlign: 'center', marginBottom: 'var(--space-3xl)'}}>
          <h1 className="text-h1 mb-md" style={{color: 'var(--dark-gray)'}}>
            Choose Your Plan
          </h1>
          <p className="text-body mb-lg" style={{color: 'var(--secondary-gray)', maxWidth: '600px', margin: '0 auto'}}>
            Unlock premium features and accelerate your career growth with CampusConnect Pro
          </p>
          
          {/* Current Plan Info */}
          {user && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-sm) var(--space-lg)',
              backgroundColor: 'var(--white)',
              border: '1px solid var(--medium-gray)',
              borderRadius: '20px',
              marginTop: 'var(--space-lg)'
            }}>
              <span style={{fontSize: '0.875rem', color: 'var(--secondary-gray)'}}>
                Current Plan:
              </span>
              <span style={{fontSize: '0.875rem', fontWeight: '600', color: 'var(--primary-blue)'}}>
                Free Tier
              </span>
            </div>
          )}
        </div>

        {/* Plans Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-xl)',
          marginBottom: 'var(--space-3xl)'
        }}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              isSelected={selectedPlan?.id === plan.id}
              onSelect={handlePlanSelect}
              loading={loading}
            />
          ))}
        </div>

        {/* Action Section */}
        {selectedPlan && (
          <div style={{
            textAlign: 'center',
            padding: 'var(--space-xl)',
            backgroundColor: 'var(--white)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--medium-gray)'
          }}>
            <h3 className="text-h3 mb-md" style={{color: 'var(--dark-gray)'}}>
              Ready to upgrade to {selectedPlan.name}?
            </h3>
            <p className="text-body mb-lg" style={{color: 'var(--secondary-gray)'}}>
              Get instant access to all premium features for just ₹{selectedPlan.price} per {selectedPlan.duration.toLowerCase()}
            </p>
            <button
              onClick={handlePaymentProceed}
              className="btn btn-primary"
              style={{fontSize: '1.125rem', padding: 'var(--space-md) var(--space-xl)'}}
            >
              Proceed to Payment →
            </button>
          </div>
        )}

        {/* FAQ Section */}
        <div style={{
          textAlign: 'center',
          marginTop: 'var(--space-3xl)',
          padding: 'var(--space-xl)',
          backgroundColor: 'var(--white)',
          borderRadius: 'var(--radius-md)'
        }}>
          <h3 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
            Frequently Asked Questions
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'var(--space-lg)',
            textAlign: 'left'
          }}>
            <div>
              <h4 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', marginBottom: 'var(--space-xs)'}}>
                Can I cancel anytime?
              </h4>
              <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period.
              </p>
            </div>
            <div>
              <h4 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', marginBottom: 'var(--space-xs)'}}>
                Is my payment secure?
              </h4>
              <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                Absolutely! We use Razorpay's secure payment gateway with bank-level encryption to protect your financial information.
              </p>
            </div>
            <div>
              <h4 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', marginBottom: 'var(--space-xs)'}}>
                Do you offer refunds?
              </h4>
              <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                We offer a 7-day money-back guarantee if you're not satisfied with our premium features.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;