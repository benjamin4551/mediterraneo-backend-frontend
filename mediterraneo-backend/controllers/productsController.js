const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// @desc    Obtener todos los productos
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      tags,
      featured,
      onSale,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    // Construir filtro
    let filter = {};

    // Si no hay usuario autenticado o no es admin, solo mostrar productos activos
    if (!req.user || req.user.role !== 'admin') {
      filter.isActive = true;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    if (tags) {
      filter.tags = { $in: tags.split(',') };
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (onSale === 'true') {
      filter.originalPrice = { $exists: true, $ne: null };
      filter.$expr = { $gt: ['$originalPrice', '$price'] };
    }

    // Opciones de sort
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Ejecutar consulta
    const products = await Product.find(filter)
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip)
      .populate('createdBy', 'name email');

    const total = await Product.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts: total,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener productos.',
      error: error.message
    });
  }
};

// @desc    Obtener producto por ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    // Incrementar contador de vistas (podría implementarse)
    product.views = (product.views || 0) + 1;
    await product.save();

    res.json({
      success: true,
      data: { product }
    });

  } catch (error) {
    console.error('Error obteniendo producto:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener producto.',
      error: error.message
    });
  }
};

// @desc    Crear producto
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Agregar el usuario que crea el producto
    req.body.createdBy = req.user._id;

    // Procesar imágenes si se subieron
    if (req.files && req.files.length > 0) {
      req.body.images = req.files.map((file, index) => ({
        url: `/uploads/products/${file.filename}`,
        alt: req.body.name,
        isPrimary: index === 0
      }));
    }

    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente.',
      data: { product }
    });

  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al crear producto.',
      error: error.message
    });
  }
};

// @desc    Actualizar producto
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    // Procesar nuevas imágenes si se subieron
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        url: `/uploads/products/${file.filename}`,
        alt: req.body.name || product.name,
        isPrimary: index === 0 && product.images.length === 0
      }));

      req.body.images = [...product.images, ...newImages];
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente.',
      data: { product }
    });

  } catch (error) {
    console.error('Error actualizando producto:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al actualizar producto.',
      error: error.message
    });
  }
};

// @desc    Eliminar producto (soft delete)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    // Support hard delete when ?hard=true is provided
    const hard = req.query && req.query.hard === 'true';

    let product;
    if (hard) {
      product = await Product.findByIdAndDelete(req.params.id);
    } else {
      product = await Product.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
      );
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    res.json({
      success: true,
      message: hard ? 'Producto eliminado permanentemente.' : 'Producto eliminado exitosamente.'
    });

  } catch (error) {
    console.error('Error eliminando producto:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error del servidor al eliminar producto.',
      error: error.message
    });
  }
};

// @desc    Obtener productos destacados
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isFeatured: true,
      isActive: true
    }).limit(8);

    res.json({
      success: true,
      data: { products }
    });

  } catch (error) {
    console.error('Error obteniendo productos destacados:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener productos destacados.',
      error: error.message
    });
  }
};

// @desc    Obtener productos en oferta
// @route   GET /api/products/on-sale
// @access  Public
const getOnSaleProducts = async (req, res) => {
  try {
    const products = await Product.findOnSale().limit(8);

    res.json({
      success: true,
      data: { products }
    });

  } catch (error) {
    console.error('Error obteniendo productos en oferta:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener productos en oferta.',
      error: error.message
    });
  }
};

// @desc    Buscar productos
// @route   GET /api/products/search/:query
// @access  Public
const searchProducts = async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 10 } = req.query;

    const products = await Product.find(
      { $text: { $search: query }, isActive: true },
      { score: { $meta: 'textScore' } }
    )
    .sort({ score: { $meta: 'textScore' } })
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: { products }
    });

  } catch (error) {
    console.error('Error buscando productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al buscar productos.',
      error: error.message
    });
  }
};

// @desc    Obtener categorías
// @route   GET /api/products/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener categorías.',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getOnSaleProducts,
  searchProducts,
  getCategories
};