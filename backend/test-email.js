/**
 * Nexvora Email Test Script
 * Run: node test-email.js
 * from inside the backend/ folder
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

const testEmail = process.argv[2] || process.env.SMTP_USER;

console.log('\n=== Nexvora Email Test ===');
console.log(`SMTP Host : ${process.env.SMTP_HOST}`);
console.log(`SMTP Port : ${process.env.SMTP_PORT}`);
console.log(`SMTP User : ${process.env.SMTP_USER}`);
console.log(`SMTP Pass : ${process.env.SMTP_PASS ? '✅ Set (' + process.env.SMTP_PASS.length + ' chars)' : '❌ NOT SET'}`);
console.log(`Sending test to: ${testEmail}`);
console.log('');

if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your_email@gmail.com') {
  console.error('❌ SMTP_USER is not configured in .env');
  console.error('   Open backend/.env and fill in your real Gmail address and App Password');
  process.exit(1);
}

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

async function run() {
  // Step 1: Verify connection
  console.log('Step 1: Verifying SMTP connection...');
  try {
    await transporter.verify();
    console.log('✅ SMTP connection successful!\n');
  } catch (err) {
    console.error('❌ SMTP connection FAILED:', err.message);
    console.error('\nFix options:');
    console.error('  • Gmail: Enable 2FA, then create an App Password at https://myaccount.google.com/apppasswords');
    console.error('  • Make sure SMTP_USER and SMTP_PASS in .env are correct');
    console.error('  • Try SMTP_PORT=465 with SMTP_HOST=smtp.gmail.com\n');
    process.exit(1);
  }

  // Step 2: Send test email
  console.log(`Step 2: Sending test email to ${testEmail}...`);
  try {
    const info = await transporter.sendMail({
      from: `"Nexvora Test" <${process.env.SMTP_USER}>`,
      to: testEmail,
      subject: 'Nexvora Email Test – Working!',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:30px;">
          <h2 style="color:#e8c55a;">✅ Nexvora Email is Working!</h2>
          <p>This confirms your email configuration is set up correctly.</p>
          <p>Reference ID emails will now be delivered to agents automatically.</p>
          <hr>
          <p style="color:#888;font-size:12px;">Sent from Nexvora test script</p>
        </div>
      `,
    });
    console.log(`✅ Test email sent! Message ID: ${info.messageId}`);
    console.log('\n🎉 Email is working. Restart your backend server and try assigning a Reference ID.\n');
  } catch (err) {
    console.error('❌ Send failed:', err.message);
    process.exit(1);
  }
}

run();