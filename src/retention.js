/**
 * Находит самый дешевый товар в той же категории для указанного региона
 */
function getCheapestInCategory(catalog, category, region) {
  const sameCategoryProducts = catalog.filter(item => item.category === category);
  
  return sameCategoryProducts.reduce((cheapest, current) => {
    return current.price[region] < cheapest.price[region] ? current : cheapest;
  }, sameCategoryProducts[0]);
}

/**
 * Основная логика удержания
 * Возвращает объект с финальным товаром, ценой и комментарием
 */
function processRetention(catalog, selectedProduct, region) {
  const currentPrice = selectedProduct.price[region];
  const cheapestProduct = getCheapestInCategory(catalog, selectedProduct.category, region);

  // Если выбранный товар и так самый дешевый — даем скидку 5%
  if (selectedProduct.id === cheapestProduct.id) {
    const discountedPrice = Math.round(currentPrice * 0.95);
    return {
      type: 'discount',
      product: selectedProduct,
      finalPrice: discountedPrice,
      message: `Это самый доступный товар в категории! Мы дарим вам скидку 5%: всего за ${discountedPrice} руб.!`
    };
  } 
  
  // Если есть товар дешевле — предлагаем аналог
  return {
    type: 'alternative',
    product: cheapestProduct,
    finalPrice: cheapestProduct.price[region],
    message: `В категории "${selectedProduct.category}" есть более бюджетный вариант:\n👉 ${cheapestProduct.name} всего за ${cheapestProduct.price[region]} руб.`
  };
}

module.exports = { processRetention };
