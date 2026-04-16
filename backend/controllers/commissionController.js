const db = require('../config/db');

// ── GET AGENT COMMISSION ─────────────────────────────────────
exports.getMyCommission = async (req, res) => {
  const agent_id = req.user.id;
  try {
    const [rows] = await db.query('SELECT * FROM commissions WHERE agent_id = ?', [agent_id]);
    if (rows.length === 0) return res.json({ total_amount: 0, status: 'pending' });
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET ALL COMMISSIONS (owner) ──────────────────────────────
exports.getAllCommissions = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, u.full_name, u.email, u.reference_id
       FROM commissions c
       JOIN users u ON c.agent_id = u.id
       ORDER BY c.updated_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── MARK AS PAID ─────────────────────────────────────────────
exports.markPaid = async (req, res) => {
  const { agent_id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM commissions WHERE agent_id = ?', [agent_id]);
    if (rows.length === 0) return res.status(404).json({ message: 'No commission record found.' });

    const amount = rows[0].total_amount;

    // Archive to history
    await db.query(
      'INSERT INTO commission_history (agent_id, amount_paid) VALUES (?, ?)',
      [agent_id, amount]
    );

    // Reset commission
    await db.query(
      'UPDATE commissions SET total_amount = 0.00, status = "paid" WHERE agent_id = ?',
      [agent_id]
    );

    return res.json({ message: 'Commission marked as paid and reset.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── COMMISSION HISTORY ───────────────────────────────────────
exports.getCommissionHistory = async (req, res) => {
  const agent_id = req.query.agent_id || req.user.id;
  try {
    const [rows] = await db.query(
      `SELECT ch.*, u.full_name FROM commission_history ch
       JOIN users u ON ch.agent_id = u.id
       WHERE ch.agent_id = ?
       ORDER BY ch.paid_at DESC`,
      [agent_id]
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};
