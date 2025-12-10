const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  saleNumber: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: false
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  products: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  taxAmount: {
    type: Number,
    required: true,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  shippingFee: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'cash', 'transfer', 'paypal'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  saleType: {
    type: String,
    enum: ['online', 'in_store', 'phone'],
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String,
  refundData: {
    refundAmount: Number,
    refundReason: String,
    refundDate: Date,
    refundedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  metadata: {
    device: String,
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para consultas frecuentes
saleSchema.index({ createdAt: -1 });
saleSchema.index({ customer: 1, createdAt: -1 });
saleSchema.index({ saleType: 1, createdAt: -1 });
saleSchema.index({ paymentStatus: 1 });
saleSchema.index({ 'products.product': 1 });

// Virtual para calcular comisión (ejemplo)
saleSchema.virtual('commission').get(function() {
  // 5% de comisión para ventas online
  if (this.saleType === 'online') {
    return this.totalAmount * 0.05;
  }
  return 0;
});

// Middleware para generar número de venta
saleSchema.pre('save', async function(next) {
  if (this.isNew && !this.saleNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    
    const dailyCount = await mongoose.model('Sale').countDocuments({
      createdAt: { 
        $gte: new Date(today.setHours(0, 0, 0, 0)),
        $lte: new Date(today.setHours(23, 59, 59, 999))
      }
    });
    
    this.saleNumber = `SALE-${dateStr}-${(dailyCount + 1).toString().padStart(4, '0')}`;
  }
  next();
});

// Middleware para calcular totales
saleSchema.pre('save', function(next) {
  // Calcular subtotal de productos
  this.products.forEach(product => {
    product.subtotal = product.price * product.quantity;
  });
  
  // Calcular subtotal general
  this.subtotal = this.products.reduce((total, product) => total + product.subtotal, 0);
  
  // Calcular total
  this.totalAmount = this.subtotal + this.taxAmount + this.shippingFee - this.discountAmount;
  
  next();
});

// Static method para estadísticas de ventas
saleSchema.statics.getSalesStats = async function(startDate, endDate) {
  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalSales: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
        averageSale: { $avg: '$totalAmount' },
        totalProductsSold: { $sum: { $size: '$products' } }
      }
    }
  ]);

  return stats[0] || { totalSales: 0, totalRevenue: 0, averageSale: 0, totalProductsSold: 0 };
};

// Static method para ventas por categoría
saleSchema.statics.getSalesByCategory = async function(startDate, endDate) {
  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  return await this.aggregate([
    { $match: matchStage },
    { $unwind: '$products' },
    {
      $lookup: {
        from: 'products',
        localField: 'products.product',
        foreignField: '_id',
        as: 'productInfo'
      }
    },
    { $unwind: '$productInfo' },
    {
      $group: {
        _id: '$productInfo.category',
        totalSales: { $sum: '$products.quantity' },
        totalRevenue: { $sum: '$products.subtotal' },
        averagePrice: { $avg: '$products.price' }
      }
    },
    { $sort: { totalRevenue: -1 } }
  ]);
};

module.exports = mongoose.model('Sale', saleSchema);