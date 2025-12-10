const Sale = require('../models/Sale');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// @desc    Obtener todas las ventas
// @route   GET /api/sales
// @access  Private/Admin
const getSales = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      startDate,
      endDate,
      saleType,
      paymentStatus,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construir filtro
    let filter = {};

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    if (saleType) {
      filter.saleType = saleType;
    }

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    // Opciones de sort
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Ejecutar consulta
    const sales = await Sale.find(filter)
      .populate('customer', 'name email phone')
      .populate('products.product', 'name category')
      .populate('seller', 'name')
      .populate('order', 'orderNumber status')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Sale.countDocuments(filter);

    res.json({
      success: true,
      data: {
        sales,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalSales: total,
          hasNext: page < Math.ceil(total / parseInt(limit)),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo ventas:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener ventas',
      error: error.message
    });
  }
};

// @desc    Obtener venta por ID
// @route   GET /api/sales/:id
// @access  Private/Admin
const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('customer', 'name email phone address')
      .populate('products.product', 'name category price images')
      .populate('seller', 'name email')
      .populate('order', 'orderNumber status deliveryAddress');

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
    }

    res.json({
      success: true,
      data: { sale }
    });

  } catch (error) {
    console.error('Error obteniendo venta:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener venta',
      error: error.message
    });
  }
};

// @desc    Crear venta manual (para ventas en tienda)
// @route   POST /api/sales
// @access  Private/Staff
const createSale = async (req, res) => {
  try {
    // debug: createSale called - body
    // console.log('createSale called - body:', JSON.stringify(req.body));
    const {
      customer,
      products,
      saleType = 'in_store',
      paymentMethod,
      notes
    } = req.body;

    // Calcular totales
    let subtotal = 0;
    const saleProducts = [];

    for (const item of products) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Producto no encontrado: ${item.product}`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para ${product.name}`
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      saleProducts.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemTotal
      });
    }

    // console.log('createSale - prepared saleProducts:', JSON.stringify(saleProducts));

    // Calcular impuestos y total
    const taxAmount = subtotal * 0.21;
    const totalAmount = subtotal + taxAmount;

    // Determinar estado de pago y seller (req.user puede ser opcional para pedidos online)
    const sellerId = req.user ? req.user._id : null;
    const paymentStatus = req.user ? 'completed' : 'pending';

    // Si viene información de delivery/contacto, crear una Order asociada (para seguimiento)
    let orderDoc = null;
    try {
      const deliveryInfo = req.body.deliveryInfo || {};
      const contactInfo = req.body.contactInfo || (typeof customer === 'object' ? customer : {});

      const orderPayload = {
        customer: req.user ? req.user._id : undefined,
        items: saleProducts.map(p => ({ product: p.product, quantity: p.quantity, price: p.price, subtotal: p.subtotal })),
        subtotal,
        taxAmount,
        shippingFee: 0,
        discountAmount: 0,
        totalAmount,
        deliveryAddress: {
          street: deliveryInfo.street || deliveryInfo.address || '',
          city: deliveryInfo.city || '',
          state: deliveryInfo.state || '',
          zipCode: deliveryInfo.zipCode || deliveryInfo.postal || '' ,
          references: deliveryInfo.references || ''
        },
        contactInfo: {
          phone: contactInfo.phone || deliveryInfo.phone || '',
          email: contactInfo.email || '',
          contactName: contactInfo.name || contactInfo.contactName || ''
        },
        paymentMethod: paymentMethod,
        paymentStatus: paymentStatus
      };

      // console.log('createSale - orderPayload:', JSON.stringify(orderPayload));

      // Solo crear Order si hay datos de delivery mínimos (street, city, zipCode) o contacto
      if (orderPayload.deliveryAddress.street || orderPayload.contactInfo.phone || orderPayload.contactInfo.email) {
        orderDoc = await Order.create(orderPayload);
      }
    } catch (ordErr) {
      console.warn('No se pudo crear Order asociado:', ordErr.message);
      orderDoc = null;
    }

    // Crear la venta (asociando order si existe)
    const salePayload = {
      // Allow client to provide saleNumber, otherwise generate server-side
      saleNumber: req.body.saleNumber || undefined,
      customer: req.user ? req.user._id : undefined,
      order: orderDoc ? orderDoc._id : undefined,
      products: saleProducts,
      subtotal,
      taxAmount,
      totalAmount,
      saleType,
      paymentMethod,
      paymentStatus,
      seller: sellerId,
      notes,
      metadata: {
        device: req.headers['user-agent'],
        ipAddress: req.ip
      }
    };

    // If saleNumber not provided by client, generate one now (pre-validation)
    if (!salePayload.saleNumber) {
      const today = new Date();
      const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
      const startOfDay = new Date(); startOfDay.setHours(0,0,0,0);
      const endOfDay = new Date(); endOfDay.setHours(23,59,59,999);
      const dailyCount = await Sale.countDocuments({
        createdAt: { $gte: startOfDay, $lte: endOfDay }
      });
      salePayload.saleNumber = `SALE-${dateStr}-${(dailyCount + 1).toString().padStart(4, '0')}`;
    }

    // debug logs removed
    // console.log('Creating Sale - req.body.saleNumber:', req.body && req.body.saleNumber);
    // console.log('Creating Sale - salePayload.saleNumber:', salePayload.saleNumber);
    // console.log('createSale - salePayload (before create):', JSON.stringify(salePayload));

    const sale = await Sale.create(salePayload);
    // console.log('createSale - Sale created:', sale._id, sale.saleNumber);

    // Actualizar stock
    for (const item of products) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity, salesCount: item.quantity } }
      );
    }

    await sale.populate('customer', 'name email');
    await sale.populate('products.product', 'name category');

    res.status(201).json({
      success: true,
      message: 'Venta registrada exitosamente',
      data: { sale }
    });

  } catch (error) {
    console.error('Error creando venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al crear venta',
      error: error.message
    });
  }
};

