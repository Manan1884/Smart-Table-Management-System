const mongoose = require('mongoose');
const { connectDatabase } = require('../src/config/database');
const User = require('../src/models/User');
const Restaurant = require('../src/models/Restaurant');
const { isObjectId } = require('../src/utils/ids');

async function createAdmin() {
  const [restaurantId, name, email, password] = process.argv.slice(2);
  if (!restaurantId || !isObjectId(restaurantId)) throw new Error('Usage: node scripts/createAdmin.js <restaurantObjectId> <name> <email> <password>');
  if (!name || !email || !password || password.length < 12) throw new Error('Name, email, and a password of at least 12 characters are required');
  await connectDatabase();
  if (!await Restaurant.exists({ _id: restaurantId })) throw new Error('Restaurant does not exist');
  if (await User.exists({ email: email.toLowerCase() })) throw new Error('Email is already registered');
  const user = await User.create({
    name, email: email.toLowerCase(), passwordHash: password, role: 'admin', restaurantId
  });
  console.log(`Admin created: ${user.email} (${user._id}) for restaurant ${restaurantId}`);
}

createAdmin()
  .catch((error) => {
    console.error(`Admin creation failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
