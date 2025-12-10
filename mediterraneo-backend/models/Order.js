const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'El producto es requerido']
  },
  quantity: {
    type: Number,
    required: [true, 'La cantidad es requerida'],
    min: [1, 'La cantidad debe ser al menos 1'],
    max: [100, 'La cantidad no puede exceder 100']
  },
  price: {
    type: Number,
    required: [true, 'El precio es requerido'],
    min: [0, 'El precio no puede ser negativo']
  },
  subtotal: {
    type: Number,
    min: [0, 'El subtotal no puede ser negativo']
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Las instrucciones especiales no pueden exceder 500 caracteres']
  },
  customization: {
    removeIngredients: [String],
    extraIngredients: [{
      name: String,
      price: Number
    }]
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    index: true
  },
  items: [orderItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'El subtotal no puede ser negativo']
  },
  taxAmount: {
    type: Number,
    required: true,
    min: [0, 'El impuesto no puede ser negativo'],
    default: 0
  },
  shippingFee: {
    type: Number,
    required: true,
    min: [0, 'La tarifa de envío no puede ser negativa'],
    default: 0
  },
  discountAmount: {
    type: Number,
    min: [0, 'El descuento no puede ser negativo'],
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: [0, 'El total no puede ser negativo']
  },
  deliveryAddress: {
    type: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: false },
      zipCode: { type: String, required: true },
      country: { type: String, default: 'España' },
      references: String,
      apartment: String,
      floor: String
    },
    required: [true, 'La dirección de entrega es requerida']
  },
  contactInfo: {
    phone: {
      type: String,
      required: [true, 'El teléfono de contacto es requerido']
    },
    email: {
      type: String,
      required: [true, 'El email de contacto es requerido']
    },
    contactName: String
  },
  deliveryTime: {
    preferred: {
      type: String,
      enum: ['asap', 'schedule'],
      default: 'asap'
    },
    scheduledTime: Date,
    estimatedDelivery: Date,
    actualDelivery: Date
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'confirmed', 'preparing', 'ready', 'on_the_way', 'delivered', 'cancelled', 'refunded'],
      message: 'Estado de orden no válido'
    },
    default: 'pending',
    index: true
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  paymentMethod: {
    type: String,
    enum: {
      values: ['card', 'cash', 'transfer', 'paypal'],
      message: 'Método de pago no válido'
    },
    required: [true, 'El método de pago es requerido']
  },
  paymentStatus: {
    type: String,
    enum: {
      values: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
      message: 'Estado de pago no válido'
    },
    default: 'pending',
    index: true
  },
  paymentInfo: {
    transactionId: String,
    paymentGateway: String,
    paymentDate: Date,
    refundAmount: Number,
    refundDate: Date
  },
  deliveryDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  driverNotes: String,
  customerNotes: String,
  internalNotes: String,
  preparationTime: Number, // en minutos
  rating: {
    score: { type: Number, min: 1, max: 5 },
    comment: String,
    ratedAt: Date
  },
  cancellationReason: {
    reason: String,
    note: String,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelledAt: Date
  },
  promoCode: {
    code: String,
    discount: Number
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compuestos
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'deliveryAddress.city': 1, status: 1 });
orderSchema.index({ createdAt: -1 });

// Virtual para tiempo transcurrido desde la creación
orderSchema.virtual('timeSinceCreated').get(function() {
  return Date.now() - this.createdAt;
});

// Virtual para verificar si puede ser cancelada
orderSchema.virtual('canBeCancelled').get(function() {
  return ['pending', 'confirmed'].includes(this.status);
});

// Virtual para verificar si puede ser calificada
orderSchema.virtual('canBeRated').get(function() {
  return this.status === 'delivered' && !this.rating;
});

// Middleware para calcular totales antes de guardar
orderSchema.pre('save', function(next) {
  // Calcular subtotal de items
  this.items.forEach(item => {
    item.subtotal = item.price * item.quantity;
  });
  
  // Calcular subtotal general
  this.subtotal = this.items.reduce((total, item) => total + item.subtotal, 0);
  
  // Calcular total (subtotal + tax + shipping - discount)
  this.totalAmount = this.subtotal + this.taxAmount + this.shippingFee - this.discountAmount;
  
  // Asegurar que totalAmount no sea negativo
  this.totalAmount = Math.max(0, this.totalAmount);
  
  next();
});

// Middleware para generar número de orden
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Contar órdenes del día
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    
    const dailyCount = await mongoose.model('Order').countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });
    
    this.orderNumber = `ORD-${dateStr}-${(dailyCount + 1).toString().padStart(4, '0')}`;
  }
  
  // Actualizar historial de estados
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
      note: `Cambio automático a ${this.status}`
    });
  }
  
  next();
});

// Método para cancelar orden
orderSchema.methods.cancel = async function(reason, cancelledBy) {
  if (!this.canBeCancelled) {
    throw new Error('Esta orden no puede ser cancelada en su estado actual');
  }
  
  this.status = 'cancelled';
  this.cancellationReason = {
    reason: reason.reason,
    note: reason.note,
    cancelledBy: cancelledBy,
    cancelledAt: new Date()
  };
  
  this.statusHistory.push({
    status: 'cancelled',
    timestamp: new Date(),
    note: `Orden cancelada: ${reason.reason}`,
    changedBy: cancelledBy
  });
  
  return this.save();
};

// Método para actualizar estado
orderSchema.methods.updateStatus = async function(newStatus, note, changedBy) {
  this.status = newStatus;
  
  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    note: note || `Cambio a ${newStatus}`,
    changedBy: changedBy
  });
  
  return this.save();
};

// Static method para órdenes pendientes
orderSchema.statics.findPending = function() {
  return this.find({ 
    status: { $in: ['pending', 'confirmed', 'preparing'] } 
  });
};

// Static method para estadísticas
orderSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
        averageOrderValue: { $avg: '$totalAmount' }
      }
    }
  ]);
  
  return stats[0] || { totalOrders: 0, totalRevenue: 0, averageOrderValue: 0 };
};

module.exports = mongoose.model('Order', orderSchema);