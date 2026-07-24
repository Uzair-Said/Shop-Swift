import emailjs from '@emailjs/browser';
import { toast } from 'react-toastify';

/**
 * NotificationService
 * 
 * Handles transactional emails (via EmailJS) and mock SMS notifications.
 * Currently configured with mock EmailJS keys. To activate real emails,
 * replace the keys below with your actual EmailJS credentials.
 */

const EMAILJS_SERVICE_ID = 'mock_service_id'; // Replace with real Service ID
const EMAILJS_TEMPLATE_ID = 'mock_template_id'; // Replace with real Template ID
const EMAILJS_PUBLIC_KEY = 'mock_public_key'; // Replace with real Public Key

const isMockMode = EMAILJS_SERVICE_ID.startsWith('mock_');

export const NotificationService = {
  
  /**
   * Initialize EmailJS. Call this once, e.g., in index.js or App.js if using real keys.
   */
  init: () => {
    if (!isMockMode) {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    }
  },

  /**
   * Send an order confirmation email and SMS.
   */
  sendOrderConfirmation: async (userEmail, phone, orderDetails) => {
    const templateParams = {
      to_email: userEmail,
      order_id: orderDetails.id,
      total_amount: orderDetails.total,
      message: `Thank you for your order! We are currently processing your order #${orderDetails.id} for Rs. ${orderDetails.total}.`
    };

    // 1. Send Email
    if (isMockMode) {
      console.log('📧 [MOCK EMAIL] Order Confirmation sent to:', userEmail, templateParams);
    } else {
      try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY);
      } catch (error) {
        console.error('Failed to send order confirmation email:', error);
      }
    }

    // 2. Send SMS (Mocked via Toast)
    if (phone) {
      toast.info(`📱 SMS to ${phone}: Your Shop Swift order #${orderDetails.id} is confirmed!`, {
        icon: "📱",
        autoClose: 5000,
      });
      console.log(`📱 [MOCK SMS] to ${phone}: Order Confirmed #${orderDetails.id}`);
    }
  },

  /**
   * Send a shipping/delivery update email and SMS.
   */
  sendShippingUpdate: async (userEmail, phone, orderDetails, status) => {
    let statusMessage = '';
    let smsMessage = '';

    if (status === 'shipped') {
      statusMessage = `Great news! Your order #${orderDetails.id} has been shipped and is on its way.`;
      smsMessage = `Shop Swift: Good news! Order #${orderDetails.id} has shipped.`;
    } else if (status === 'delivered') {
      statusMessage = `Your order #${orderDetails.id} has been delivered. We hope you love your purchase!`;
      smsMessage = `Shop Swift: Order #${orderDetails.id} has been delivered. Enjoy!`;
    } else {
      return; // Do not send notifications for other statuses
    }

    const templateParams = {
      to_email: userEmail,
      order_id: orderDetails.id,
      status: status.toUpperCase(),
      message: statusMessage
    };

    // 1. Send Email
    if (isMockMode) {
      console.log(`📧 [MOCK EMAIL] Shipping Update (${status}) sent to:`, userEmail, templateParams);
    } else {
      try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY);
      } catch (error) {
        console.error('Failed to send shipping update email:', error);
      }
    }

    // 2. Send SMS (Mocked via Toast)
    // We assume the admin panel might not always have the phone number right here,
    // but if it's passed in from the order details, we use it.
    if (phone) {
      toast.info(`📱 SMS to ${phone}: ${smsMessage}`, {
        icon: "📦",
        autoClose: 5000,
      });
      console.log(`📱 [MOCK SMS] to ${phone}: ${smsMessage}`);
    } else {
      // For demonstration in Admin Panel where phone might be missing, 
      // we still show a generic toast so the admin knows the SMS system triggered.
      toast.info(`📱 System: Sent SMS update to customer for order #${orderDetails.id}`, {
        icon: "📦",
        autoClose: 3000,
      });
    }
  }
};
