const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: { rejectUnauthorized: false },
});

// Verify on startup
transporter.verify((error) => {
  if (error) {
    console.error('❌ Email NOT connected:', error.message);
    console.error('   → Fix SMTP_USER and SMTP_PASS in backend/.env');
  } else {
    console.log('✅ Email service ready');
  }
});

const sendRegistrationEmail = async (to, fullName, role) => {
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Nexvora" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Welcome to Nexvora – Registration Successful',
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8f9fa;padding:30px;border-radius:8px;">
        <div style="background:#1a1a2e;padding:20px;border-radius:6px;text-align:center;">
          <h1 style="color:#e8c55a;margin:0;font-size:28px;letter-spacing:2px;">NEXVORA</h1>
          <p style="color:#aaa;margin:5px 0 0;">Sales &amp; Commission Management</p>
        </div>
        <div style="padding:30px 20px;">
          <h2 style="color:#1a1a2e;">Registration Successful</h2>
          <p>Hello <strong>${fullName}</strong>,</p>
          <p>Your <strong>${roleLabel}</strong> account has been created on the Nexvora platform.</p>
          ${role === 'agent' ? '<p style="background:#fff3cd;padding:12px;border-radius:4px;border-left:4px solid #e8c55a;"><strong>Next Step:</strong> The Shop Owner will review your registration and email your <strong>Reference ID</strong> to this address. You need it to log in.</p>' : ''}
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
          <p style="color:#888;font-size:12px;">Nexvora &bull; Automated message</p>
        </div>
      </div>`,
    });
    console.log(`✅ Registration email sent to ${to}`);
  } catch (err) {
    console.error(`❌ Registration email failed:`, err.message);
  }
};

const sendReferenceIdEmail = async (to, fullName, referenceId) => {
  console.log(`📧 Sending Reference ID [${referenceId}] to ${to}...`);
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Nexvora" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Your Nexvora Reference ID – You Can Now Log In',
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8f9fa;padding:30px;border-radius:8px;">
        <div style="background:#1a1a2e;padding:20px;border-radius:6px;text-align:center;">
          <h1 style="color:#e8c55a;margin:0;font-size:28px;letter-spacing:2px;">NEXVORA</h1>
          <p style="color:#aaa;margin:5px 0 0;">Sales &amp; Commission Management</p>
        </div>
        <div style="padding:30px 20px;">
          <h2 style="color:#1a1a2e;">Your Reference ID is Ready</h2>
          <p>Hello <strong>${fullName}</strong>,</p>
          <p>Your agent account has been approved. Use the Reference ID below to log in.</p>
          <div style="background:#1a1a2e;border:2px solid #e8c55a;border-radius:8px;padding:24px;text-align:center;margin:24px 0;">
            <p style="color:#aaa;font-size:12px;text-transform:uppercase;letter-spacing:2px;margin:0 0 10px;">Your Reference ID</p>
            <p style="color:#e8c55a;font-size:36px;font-weight:800;letter-spacing:6px;margin:0;font-family:monospace;">${referenceId}</p>
          </div>
          <div style="background:#f0f7ff;border-left:4px solid #3b82f6;padding:14px 16px;border-radius:4px;margin-bottom:20px;">
            <p style="margin:0 0 8px;font-size:14px;font-weight:bold;">How to log in:</p>
            <ol style="margin:0;padding-left:18px;font-size:14px;line-height:2;">
              <li>Go to the Nexvora login page</li>
              <li>Select the <strong>Agent</strong> tab</li>
              <li>Enter your email and password</li>
              <li>Enter Reference ID: <strong style="background:#fff3cd;padding:2px 8px;border-radius:3px;">${referenceId}</strong></li>
            </ol>
          </div>
          <p style="color:#666;font-size:13px;">Keep this Reference ID private — you need it every time you log in.</p>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
          <p style="color:#888;font-size:12px;">Nexvora &bull; Automated message</p>
        </div>
      </div>`,
    });
    console.log(`✅ Reference ID email sent to ${to} (${info.messageId})`);
    return true;
  } catch (err) {
    console.error(`❌ Reference ID email FAILED for ${to}:`, err.message);
    throw err;
  }
};

module.exports = { sendRegistrationEmail, sendReferenceIdEmail };