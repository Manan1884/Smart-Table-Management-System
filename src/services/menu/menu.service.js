const AppError = require('../../utils/AppError');
const menuRepository = require('../../repositories/menu.repository');

async function getMenu(restaurantId) {
  return menuRepository.findMenu(restaurantId);
}

async function createCategory(restaurantId, data) {
  return menuRepository.createCategory({ ...data, restaurantId });
}

async function createItem(restaurantId, data) {
  const category = await menuRepository.findCategory({ _id: data.categoryId, restaurantId, isActive: true });
  if (!category) throw new AppError('Menu category was not found for this restaurant', 404, 'MENU_CATEGORY_NOT_FOUND');
  return menuRepository.createItem({ ...data, restaurantId });
}

async function updateItem(restaurantId, itemId, changes) {
  if (changes.categoryId) {
    const category = await menuRepository.findCategory({ _id: changes.categoryId, restaurantId, isActive: true });
    if (!category) throw new AppError('Menu category was not found for this restaurant', 404, 'MENU_CATEGORY_NOT_FOUND');
  }
  const item = await menuRepository.updateItem({ _id: itemId, restaurantId }, changes);
  if (!item) throw new AppError('Menu item was not found', 404, 'MENU_ITEM_NOT_FOUND');
  return item;
}

module.exports = { getMenu, createCategory, createItem, updateItem };
