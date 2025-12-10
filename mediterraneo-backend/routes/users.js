const express = require('express');
const { body } = require('express-validator');
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserRole,
  getUserStats
} = require('../controllers/userController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Validaciones
const updateUserValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres.'),
  body('phone')
    .optional()
    .matches(/^\+?[\d\s\-\(\)]{10,}$/)
    .withMessage('Por favor ingresa un número de teléfono válido.'),
  body('address.street')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('La calle es requerida.'),
  body('address.city')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('La ciudad es requerida.')
];

const updateRoleValidation = [
  body('role')
    .isIn(['customer', 'admin', 'staff'])
    .withMessage('Rol no válido.')
];

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas admin
router.get('/', authorize('admin'), getUsers);
router.get('/stats', authorize('admin'), getUserStats);
router.get('/:id', authorize('admin'), getUserById);
router.put('/:id', authorize('admin'), updateUserValidation, updateUser);
router.put('/:id/role', authorize('admin'), updateRoleValidation, updateUserRole);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;