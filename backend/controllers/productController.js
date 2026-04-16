const db = require('../config/db');
const cloudinary = require('cloudinary').v2;

// ── CREATE PRODUCT ───────────────────────────────────────────
exports.createProduct = async (req, res) => {
  const { name, product_code, price, commission_percentage } = req.body;
  const owner_id = req.user.id;
  // Cloudinary returns full URL in req.file.path
  const image = req.file ? req.file.path : null;

  if (!name || !product_code || !price || !commission_percentage) {
    return res.status(400).json({ message: 'All product fields are required.' });
  }

  try {
    const [dup] = await db.query('SELECT id FROM products WHERE product_code = ?', [product_code]);
    if (dup.length > 0) {
      return res.status(409).json({ message: 'Product code already exists.' });
    }

    const [result] = await db.query(
      'INSERT INTO products (name, product_code, price, commission_percentage, image, owner_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, product_code, price, commission_percentage, image, owner_id]
    );

    return res.status(201).json({ message: 'Product created.', id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET ALL PRODUCTS ─────────────────────────────────────────
exports.getProducts = async (req, res) => {
  try {
    let query = 'SELECT p.*, u.full_name as owner_name FROM products p JOIN users u ON p.owner_id = u.id';
    const params = [];

    if (req.user.role === 'owner') {
      query += ' WHERE p.owner_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY p.created_at DESC';
    const [rows] = await db.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── GET SINGLE PRODUCT ───────────────────────────────────────
exports.getProduct = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found.' });
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── UPDATE PRODUCT ───────────────────────────────────────────
exports.updateProduct = async (req, res) => {
  const { name, product_code, price, commission_percentage } = req.body;
  const { id } = req.params;

  try {
    const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Product not found.' });

    if (existing[0].owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    let image = existing[0].image;

    if (req.file) {
      // Delete old image from Cloudinary if it exists
      if (image) {
        try {
          // Extract public_id from URL
          const parts = image.split('/');
          const filename = parts[parts.length - 1].split('.')[0];
          const folder = parts[parts.length - 2];
          await cloudinary.uploader.destroy(`${folder}/${filename}`);
        } catch (e) {
          console.error('Cloudinary delete error:', e.message);
        }
      }
      image = req.file.path; // new Cloudinary URL
    }

    await db.query(
      'UPDATE products SET name=?, product_code=?, price=?, commission_percentage=?, image=? WHERE id=?',
      [name, product_code, price, commission_percentage, image, id]
    );

    return res.json({ message: 'Product updated.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// ── DELETE PRODUCT ───────────────────────────────────────────
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Product not found.' });

    if (existing[0].owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    // Delete from Cloudinary
    if (existing[0].image) {
      try {
        const parts = existing[0].image.split('/');
        const filename = parts[parts.length - 1].split('.')[0];
        const folder = parts[parts.length - 2];
        await cloudinary.uploader.destroy(`${folder}/${filename}`);
      } catch (e) {
        console.error('Cloudinary delete error:', e.message);
      }
    }

    await db.query('DELETE FROM products WHERE id = ?', [id]);
    return res.json({ message: 'Product deleted.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};