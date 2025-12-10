const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre del producto es requerido'],
    trim: true,
    maxlength: [100, 'El nombre no puede tener más de 100 caracteres'],
    index: true
  },
  description: {
    type: String,
    required: [true, 'La descripción es requerida'],
    maxlength: [1000, 'La descripción no puede tener más de 1000 caracteres']
  },
  shortDescription: {
    type: String,
    maxlength: [200, 'La descripción corta no puede tener más de 200 caracteres']
  },
  price: {
    type: Number,
    required: [true, 'El precio es requerido'],
    min: [0, 'El precio no puede ser negativo'],
    set: v => Math.round(v * 100) / 100 // Redondear a 2 decimales
  },
  originalPrice: {
    type: Number,
    min: [0, 'El precio original no puede ser negativo']
  },
  category: {
    type: String,
    required: [true, 'La categoría es requerida'],
    enum: {
      values: ['Platos Principales', 'Entradas', 'Postres', 'Bebidas', 'Acompañamientos', 'Especialidades'],
      message: 'Categoría no válida'
    },
    index: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  stock: {
    type: Number,
    required: [true, 'El stock es requerido'],
    min: [0, 'El stock no puede ser negativo'],
    default: 0
  },
  lowStockAlert: {
    type: Number,
    default: 5
  },
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
  }],
  preparationTime: {
    type: Number,
    default: 30,
    min: [0, 'El tiempo de preparación no puede ser negativo']
  },
  calories: {
    type: Number,
    min: [0, 'Las calorías no pueden ser negativas']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  tags: [String],
  ingredients: [{
    name: String,
    quantity: String,
    hasAllergens: { type: Boolean, default: false }
  }],
  allergens: [String],
  nutritionalInfo: {
    calories: { type: Number, min: 0 },
    proteins: { type: Number, min: 0 },
    carbohydrates: { type: Number, min: 0 },
    fats: { type: Number, min: 0 },
    fiber: { type: Number, min: 0 },
    sugar: { type: Number, min: 0 },
    sodium: { type: Number, min: 0 }
  },
  spiceLevel: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  servingSize: {
    type: String,
    default: '1 porción'
  },
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0, min: 0 }
  },
  salesCount: {
    type: Number,
    default: 0,
    min: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  metadata: {
    weight: String,
    dimensions: String,
    brand: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compuestos para búsquedas eficientes
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1, category: 1 });
productSchema.index({ isFeatured: 1, isActive: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ 'ratings.average': -1 });

// Índice de texto para búsqueda
productSchema.index({ 
  name: 'text', 
  description: 'text', 
  tags: 'text',
  'ingredients.name': 'text'
});

// Virtual para calcular descuento
productSchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

// Virtual para verificar si está en oferta
productSchema.virtual('onSale').get(function() {
  return this.originalPrice && this.originalPrice > this.price;
});

// Virtual para verificar stock bajo
productSchema.virtual('lowStock').get(function() {
  return this.stock <= this.lowStockAlert;
});

// Virtual para verificar sin stock
productSchema.virtual('outOfStock').get(function() {
  return this.stock === 0;
});

// Método para actualizar rating
productSchema.methods.updateRating = async function(newRating) {
  const totalRating = this.ratings.average * this.ratings.count + newRating;
  this.ratings.count += 1;
  this.ratings.average = totalRating / this.ratings.count;
  return this.save();
};

// Static method para productos activos
productSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Static method para productos en oferta
productSchema.statics.findOnSale = function() {
  return this.find({ 
    originalPrice: { $exists: true, $ne: null },
    $expr: { $gt: ['$originalPrice', '$price'] }
  });
};

// Static method para productos destacados
productSchema.statics.findFeatured = function() {
  return this.find({ isFeatured: true, isActive: true });
};

// Middleware para establecer precio original si no existe
productSchema.pre('save', function(next) {
  if (!this.originalPrice) {
    this.originalPrice = this.price;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);