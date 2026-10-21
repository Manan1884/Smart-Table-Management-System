const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');

module.exports = {
  findMenu: async (restaurantId) => {
    const [categories, items] = await Promise.all([
      MenuCategory.find({ restaurantId, isActive: true }).sort({ sortOrder: 1, name: 1 }),
      MenuItem.find({ restaurantId, available: true }).sort({ name: 1 })
    ]);
    return { categories, items };
  },
  findCategory: (filter) => MenuCategory.findOne(filter),
  createCategory: (data) => MenuCategory.create(data),
  createItem: (data) => MenuItem.create(data),
  findItem: (filter) => MenuItem.findOne(filter),
  updateItem: (filter, changes) => MenuItem.findOneAndUpdate(filter, changes, { new: true, runValidators: true })
};
