const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { sendRegistrationEmail } = require('../config/email');
require('dotenv').config();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ── REGISTER ────────────────────────────────────────────────
exports.register = async (req, res) => {
  const { full_name, email, password, role, owner_code } = req.body;

  if (!full_name || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  // Validate role
  if (!['owner', 'agent'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role selected.' });
  }

  // Owner code check
  if (role === 'owner') {
    if (!owner_code || owner_code !== process.env.OWNER_CODE) {
      return res.status(403).json({ message: 'Invalid registration code for Shop Owner.' });
    }
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const isApproved = role === 'owner' ? 1 : 0;

    const [result] = await db.query(
      'INSERT INTO users (full_name, email, password, role, is_approved) VALUES (?, ?, ?, ?, ?)',
      [full_name, email, hashed, role, isApproved]
    );

    // Initialise commission record for agents
    if (role === 'agent') {
      await db.query('INSERT INTO commissions (agent_id, total_amount, status) VALUES (?, 0.00, "pending")', [result.insertId]);
    }

    await sendRegistrationEmail(email, full_name, role);

    return res.status(201).json({ message: 'Registration successful. Please log in.' });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ── LOGIN ────────────────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password, role, owner_code, reference_id } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ message: 'Email, password and role are required.' });
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ? AND role = ?', [email, role]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = rows[0];

    // Owner code
    if (role === 'owner') {
      if (!owner_code || owner_code !== process.env.OWNER_CODE) {
        return res.status(403).json({ message: 'Invalid shop owner code.' });
      }
    }

    // Agent reference ID
    if (role === 'agent') {
      if (!reference_id || reference_id.trim() !== (user.reference_id || '').trim()) {
        return res.status(403).json({ message: 'Invalid Reference ID.' });
      }
      if (!user.is_approved) {
        return res.status(403).json({ message: 'Your account is pending approval. Please wait for your Reference ID.' });
      }
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = generateToken(user);

    return res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        reference_id: user.reference_id,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ── PROFILE ─────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, full_name, email, role, reference_id, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};
