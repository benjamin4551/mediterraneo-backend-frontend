const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Middleware para verificar token JWT
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Acceso denegado. No se proporcionó token.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Token no válido. Usuario no encontrado.' 
      });
    }

    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        message: 'Cuenta desactivada. Contacta al administrador.' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Error en middleware de autenticación:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token no válido.' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token expirado.' 
      });
    }

    res.status(500).json({ 
      success: false,
      message: 'Error del servidor en autenticación.' 
    });
  }
};

// Middleware para autorizar roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `El rol ${req.user.role} no tiene permisos para acceder a este recurso.`
      });
    }
    next();
  };
};

// Middleware para verificar propiedad o admin
const checkOwnershipOrAdmin = (model, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      const resource = await model.findById(req.params[paramName]);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Recurso no encontrado.'
        });
      }

      // Si el usuario es admin, permitir acceso
      if (req.user.role === 'admin') {
        return next();
      }

      // Verificar si el usuario es el propietario del recurso
      let isOwner = false;
      
      if (model.modelName === 'User') {
        isOwner = resource._id.toString() === req.user._id.toString();
      } else if (model.modelName === 'Order') {
        isOwner = resource.customer.toString() === req.user._id.toString();
      } else if (model.modelName === 'Product') {
        isOwner = resource.createdBy.toString() === req.user._id.toString();
      }

      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'No tienes permisos para acceder a este recurso.'
        });
      }

      next();
    } catch (error) {
      console.error('Error en middleware de propiedad:', error);
      res.status(500).json({
        success: false,
        message: 'Error del servidor al verificar permisos.'
      });
    }
  };
};

module.exports = {
  auth,
  authorize,
  checkOwnershipOrAdmin
};