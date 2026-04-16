const db = require('../config/db');
const { sendReferenceIdEmail } = require('../config/email');

// ── ASSIGN REFERENCE ID (owner) ─────────────────────────────
// Owner assigns a Ref ID directly — no agent form required.
// The agent is emailed their Reference ID automatically.
exports.assignReferenceId = async (req, res) => {
  const { agent_id, reference_id } = req.body;

  if (!agent_id || !reference_id) {
    return res.status(400).json({ message: 'Agent ID and Reference ID are required.' });
  }

  try {
    // Check uniqueness
    const [dup] = await db.query('SELECT id FROM users WHERE reference_id = ?', [reference_id]);
    if (dup.length > 0) {
      return res.status(409).json({ message: 'Reference ID already in use.' });
    }

    // Fetch agent details for email
    const [agents] = await db.query(
      'SELECT id, full_name, email FROM users WHERE id = ? AND role = "agent"',
      [agent_id]
    );
    if (agents.length === 0) {
      return res.status(404).json({ message: 'Agent not found.' });
    }
    const agent = agents[0];

    // Assign reference ID and approve agent
    await db.query(
      'UPDATE users SET reference_id = ?, is_approved = 1 WHERE id = ? AND role = "agent"',
      [reference_id, agent_id]
    );

    // Send Reference ID email to agent
    await sendReferenceIdEmail(agent.email, agent.full_name, reference_id);

    return res.json({
      message: `Reference ID assigned. Email sent to ${agent.email}.`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET ALL AGENTS ───────────────────────────────────────────
exports.getAllAgents = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.full_name, u.email, u.reference_id, u.is_approved, u.created_at,
              COUNT(DISTINCT s.id) as total_sales,
              COUNT(DISTINCT s.customer_name) as total_customers,
              COALESCE(c.total_amount, 0) as commission_total,
              c.status as commission_status
       FROM users u
       LEFT JOIN sales s ON u.id = s.agent_id
       LEFT JOIN commissions c ON u.id = c.agent_id
       WHERE u.role = 'agent'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET ALL USERS (admin) ────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, full_name, email, role, reference_id, is_approved, created_at FROM users ORDER BY created_at DESC'
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── DELETE USER (admin) ──────────────────────────────────────
exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM users WHERE id = ? AND role != "admin"', [id]);
    return res.json({ message: 'User deleted.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};