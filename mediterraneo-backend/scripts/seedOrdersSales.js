const mongoose = require('mongoose');
require('dotenv').config();
// Silence console.log/debug for seed scripts
try { require('../utils/silentConsole'); } catch (e) {}

const User = require('../models/user');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Sale = require('../models/Sale');

const MONGO = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediterraneo';

async function run() {
  await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for seeding');

  try {
    // 1) Ensure a seed user exists
    let user = await User.findOne({ email: 'seed@mediterraneo.com' });
    if (!user) {
      user = await User.create({
        name: 'Seed User',
        email: 'seed@mediterraneo.com',
        password: 'seedpassword',
        role: 'customer',
        phone: '+34900000000',
        address: { street: 'Calle Falsa 123', city: 'Madrid', zipCode: '28001' }
      });
      console.log('Created seed user:', user.email);
    } else {
      console.log('Seed user found:', user.email);
    }

    // 2) Ensure there are products; create 3 sample if none
    const productsCount = await Product.countDocuments();
    let products = [];
    if (productsCount === 0) {
      const sampleProducts = [
        { name: 'Tabla de Quesos y Embutidos', description: 'Selección de quesos y embutidos', price: 19.99, category: 'Entradas', stock: 20, createdBy: user._id },
        { name: 'Camarones al Ajillo', description: 'Camarones salteados con ajo', price: 18.99, category: 'Platos Principales', stock: 15, createdBy: user._id },
        { name: 'Tiramisu', description: 'Postre clásico italiano', price: 7.99, category: 'Postres', stock: 30, createdBy: user._id }
      ];
      products = await Product.insertMany(sampleProducts);
      console.log('Inserted sample products:', products.map(p => p.name));
    } else {
      products = await Product.find().limit(10);
      console.log('Found existing products, using first ones');
    }

    // 3) Create 2 orders and corresponding sales
    const createdOrders = [];
    const createdSales = [];

    for (let i = 0; i < 2; i++) {
      const items = [
        {
          product: products[i]._id,
          quantity: i === 0 ? 2 : 1,
          price: products[i].price
        },
        ...(i === 0 ? [{ product: products[2]._id, quantity: 1, price: products[2].price }] : [])
      ];

      const orderPayload = {
        customer: user._id,
        items,
        subtotal: 0, // pre-save middleware will compute
        taxAmount: 0,
        shippingFee: 0,
        discountAmount: 0,
        deliveryAddress: {
          street: 'Calle Falsa 123',
          city: 'Madrid',
          zipCode: '28001'
        },
        contactInfo: {
          phone: user.phone || '+34900000000',
          email: user.email,
          contactName: user.name
        },
        paymentMethod: 'cash',
        paymentStatus: 'pending',
        status: 'confirmed'
      };

      // Ensure totals and orderNumber are present to satisfy validation
      orderPayload.items.forEach(it => { it.subtotal = (it.price || 0) * (it.quantity || 1); });
      orderPayload.subtotal = orderPayload.items.reduce((s, it) => s + (it.subtotal || 0), 0);
      orderPayload.taxAmount = Math.round(orderPayload.subtotal * 0.10 * 100) / 100; // 10% tax for seed
      orderPayload.shippingFee = 0;
      orderPayload.discountAmount = 0;
      orderPayload.totalAmount = Math.round((orderPayload.subtotal + orderPayload.taxAmount + orderPayload.shippingFee - orderPayload.discountAmount) * 100) / 100;
      // Generate a deterministic orderNumber for seed
      const d = new Date();
      orderPayload.orderNumber = `ORD-SEED-${d.getFullYear()}${(d.getMonth()+1).toString().padStart(2,'0')}${d.getDate().toString().padStart(2,'0')}-${Math.floor(Math.random()*9000)+1000}`;

      const order = await Order.create(orderPayload);
      createdOrders.push(order);
      console.log('Created Order:', order.orderNumber);

      // Create sale linked to order
      const salePayload = {
        saleNumber: undefined, // let model or controller generate
        customer: user._id,
        order: order._id,
        products: order.items.map(it => ({ product: it.product, quantity: it.quantity, price: it.price, subtotal: it.subtotal })),
        subtotal: order.subtotal,
        taxAmount: order.taxAmount || 0,
        shippingFee: order.shippingFee || 0,
        discountAmount: order.discountAmount || 0,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod || 'cash',
        paymentStatus: 'pending',
        saleType: 'online',
        seller: null,
        notes: 'Seed sale for testing',
        metadata: { device: 'seed-script', ipAddress: '127.0.0.1' }
      };

      // Ensure saleNumber exists to pass validation (model also has pre-save generator but validation runs first)
      const sd = new Date();
      salePayload.saleNumber = `SALE-SEED-${sd.getFullYear()}${(sd.getMonth()+1).toString().padStart(2,'0')}${sd.getDate().toString().padStart(2,'0')}-${Math.floor(Math.random()*9000)+1000}`;

      const sale = await Sale.create(salePayload);
      createdSales.push(sale);
      console.log('Created Sale:', sale.saleNumber || sale._id);

      // Update product stock and salesCount
      for (const it of order.items) {
        await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity, salesCount: it.quantity } });
      }
    }

    console.log('Seeding complete. Orders:', createdOrders.length, 'Sales:', createdSales.length);
    console.log('Order numbers:', createdOrders.map(o => o.orderNumber));
    console.log('Sale numbers:', createdSales.map(s => s.saleNumber || s._id));

  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

run();
