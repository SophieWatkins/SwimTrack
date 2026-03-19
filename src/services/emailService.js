const logger = require('../config/logger');

// Stubbed email service - logs emails instead of sending
const sendEmail = async ({ to, subject, html }) => {
  logger.info(`[EMAIL STUB] To: ${to}, Subject: ${subject}`);
  return { messageId: `stub-${Date.now()}` };
};

const sendVerificationEmail = async (email, token) => {
  const verifyUrl = `${process.env.APP_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
  return sendEmail({
    to: email,
    subject: 'Verify your SwimTrack email address',
    html: `<p>Please click <a href="${verifyUrl}">here</a> to verify your email address.</p>`,
  });
};

const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
  return sendEmail({
    to: email,
    subject: 'Reset your SwimTrack password',
    html: `<p>Please click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
  });
};

const sendPaymentReceipt = async (email, paymentDetails) => {
  return sendEmail({
    to: email,
    subject: 'SwimTrack Payment Confirmation',
    html: `<p>Your payment of ${paymentDetails.amount_display} has been confirmed.</p>`,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPaymentReceipt,
};
