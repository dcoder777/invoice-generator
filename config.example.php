<?php
/**
 * Email Configuration Template
 * 
 * Copy this file to config.php and update with your actual credentials
 */

return [
    // SMTP Server Configuration
    'smtp_host' => 'smtp.gmail.com',  // Your SMTP server
    'smtp_port' => 587,                // SMTP port (587 for TLS, 465 for SSL)
    'smtp_username' => 'YOUR_EMAIL@gmail.com',
    'smtp_password' => 'YOUR_APP_PASSWORD',
    
    // Sender Information
    'from_email' => 'YOUR_EMAIL@gmail.com',
    'from_name' => 'YOUR_COMPANY_NAME',
    
    // Optional: Reply-To Information
    'reply_to_email' => 'support@yourcompany.com',
    'reply_to_name' => 'Customer Support',
];

/*
 * SETUP GUIDES:
 * 
 * === GMAIL ===
 * 1. Enable 2-Step Verification: https://myaccount.google.com/security
 * 2. Generate App Password: https://myaccount.google.com/apppasswords
 * 3. Select "Mail" and generate password
 * 4. Use the 16-character password as 'smtp_password'
 * 
 * === MAILTRAP (Testing) ===
 * Perfect for testing without sending real emails
 * smtp_host: smtp.mailtrap.io
 * smtp_port: 2525 or 587
 * Sign up: https://mailtrap.io/
 * 
 * === SENDGRID ===
 * smtp_host: smtp.sendgrid.net
 * smtp_port: 587
 * smtp_username: apikey
 * smtp_password: YOUR_SENDGRID_API_KEY
 * 
 * === MAILGUN ===
 * smtp_host: smtp.mailgun.org
 * smtp_port: 587
 * Get credentials from: https://mailgun.com/
 * 
 * === SMTP2GO ===
 * smtp_host: mail.smtp2go.com
 * smtp_port: 2525 or 587
 * Get credentials from: https://www.smtp2go.com/
 */
?>
