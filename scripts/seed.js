const mongoose = require('mongoose');
const { env } = require('../src/config/env');
const { connectDatabase } = require('../src/config/database');
const MenuCategory = require('../src/models/MenuCategory');
const MenuItem = require('../src/models/MenuItem');
const Restaurant = require('../src/models/Restaurant');
const { isObjectId } = require('../src/utils/ids');

async function seed() {
  if (env.nodeEnv === 'production') {
    throw new Error('The development menu seed script cannot run when NODE_ENV=production');
  }
  const restaurantId = process.env.SEED_RESTAURANT_ID;
  if (!restaurantId || !isObjectId(restaurantId)) {
    throw new Error('Set SEED_RESTAURANT_ID to an existing restaurant ObjectId before seeding a development menu');
  }
  await connectDatabase();
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) throw new Error(`Restaurant ${restaurantId} was not found`);

  const entries = [
    {
      category: { name: 'Starters', description: 'Development menu examples', sortOrder: 1 },
      items: [
        { name: 'Tomato soup', description: 'Roasted tomato soup with herbs', price: 7.5 },
        { name: 'Garden salad', description: 'Seasonal greens and house dressing', price: 9 }
      ]
    },
    {
      category: { name: 'Mains', description: 'Development menu examples', sortOrder: 2 },
      items: [
        { name: 'Vegetable pasta', description: 'Pasta with seasonal vegetables', price: 16 },
        { name: 'Grilled chicken', description: 'Grilled chicken with seasonal sides', price: 19.5 }
      ]
    }
  ];

  for (const entry of entries) {
    const category = await MenuCategory.findOneAndUpdate(
      { restaurantId, name: entry.category.name },
      { $set: entry.category, $setOnInsert: { restaurantId } },
      { upsert: true, new: true, runValidators: true }
    );
    for (const item of entry.items) {
      await MenuItem.findOneAndUpdate(
        { restaurantId, categoryId: category._id, name: item.name },
        { $set: { ...item, available: true }, $setOnInsert: { restaurantId, categoryId: category._id } },
        { upsert: true, new: true, runValidators: true }
      );
    }
  }
  console.log(`Development menu seeded for ${restaurant.name} (${restaurant._id})`);
}

seed()
  .catch((error) => {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
