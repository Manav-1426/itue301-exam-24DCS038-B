require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const hubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara North Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    const created = await Hub.insertMany(hubs);
    console.log(`Seeded ${created.length} hubs successfully.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedHubs();
