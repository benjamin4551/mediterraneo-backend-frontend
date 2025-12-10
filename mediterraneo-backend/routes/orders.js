const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getUserOrders,
  getOrderStats
} = require('../controllers/ordersController');
const { auth, authorize, checkOwnershipOrAdmin } = require('../middleware/auth');
const Order = require('../models/Order');

const router = express.Router();

// Validaciones
const createOrderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('La orden debe contener al menos un producto.'),
  body('items.*.product')
    .isMongoId()
    .withMessage('ID de producto no válido.'),
  body('items.*.quantity')
    .isInt({ min: 1, max: 100 })
    .withMessage('La cantidad debe ser un número entre 1 y 100.'),
  body('deliveryAddress.street')
    .notEmpty()
    .withMessage('La calle es requerida.'),
  body('deliveryAddress.city')
    .notEmpty()
    .withMessage('La ciudad es requerida.'),
  body('deliveryAddress.zipCode')
    .notEmpty()
    .withMessage('El código postal es requerido.'),
  body('contactInfo.phone')
    .notEmpty()
    .withMessage('El teléfono de contacto es requerido.'),
  body('paymentMethod')
    .isIn(['card', 'cash', 'transfer', 'paypal'])
    .withMessage('Método de pago no válido.')
];

const updateOrderStatusValidation = [
  body('status')
    .isIn(['pending', 'confirmed', 'preparing', 'ready', 'on_the_way', 'delivered', 'cancelled'])
    .withMessage('Estado de orden no válido.'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La nota no puede exceder 500 caracteres.')
];

// Rutas públicas (algunas podrían ser privadas según requerimientos)
router.post('/', createOrderValidation, createOrder);

// Rutas protegidas
router.get('/my-orders', auth, getUserOrders);
router.get('/stats', auth, authorize('admin'), getOrderStats);
router.get('/:id', auth, checkOwnershipOrAdmin(Order), getOrderById);
router.put('/:id/status', auth, authorize('admin', 'staff'), updateOrderStatusValidation, updateOrderStatus);
router.put('/:id/cancel', auth, checkOwnershipOrAdmin(Order), cancelOrder);

// Ruta admin para obtener todas las órdenes
router.get('/', auth, authorize('admin', 'staff'), getOrders);

module.exports = router;