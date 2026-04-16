const db = require('../config/db');

// ── RECORD SALE ──────────────────────────────────────────────
exports.recordSale = async (req, res) => {
  const agent_id = req.user.id;
  const { product_id, customer_name, customer_phone, amount } = req.body;

  if (!product_id || !amount) {
    return res.status(400).json({ message: 'Product and amount are required.' });
  }

  try {
    // Get product commission %
    const [products] = await db.query('SELECT * FROM products WHERE id = ?', [product_id]);
    if (products.length === 0) return res.status(404).json({ message: 'Product not found.' });

    const product = products[0];
    const commission_earned = ((product.commission_percentage / 100) * Number(amount)).toFixed(2);

    // Count agent's existing customers to auto-name
    let finalCustomerName = customer_name;
    if (!finalCustomerName || finalCustomerName.trim() === '') {
      const [countRows] = await db.query(
        'SELECT COUNT(*) as cnt FROM sales WHERE agent_id = ? AND customer_name LIKE "Customer %"',
        [agent_id]
      );
      finalCustomerName = `Customer ${Number(countRows[0].cnt) + 1}`;
    }

    const [result] = await db.query(
      'INSERT INTO sales (agent_id, product_id, customer_name, customer_phone, amount, commission_earned) VALUES (?,?,?,?,?,?)',
      [agent_id, product_id, finalCustomerName, customer_phone || null, amount, commission_earned]
    );

    // Update commission total
    await db.query(
      `INSERT INTO commissions (agent_id, total_amount, status) VALUES (?, ?, 'pending')
       ON DUPLICATE KEY UPDATE total_amount = total_amount + VALUES(total_amount)`,
      [agent_id, commission_earned]
    );

    return res.status(201).json({ message: 'Sale recorded.', commission_earned, sale_id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET AGENT SALES ──────────────────────────────────────────
exports.getAgentSales = async (req, res) => {
  const agent_id = req.user.role === 'agent' ? req.user.id : req.params.agentId;
  try {
    const [rows] = await db.query(
      `SELECT s.*, p.name as product_name, p.product_code
       FROM sales s
       JOIN products p ON s.product_id = p.id
       WHERE s.agent_id = ?
       ORDER BY s.created_at DESC`,
      [agent_id]
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET ALL SALES (owner/admin) ──────────────────────────────
exports.getAllSales = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, p.name as product_name, p.product_code, u.full_name as agent_name
       FROM sales s
       JOIN products p ON s.product_id = p.id
       JOIN users u ON s.agent_id = u.id
       ORDER BY s.created_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── SALES SUMMARY PER AGENT ──────────────────────────────────
exports.getSalesSummary = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
         u.id, u.full_name, u.reference_id,
         COUNT(DISTINCT s.customer_name) as total_customers,
         COUNT(s.id) as total_sales,
         COALESCE(SUM(s.amount), 0) as total_revenue,
         COALESCE(c.total_amount, 0) as commission_total,
         c.status as commission_status
       FROM users u
       LEFT JOIN sales s ON u.id = s.agent_id
       LEFT JOIN commissions c ON u.id = c.agent_id
       WHERE u.role = 'agent'
       GROUP BY u.id`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};
