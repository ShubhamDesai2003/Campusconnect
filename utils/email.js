const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Email templates
const emailTemplates = {
    emailVerification: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Email Verification - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Email Verification</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <p>Welcome to CampusConnect! To complete your registration, please verify your email address using the OTP below:</p>
                    <div class="otp">${data.otp}</div>
                    <p>This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only.</p>
                    <p>If you didn't create an account with CampusConnect, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    loginOTP: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Login Verification - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #FF9800; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .security-info { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Login Verification Required</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <p>We detected a login attempt from ${data.browser} browser. For security, please verify using the OTP below:</p>
                    <div class="otp">${data.otp}</div>
                    <div class="security-info">
                        <strong>Login Details:</strong><br>
                        Browser: ${data.browser}<br>
                        Location: ${data.location}<br>
                        Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </div>
                    <p>This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only.</p>
                    <p>If this wasn't you, please change your password immediately.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    passwordReset: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Password Reset - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #F44336; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .password { background: #4CAF50; color: white; padding: 15px; text-align: center; font-size: 18px; font-weight: bold; margin: 20px 0; }
                .warning { background: #ffebee; border-left: 4px solid #f44336; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Password Reset Request</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <p>We received a password reset request for your account. Your new password has been generated:</p>
                    <div class="password">${data.newPassword}</div>
                    <p>To activate this new password, please verify using the OTP below:</p>
                    <div class="otp">${data.otp}</div>
                    <div class="warning">
                        <strong>Important:</strong><br>
                        • This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only<br>
                        • You can only request password reset once per day<br>
                        • Change this password after logging in for better security<br>
                        • If you didn't request this reset, please contact support immediately
                    </div>
                    <p>Reset method: ${data.resetMethod}</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    passwordResetSuccess: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Password Reset Successful - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Password Reset Successful</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <div class="success">
                        <strong>✓ Password Reset Successful</strong><br>
                        Your password has been successfully reset and updated.
                    </div>
                    <p><strong>Reset completed at:</strong> ${data.resetTime}</p>
                    <p>You can now login to your account using the new password.</p>
                    <p>For your security, we recommend:</p>
                    <ul>
                        <li>Change your password to something more memorable after logging in</li>
                        <li>Enable two-factor authentication if available</li>
                        <li>Keep your login credentials secure</li>
                    </ul>
                    <p>If you did not request this password reset, please contact our support team immediately.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    passwordChangeSuccess: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Password Changed - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .info { background: #e7f3ff; border: 1px solid #b3d9ff; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Password Changed Successfully</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <div class="info">
                        <strong>✓ Password Changed Successfully</strong><br>
                        Your account password has been updated successfully.
                    </div>
                    <p><strong>Changed at:</strong> ${data.changeTime}</p>
                    <p>Your account is now secured with the new password.</p>
                    <p>If you did not make this change, please contact our support team immediately and secure your account.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    paymentInvoice: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Payment Invoice - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .invoice-details { background: white; border: 1px solid #ddd; padding: 20px; margin: 15px 0; }
                .total { background: #4CAF50; color: white; padding: 10px; font-size: 18px; font-weight: bold; text-align: center; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Payment Invoice</p>
                </div>
                <div class="content">
                    <h2>Thank you for your payment, ${data.name}!</h2>
                    <div class="invoice-details">
                        <h3>Invoice Details</h3>
                        <p><strong>Invoice Number:</strong> ${data.invoiceNumber}</p>
                        <p><strong>Date:</strong> ${data.paymentDate}</p>
                        <p><strong>Plan:</strong> ${data.planName}</p>
                        <p><strong>Duration:</strong> ${data.duration}</p>
                        <p><strong>Payment Method:</strong> ${data.paymentMethod}</p>
                        <p><strong>Transaction ID:</strong> ${data.transactionId}</p>
                        <div class="total">
                            Total Amount: ${data.currency} ${data.amount}
                        </div>
                    </div>
                    <p>Your subscription is now active and you can enjoy all the benefits of the ${data.planName} plan.</p>
                    <p>You can download this invoice from your account dashboard.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    resumeOTP: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Resume Generation OTP - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #9C27B0; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .price { background: #4CAF50; color: white; padding: 10px; text-align: center; font-size: 18px; margin: 10px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Resume Generation Verification</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <p>You have requested to generate a professional resume. Please verify your request using the OTP below:</p>
                    <div class="otp">${data.otp}</div>
                    <div class="price">Resume Generation Fee: ₹${data.amount}</div>
                    <p>After OTP verification, you will be redirected to make the payment. Once payment is successful, your resume will be generated automatically.</p>
                    <p>This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only.</p>
                    <p>If you didn't request this, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    resumeSuccess: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Resume Generated Successfully - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; margin: 15px 0; }
                .download-btn { background: #2196F3; color: white; padding: 15px 30px; text-decoration: none; display: inline-block; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Resume Generated Successfully</p>
                </div>
                <div class="content">
                    <h2>Congratulations ${data.name}!</h2>
                    <div class="success">
                        <strong>✓ Your professional resume has been generated successfully!</strong>
                    </div>
                    <p><strong>Generated on:</strong> ${data.generationDate}</p>
                    <p>Your resume has been automatically added to your profile and will be attached when applying for internships.</p>
                    <a href="${data.resumeUrl}" class="download-btn">Download Your Resume</a>
                    <p>You can also access your resume anytime from your profile dashboard.</p>
                    <p>Good luck with your internship applications!</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    languageVerification: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Language Change Verification - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #FF5722; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Language Change Verification</p>
                </div>
                <div class="content">
                    <h2>${data.message}</h2>
                    <div class="otp">${data.otp}</div>
                    <p>This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only.</p>
                    <p>If you didn't request this language change, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    languageChangeSuccess: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Language Changed Successfully - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Language Changed Successfully</p>
                </div>
                <div class="content">
                    <div class="success">
                        <strong>${data.message}</strong>
                    </div>
                    <p>Your language preference has been updated to ${data.language}.</p>
                    <p>You can now enjoy CampusConnect in your preferred language!</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    resumeOTP: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Resume Generation OTP - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #9C27B0; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .price-info { background: #e8f5e8; border: 1px solid #4CAF50; padding: 15px; margin: 15px 0; text-align: center; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Resume Generation Verification</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <p>You have requested to generate a professional resume. Please verify your email using the OTP below:</p>
                    <div class="otp">${data.otp}</div>
                    <div class="price-info">
                        <h3>Resume Generation Fee</h3>
                        <p><strong>Amount: ₹${data.amount}</strong></p>
                        <p>Premium feature - One-time payment for professional resume generation</p>
                    </div>
                    <p>After OTP verification, you will be redirected to make the payment and then generate your resume.</p>
                    <p>This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    resumeSuccess: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Resume Generated Successfully - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; margin: 15px 0; }
                .download-btn { background: #2196F3; color: white; padding: 12px 24px; text-decoration: none; display: inline-block; margin: 15px 0; border-radius: 5px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Resume Generated Successfully!</p>
                </div>
                <div class="content">
                    <h2>Congratulations ${data.name}!</h2>
                    <div class="success">
                        <strong>✓ Your professional resume has been generated successfully!</strong>
                    </div>
                    <p><strong>Generated on:</strong> ${data.generationDate}</p>
                    <p>Your resume is now ready and has been automatically added to your profile. You can use it when applying for internships.</p>
                    <a href="${data.resumeUrl}" class="download-btn" target="_blank">Download Resume</a>
                    <p>Your resume will be automatically attached when you apply for internships through CampusConnect.</p>
                    <p>You can also update your profile information anytime to regenerate your resume.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    languageVerification: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Language Change Verification - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #673AB7; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .otp { background: #2196F3; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; }
                .language-info { background: #e8f5e8; border: 1px solid #4CAF50; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Language Change Verification</p>
                </div>
                <div class="content">
                    <h2>${data.message}</h2>
                    <div class="language-info">
                        <strong>Changing to: ${data.language}</strong><br>
                        Please verify your email address to confirm this language change.
                    </div>
                    <p>Use this OTP to verify:</p>
                    <div class="otp">${data.otp}</div>
                    <p>This OTP is valid for ${process.env.OTP_EXPIRE_TIME || 10} minutes only.</p>
                    <p>If you did not request this language change, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    languageChangeSuccess: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Language Changed Successfully - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Language Change Successful</p>
                </div>
                <div class="content">
                    <h2>${data.message}</h2>
                    <div class="success">
                        <strong>✓ Language Changed to ${data.language}</strong><br>
                        Your interface language has been successfully updated.
                    </div>
                    <p>You can now enjoy CampusConnect in your preferred language!</p>
                    <p>You can change your language preference anytime from your settings.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `,

    subscriptionCancellation: (data) => `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Subscription Cancelled - CampusConnect</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #f44336; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .info { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CampusConnect</h1>
                    <p>Subscription Cancelled</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.name}!</h2>
                    <div class="info">
                        <strong>Your subscription has been cancelled</strong><br>
                        Plan: ${data.cancelledPlan}<br>
                        Cancellation Date: ${data.cancellationDate}
                    </div>
                    <p>We're sorry to see you go! Your subscription has been successfully cancelled and you've been moved back to the free plan.</p>
                    <p>You can still:</p>
                    <ul>
                        <li>Use all free features</li>
                        <li>Apply to 1 internship per month</li>
                        <li>Resubscribe anytime to unlock premium features</li>
                    </ul>
                    <p>If you have any feedback or questions, please don't hesitate to contact our support team.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2025 CampusConnect. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `
};

// Send email function
const sendEmail = async (options) => {
    try {
        const transporter = createTransporter();

        // Get template
        const template = emailTemplates[options.template];
        if (!template) {
            throw new Error(`Email template '${options.template}' not found`);
        }

        // Generate HTML content
        const htmlContent = template(options.data);

        const mailOptions = {
            from: `"CampusConnect" <${process.env.EMAIL_FROM}>`,
            to: options.to,
            subject: options.subject,
            html: htmlContent,
            attachments: options.attachments || []
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', result.messageId);
        
        return {
            success: true,
            messageId: result.messageId
        };
    } catch (error) {
        console.error('Email send error:', error);
        throw error;
    }
};

// Send bulk emails
const sendBulkEmails = async (emails) => {
    const results = [];
    const transporter = createTransporter();

    for (const email of emails) {
        try {
            const template = emailTemplates[email.template];
            if (!template) {
                throw new Error(`Email template '${email.template}' not found`);
            }

            const htmlContent = template(email.data);

            const mailOptions = {
                from: `"CampusConnect" <${process.env.EMAIL_FROM}>`,
                to: email.to,
                subject: email.subject,
                html: htmlContent,
                attachments: email.attachments || []
            };

            const result = await transporter.sendMail(mailOptions);
            results.push({
                to: email.to,
                success: true,
                messageId: result.messageId
            });
        } catch (error) {
            console.error(`Email send error for ${email.to}:`, error);
            results.push({
                to: email.to,
                success: false,
                error: error.message
            });
        }
    }

    return results;
};

// Verify email configuration
const verifyEmailConfig = async () => {
    try {
        const transporter = createTransporter();
        await transporter.verify();
        console.log('Email configuration is valid');
        return true;
    } catch (error) {
        console.error('Email configuration error:', error);
        return false;
    }
};

module.exports = {
    sendEmail,
    sendBulkEmails,
    verifyEmailConfig,
    emailTemplates
};