const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/user');
const { validationResult } = require('express-validator');

// @desc    Crear nueva orden
// @route   POST /api/orders
// @access  Public (en realidad debería ser Private, pero lo dejamos público para demo)
const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const {
      items,
      deliveryAddress,
      contactInfo,
      deliveryTime,
      paymentMethod,
      customerNotes,
      promoCode
    } = req.body;

    // Calcular totales y verificar stock
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Producto no encontrado: ${item.product}`
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Producto no disponible: ${product.name}`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemTotal,
        specialInstructions: item.specialInstructions
      });
    }

    // Calcular impuestos (21% IVA)
    const taxAmount = subtotal * 0.21;
    
    // Calcular envío (gratis para pedidos > €30)
    const shippingFee = subtotal > 30 ? 0 : 2.70;
    
    // Aplicar descuento por promo code (ejemplo simple)
    let discountAmount = 0;
    if (promoCode === 'MEDITERRA10') {
      discountAmount = subtotal * 0.10; // 10% de descuento
    }

    const totalAmount = subtotal + taxAmount + shippingFee - discountAmount;

    // Buscar o crear usuario basado en el email
    let customer = await User.findOne({ email: contactInfo.email });
    if (!customer) {
      customer = await User.create({
        name: contactInfo.contactName || 'Cliente',
        email: contactInfo.email,
        phone: contactInfo.phone,
        password: 'tempPassword123', // En un caso real, se enviaría un email para establecer contraseña
        role: 'customer'
      });
    }

    // Crear la orden
    const order = await Order.create({
      customer: customer._id,
      items: orderItems,
      subtotal,
      taxAmount,
      shippingFee,
      discountAmount,
      totalAmount,
      deliveryAddress,
      contactInfo,
      deliveryTime: deliveryTime || { preferred: 'asap' },
      paymentMethod,
      customerNotes,
      promoCode: promoCode ? { code: promoCode, discount: discountAmount } : undefined
    });

    // Actualizar stock de productos
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity, salesCount: item.quantity } }
      );
    }

    // Popular la orden para la respuesta
    await order.populate('items.product', 'name category images');
    await order.populate('customer', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Orden creada exitosamente',
      data: { order }
    });

  } catch (error) {
    console.error('Error creando orden:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al crear orden',
      error: error.message
    });
  }
};

// @desc    Obtener todas las órdenes (admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      customer,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construir filtro
    let filter = {};

    if (status) {
      filter.status = status;
    }

    if (customer) {
      filter.customer = customer;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Opciones de sort
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Ejecutar consulta
    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('items.product', 'name category images price')
      .populate('deliveryDriver', 'name phone')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalOrders: total,
          hasNext: page < Math.ceil(total / parseInt(limit)),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo órdenes:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener órdenes',
      error: error.message
    });
  }
};

// @desc    Obtener orden por ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone address')
      .populate('items.product', 'name category images price description')
      .populate('deliveryDriver', 'name phone')
      .populate('statusHistory.changedBy', 'name');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    res.json({
      success: true,
      data: { order }
    });

  } catch (error) {
    console.error('Error obteniendo orden:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener orden',
      error: error.message
    });
  }
};

// @desc    Obtener órdenes del usuario
// @route   GET /api/orders/my-orders
// @access  Private
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    let filter = { customer: req.user._id };
    if (status) {
      filter.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.find(filter)
      .populate('items.product', 'name category images')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalOrders: total
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo órdenes del usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener órdenes',
      error: error.message
    });
  }
};

// @desc    Actualizar estado de orden
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { status, note } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Actualizar estado
    await order.updateStatus(status, note, req.user._id);

    // Si la orden es entregada, actualizar fecha de entrega real
    if (status === 'delivered') {
      order.deliveryTime.actualDelivery = new Date();
      await order.save();
    }

    // Re-popular para respuesta
    await order.populate('customer', 'name email phone');
    await order.populate('items.product', 'name category');

    res.json({
      success: true,
      message: `Estado de orden actualizado a ${status}`,
      data: { order }
    });

  } catch (error) {
    console.error('Error actualizando estado de orden:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al actualizar estado',
      error: error.message
    });
  }
};

// @desc    Cancelar orden
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const { reason, note } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Cancelar orden
    await order.cancel({ reason, note }, req.user._id);

    // Restaurar stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } }
      );
    }

    res.json({
      success: true,
      message: 'Orden cancelada exitosamente',
      data: { order }
    });

  } catch (error) {
    console.error('Error cancelando orden:', error);
    if (error.message.includes('no puede ser cancelada')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al cancelar orden',
      error: error.message
    });
  }
};

// @desc    Obtener estadísticas de órdenes
// @route   GET /api/orders/stats
// @access  Private/Admin
const getOrderStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {};
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }

    const stats = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' },
          pendingOrders: {
            $sum: { $cond: [{ $in: ['$status', ['pending', 'confirmed']] }, 1, 0] }
          },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    // Estadísticas por status
    const statusStats = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      }
    ]);

    // Órdenes recientes
    const recentOrders = await Order.find(matchStage)
      .populate('customer', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber status totalAmount createdAt');

    const result = {
      overview: stats[0] || {
        totalOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        pendingOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0
      },
      byStatus: statusStats,
      recentOrders
    };

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener estadísticas',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getUserOrders,
  getOrderStats
};