// @desc    Obtener estadísticas de ventas
// @route   GET /api/sales/stats
// @access  Private/Admin
const getSalesStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const stats = await Sale.getSalesStats(startDate, endDate);

    // Ventas por día (últimos 7 días)
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const dailySales = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: last7Days }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          averageSale: { $avg: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Métodos de pago más populares
    const paymentMethods = await Sale.aggregate([
      {
        $match: startDate || endDate ? {
          createdAt: {
            ...(startDate && { $gte: new Date(startDate) }),
            ...(endDate && { $lte: new Date(endDate) })
          }
        } : {}
      },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats,
        dailySales,
        paymentMethods
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas de ventas:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener estadísticas',
      error: error.message
    });
  }
};

// @desc    Obtener ventas por categoría
// @route   GET /api/sales/by-category
// @access  Private/Admin
const getSalesByCategory = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const salesByCategory = await Sale.getSalesByCategory(startDate, endDate);

    res.json({
      success: true,
      data: salesByCategory
    });

  } catch (error) {
    console.error('Error obteniendo ventas por categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener ventas por categoría',
      error: error.message
    });
  }
};

// @desc    Obtener ventas por período
// @route   GET /api/sales/by-period
// @access  Private/Admin
const getSalesByPeriod = async (req, res) => {
  try {
    const { period = 'monthly', year = new Date().getFullYear() } = req.query;

    let groupFormat, matchYear;

    switch (period) {
      case 'daily':
        groupFormat = '%Y-%m-%d';
        matchYear = parseInt(year);
        break;
      case 'monthly':
        groupFormat = '%Y-%m';
        matchYear = parseInt(year);
        break;
      case 'yearly':
        groupFormat = '%Y';
        matchYear = { $gte: parseInt(year) - 5 }; // Últimos 5 años
        break;
      default:
        groupFormat = '%Y-%m';
        matchYear = parseInt(year);
    }

    const salesByPeriod = await Sale.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: groupFormat, date: '$createdAt' }
          },
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          averageSale: { $avg: '$totalAmount' },
          totalProducts: { $sum: { $size: '$products' } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: salesByPeriod
    });

  } catch (error) {
    console.error('Error obteniendo ventas por período:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener ventas por período',
      error: error.message
    });
  }
};

module.exports = {
  getSales,
  getSaleById,
  createSale,
  getSalesStats,
  getSalesByCategory,
  getSalesByPeriod
};
// (debug endpoint removed)