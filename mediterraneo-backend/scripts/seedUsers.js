const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });
// Silence console.log/debug for seed scripts
try { require('../utils/silentConsole'); } catch (e) {}

const User = require('../models/user');

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediterraneo', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Conectado a MongoDB');

    // Limpiar usuarios anteriores (opcional)
    // await User.deleteMany({});

    const users = [
      {
        name: 'Admin Mediterráneo',
        email: 'admin@mediterraneo.com',
        password: 'admin123',
        phone: '+34 600 123 456',
        role: 'admin',
        isActive: true,
        address: {
          street: 'Calle Principal 1',
          city: 'Barcelona',
          state: 'Cataluña',
          zipCode: '08001',
          country: 'España'
        }
      },
      {
        name: 'Juan García',
        email: 'juan@example.com',
        password: 'password123',
        phone: '+34 600 111 111',
        role: 'customer',
        isActive: true,
        address: {
          street: 'Calle Segunda 2',
          city: 'Madrid',
          state: 'Madrid',
          zipCode: '28001',
          country: 'España'
        }
      },
      {
        name: 'María López',
        email: 'maria@example.com',
        password: 'password123',
        phone: '+34 600 222 222',
        role: 'customer',
        isActive: true,
        address: {
          street: 'Calle Tercera 3',
          city: 'Valencia',
          state: 'Valencia',
          zipCode: '46001',
          country: 'España'
        }
      },
      {
        name: 'Carlos Rodríguez',
        email: 'carlos@example.com',
        password: 'password123',
        phone: '+34 600 333 333',
        role: 'customer',
        isActive: true,
        address: {
          street: 'Calle Cuarta 4',
          city: 'Sevilla',
          state: 'Andalucía',
          zipCode: '41001',
          country: 'España'
        }
      },
      {
        name: 'Ana Fernández',
        email: 'ana@example.com',
        password: 'password123',
        phone: '+34 600 444 444',
        role: 'staff',
        isActive: true,
        address: {
          street: 'Calle Quinta 5',
          city: 'Bilbao',
          state: 'País Vasco',
          zipCode: '48001',
          country: 'España'
        }
      }
    ];

    for (const userData of users) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Usuario creado: ${userData.email}`);
      } else {
        console.log(`⚠️  Usuario ya existe: ${userData.email}`);
      }
    }

    const totalUsers = await User.countDocuments();
    console.log(`\n📊 Total de usuarios en BD: ${totalUsers}`);

    await mongoose.connection.close();
    console.log('✅ Script finalizado');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

seedUsers();
