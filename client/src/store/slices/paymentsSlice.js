import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// Initial state
const initialState = {
  subscriptions: [],
  currentSubscription: null,
  payments: [],
  paymentHistory: [],
  loading: false,
  error: null,
  paymentLoading: false,
  paymentError: null
};

// Async thunks
export const fetchSubscriptions = createAsyncThunk(
  'payments/fetchSubscriptions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/payments/subscriptions');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subscriptions');
    }
  }
);

export const createSubscription = createAsyncThunk(
  'payments/createSubscription',
  async (paymentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/payments/create-order', paymentData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create subscription');
    }
  }
);

export const verifyPayment = createAsyncThunk(
  'payments/verifyPayment',
  async (paymentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/payments/verify-payment', paymentData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Payment verification failed');
    }
  }
);

export const fetchPaymentHistory = createAsyncThunk(
  'payments/fetchPaymentHistory',
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/payments/history?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment history');
    }
  }
);

export const cancelSubscription = createAsyncThunk(
  'payments/cancelSubscription',
  async (subscriptionId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/payments/cancel-subscription/${subscriptionId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel subscription');
    }
  }
);

export const generateInvoice = createAsyncThunk(
  'payments/generateInvoice',
  async (paymentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/payments/invoice/${paymentId}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate invoice');
    }
  }
);

export const createResumePayment = createAsyncThunk(
  'payments/createResumePayment',
  async ({ amount, gateway }, { rejectWithValue }) => {
    try {
      const response = await api.post('/payments/resume-payment', {
        amount,
        gateway
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create resume payment');
    }
  }
);

export const refundPayment = createAsyncThunk(
  'payments/refundPayment',
  async ({ paymentId, reason }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/payments/refund/${paymentId}`, { reason });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to process refund');
    }
  }
);

// Payments slice
const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.paymentError = null;
    },
    clearCurrentSubscription: (state) => {
      state.currentSubscription = null;
    },
    setPaymentLoading: (state, action) => {
      state.paymentLoading = action.payload;
    },
    updatePaymentStatus: (state, action) => {
      const { paymentId, status } = action.payload;
      const payment = state.payments.find(p => p._id === paymentId);
      if (payment) {
        payment.status = status;
      }
      const historyPayment = state.paymentHistory.find(p => p._id === paymentId);
      if (historyPayment) {
        historyPayment.status = status;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Subscriptions
      .addCase(fetchSubscriptions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubscriptions.fulfilled, (state, action) => {
        state.loading = false;
        state.subscriptions = action.payload.subscriptions || [];
        state.currentSubscription = action.payload.currentSubscription || null;
      })
      .addCase(fetchSubscriptions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Subscription
      .addCase(createSubscription.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(createSubscription.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.payments.push(action.payload.payment);
      })
      .addCase(createSubscription.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
      })
      // Process Payment
      .addCase(processPayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        const payment = action.payload.payment;
        const existingIndex = state.payments.findIndex(p => p._id === payment._id);
        if (existingIndex !== -1) {
          state.payments[existingIndex] = payment;
        } else {
          state.payments.push(payment);
        }
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
      })
      // Verify Payment
      .addCase(verifyPayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        const { payment, subscription } = action.payload;
        
        // Update payment
        const paymentIndex = state.payments.findIndex(p => p._id === payment._id);
        if (paymentIndex !== -1) {
          state.payments[paymentIndex] = payment;
        }
        
        // Update current subscription if provided
        if (subscription) {
          state.currentSubscription = subscription;
        }
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
      })
      // Fetch Payment History
      .addCase(fetchPaymentHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentHistory = action.payload.payments || [];
      })
      .addCase(fetchPaymentHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Cancel Subscription
      .addCase(cancelSubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelSubscription.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSubscription = action.payload.subscription;
      })
      .addCase(cancelSubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Resume Payment
      .addCase(createResumePayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(createResumePayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.payments.push(action.payload.payment);
      })
      .addCase(createResumePayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
      })
      // Refund Payment
      .addCase(refundPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refundPayment.fulfilled, (state, action) => {
        state.loading = false;
        const refundedPayment = action.payload.payment;
        const paymentIndex = state.payments.findIndex(p => p._id === refundedPayment._id);
        if (paymentIndex !== -1) {
          state.payments[paymentIndex] = refundedPayment;
        }
        const historyIndex = state.paymentHistory.findIndex(p => p._id === refundedPayment._id);
        if (historyIndex !== -1) {
          state.paymentHistory[historyIndex] = refundedPayment;
        }
      })
      .addCase(refundPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { 
  clearError, 
  clearCurrentSubscription, 
  setPaymentLoading, 
  updatePaymentStatus 
} = paymentsSlice.actions;
export default paymentsSlice.reducer;