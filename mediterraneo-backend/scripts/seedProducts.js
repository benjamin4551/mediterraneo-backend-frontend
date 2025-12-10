// Script para insertar productos de ejemplo
const mongoose = require('mongoose');
require('dotenv').config();
// Silence console.log/debug for seed scripts
try { require('../utils/silentConsole'); } catch (e) {}

const Product = require('../models/Product');
const User = require('../models/user');

const products = [
  {
    name: 'Pizza Margherita',
    description: 'Pizza tradicional italiana con tomate, mozzarella fresca y albahaca. Un clásico de la cocina mediterránea.',
    price: 14.99,
    originalPrice: 16.99,
    category: 'Platos Principales',
    stock: 50,
    preparationTime: 20,
    isFeatured: true,
    images: [{ url: '/uploads/products/Pizza-Margherita.png', alt: 'Pizza Margherita', isPrimary: true }],
    tags: ['pizza', 'vegetariano', 'popular']
  },
  {
    name: 'Pasta a la Carbonara',
    description: 'Auténtica carbonara romana con guanciale, queso Pecorino Romano y huevo fresco.',
    price: 12.99,
    originalPrice: 14.99,
    category: 'Platos Principales',
    stock: 40,
    preparationTime: 15,
    isFeatured: true,
    images: [{ url: '/uploads/products/pasta-carbonara.avif', alt: 'Pasta a la Carbonara', isPrimary: true }],
    tags: ['pasta', 'italiana', 'popular']
  },
  {
    name: 'Ensalada Griega',
    description: 'Ensalada fresca con tomate, pepino, cebolla roja, queso feta y aceitunas Kalamata. Aliño de aceite de oliva.',
    price: 9.99,
    originalPrice: 11.99,
    category: 'Entradas',
    stock: 60,
    preparationTime: 5,
    isFeatured: false,
    images: [{ url: '/uploads/products/ensalada-griega.png', alt: 'Ensalada Griega', isPrimary: true }],
    tags: ['ensalada', 'vegetariano', 'saludable']
  },
  {
    name: 'Hummus con Pan Pita',
    description: 'Hummus casero hecho con garbanzos, tahini, limón y ajo. Servido con pan pita caliente.',
    price: 7.99,
    originalPrice: 9.99,
    category: 'Entradas',
    stock: 50,
    preparationTime: 10,
    isFeatured: false,
    images: [{ url: '/uploads/products/hummus.png', alt: 'Hummus con Pan Pita', isPrimary: true }],
    tags: ['entrada', 'vegetariano', 'mediterráneo']
  },
  {
    name: 'Moussaka',
    description: 'Plato tradicional griego con capas de berenjenas, carne de res, salsa de tomate y bechamel.',
    price: 16.99,
    originalPrice: 19.99,
    category: 'Platos Principales',
    stock: 35,
    preparationTime: 30,
    isFeatured: true,
    images: [{ url: '/uploads/products/moussaka.png', alt: 'Moussaka', isPrimary: true }],
    tags: ['griega', 'carne', 'popular']
  },
  {
    name: 'Falafel',
    description: 'Bolas de garbanzos crujientes con especias. Servidas con salsa de tahini y lechuga.',
    price: 8.99,
    originalPrice: 10.99,
    category: 'Entradas',
    stock: 45,
    preparationTime: 12,
    isFeatured: false,
    images: [{ url: '/uploads/products/falafel.webp', alt: 'Falafel', isPrimary: true }],
    tags: ['vegetariano', 'entrada', 'árabe']
  },
  {
    name: 'Bruschettas',
    description: 'Pan tostado con tomate, ajo, albahaca fresca y aceite de oliva extra virgen.',
    price: 6.99,
    originalPrice: 8.99,
    category: 'Entradas',
    stock: 55,
    preparationTime: 8,
    isFeatured: false,
    images: [{ url: '/uploads/products/bruschettas.png', alt: 'Bruschettas', isPrimary: true }],
    tags: ['entrada', 'italiano', 'vegetariano']
  },
  {
    name: 'Camarones al Ajillo',
    description: 'Camarones frescos salteados en aceite de oliva con ajo, guindilla y perejil.',
    price: 18.99,
    originalPrice: 22.99,
    category: 'Platos Principales',
    stock: 30,
    preparationTime: 15,
    isFeatured: true,
    images: [{ url: '/uploads/products/camarones.jpg', alt: 'Camarones al Ajillo', isPrimary: true }],
    tags: ['mariscos', 'seafood', 'popular']
  },
  {
    name: 'Tiramisu',
    description: 'Postre italiano clásico con mascarpone, café y cacao. Tradicional y delicioso.',
    price: 7.99,
    originalPrice: 9.99,
    category: 'Postres',
    stock: 40,
    preparationTime: 5,
    isFeatured: true,
    images: [{ url: '/uploads/products/tiramisu.jpg', alt: 'Tiramisu', isPrimary: true }],
    tags: ['postre', 'italiano', 'café']
  },
  {
    name: 'Baklava',
    description: 'Postre turco de hojaldre, frutos secos y miel. Crujiente y dulce.',
    price: 6.99,
    originalPrice: 8.99,
    category: 'Postres',
    stock: 35,
    preparationTime: 5,
    isFeatured: false,
    images: [{ url: '/uploads/products/baklava.png', alt: 'Baklava', isPrimary: true }],
    tags: ['postre', 'árabe', 'miel']
  },
  {
    name: 'Vino Tinto Reserva',
    description: 'Vino tinto español de excelente calidad. Aroma intenso y sabor robusto.',
    price: 22.99,
    originalPrice: 26.99,
    category: 'Bebidas',
    stock: 50,
    preparationTime: 0,
    isFeatured: false,
    images: [{ url: '/uploads/products/vino.webp', alt: 'Vino Tinto', isPrimary: true }],
    tags: ['bebida', 'vino', 'español']
  },
  {
    name: 'Agua con Limón',
    description: 'Agua fresca con limón recién exprimido. Refrescante y saludable.',
    price: 2.99,
    originalPrice: 3.99,
    category: 'Bebidas',
    stock: 100,
    preparationTime: 2,
    isFeatured: false,
    images: [{ url: '/uploads/products/agua-limon.png', alt: 'Agua con Limón', isPrimary: true }],
    tags: ['bebida', 'saludable', 'refresco']
  },
  {
    name: 'Souvlaki de Pollo',
    description: 'Brochetas de pollo marinadas con hierbas mediterráneas. Servidas con tzatziki y pan pita.',
    price: 13.99,
    originalPrice: 16.99,
    category: 'Platos Principales',
    stock: 45,
    preparationTime: 18,
    isFeatured: true,
    images: [{ url: '/uploads/products/souvlaki.png', alt: 'Souvlaki de Pollo', isPrimary: true }],
    tags: ['griega', 'pollo', 'brocheta']
  },
  {
    name: 'Pan de Ajo',
    description: 'Pan tostado con mantequilla de ajo, perejil y queso parmesano.',
    price: 4.99,
    originalPrice: 6.99,
    category: 'Acompañamientos',
    stock: 60,
    preparationTime: 8,
    isFeatured: false,
    images: [{ url: '/uploads/products/pan-ajo.jpg', alt: 'Pan de Ajo', isPrimary: true }],
    tags: ['acompañamiento', 'pan', 'ajo']
  },
  {
    name: 'Tabla de Quesos y Embutidos',
    description: 'Selección de quesos artesanales y embutidos ibéricos. Una verdadera delicia.',
    price: 19.99,
    originalPrice: 24.99,
    category: 'Especialidades',
    stock: 25,
    preparationTime: 5,
    isFeatured: true,
    images: [{ url: '/uploads/products/tabla-quesos.avif', alt: 'Tabla de Quesos', isPrimary: true }],
    tags: ['especialidad', 'quesos', 'embutidos']
  },
  {
    name: 'Patatas a lo Pobre',
    description: 'Patatas crujientes con cebolla y huevo frito. Un acompañamiento popular.',
    price: 5.99,
    originalPrice: 7.99,
    category: 'Acompañamientos',
    stock: 50,
    preparationTime: 12,
    isFeatured: false,
    images: [{ url: '/uploads/products/patatas.jpg', alt: 'Patatas a lo Pobre', isPrimary: true }],
    tags: ['acompañamiento', 'patatas', 'español']
  }
];

async function seedProducts() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediterraneo', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Conectado a MongoDB');

    // Obtener un usuario admin para asignar como creador
    let adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      // Si no existe admin, crear uno
      adminUser = await User.create({
        name: 'Admin',
        email: 'admin@mediterraneo.com',
        password: 'Admin123456',
        role: 'admin',
        phone: '+34900000000',
        isActive: true
      });
      console.log('Usuario admin creado');
    }

    // Limpiar productos existentes
    await Product.deleteMany({});
    console.log('Productos previos eliminados');

    // Agregar createdBy a cada producto
    const productsWithCreator = products.map(product => ({
      ...product,
      createdBy: adminUser._id
    }));

    // Insertar productos
    const result = await Product.insertMany(productsWithCreator);
    console.log(`✅ ${result.length} productos insertados exitosamente`);

    // Mostrar resumen
    const categories = await Product.distinct('category');
    console.log('\nProductos por categoría:');
    for (const category of categories) {
      const count = await Product.countDocuments({ category });
      console.log(`  - ${category}: ${count}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al insertar productos:', error);
    process.exit(1);
  }
}

seedProducts();
