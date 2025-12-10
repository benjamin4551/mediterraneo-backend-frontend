const express = require('express');
const {
  getSales,
  getSaleById,
  getSalesStats,
  getSalesByCategory,
  getSalesByPeriod,
  createSale
} = require('../controllers/saleController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Nota: permitir creación de ventas públicas (clientes online) mediante POST /
// Protegemos las rutas de lectura estadísticas y detalle para admin/staff
router.get('/', auth, authorize('admin', 'staff'), getSales);
router.get('/stats', auth, authorize('admin', 'staff'), getSalesStats);
router.get('/by-category', auth, authorize('admin', 'staff'), getSalesByCategory);
router.get('/by-period', auth, authorize('admin', 'staff'), getSalesByPeriod);
router.get('/:id', auth, authorize('admin', 'staff'), getSaleById);

// POST /api/sales -> pública (clientes) / createSale manejará req.user opcionalmente
router.post('/', createSale);

module.exports = router;