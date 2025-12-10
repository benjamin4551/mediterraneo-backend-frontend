const express = require('express');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/user');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getOnSaleProducts,
  searchProducts,
  getCategories
} = require('../controllers/productsController');
const { auth, authorize } = require('../middleware/auth');
const { uploadProductImages, handleUploadErrors } = require('../middleware/upload');

const router = express.Router();

// Validaciones
const createProductValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres.'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('La descripción debe tener entre 10 y 1000 caracteres.'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo.'),
  body('category')
    .isIn(['Platos Principales', 'Entradas', 'Postres', 'Bebidas', 'Acompañamientos', 'Especialidades'])
    .withMessage('Categoría no válida.'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('El stock debe ser un número entero positivo.')
];

const updateProductValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('La descripción debe tener entre 10 y 1000 caracteres.'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo.'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('El stock debe ser un número entero positivo.')
];

// Middleware de autenticación opcional para productos
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // Si hay error en el token, continuar sin autenticación
    next();
  }
};

// Rutas públicas
router.get('/', optionalAuth, getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/on-sale', getOnSaleProducts);
router.get('/search/:query', searchProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

// Rutas protegidas (solo admin)
router.post(
  '/',
  auth,
  authorize('admin'),
  uploadProductImages,
  handleUploadErrors,
  createProductValidation,
  createProduct
);

router.put(
  '/:id',
  auth,
  authorize('admin'),
  uploadProductImages,
  handleUploadErrors,
  updateProductValidation,
  updateProduct
);

router.delete('/:id', auth, authorize('admin'), deleteProduct);

module.exports = router;