const express = require('express');
const router = express.Router();
const { createProduct, getProducts, getProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', authenticate, getProducts);
router.get('/:id', authenticate, getProduct);
router.post('/', authenticate, authorize('owner', 'admin'), upload.single('image'), createProduct);
router.put('/:id', authenticate, authorize('owner', 'admin'), upload.single('image'), updateProduct);
router.delete('/:id', authenticate, authorize('owner', 'admin'), deleteProduct);

module.exports = router;
