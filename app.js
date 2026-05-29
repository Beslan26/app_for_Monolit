const inquirer = require('inquirer');
const catalog = require('./data/catalog.json');
const { processRetention } = require('./src/retention');
const { saveOrder } = require('./src/fileService');

const regionNames = { 'SPB': 'Санкт-Петербург', 'MSK': 'Москва', 'KRD': 'Краснодар' };

async function run() {
  console.log('=== СИСТЕМА ФОРМИРОВАНИЯ ЗАЯВОК НА СТРОЙМАТЕРИАЛЫ ===\n');

  // 1. Интерактивный выбор региона со стрелочками
  const regionAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'region',
      message: 'Выберите регион для заказа:',
      choices: [
        { name: 'Санкт-Петербург (СПБ)', value: 'SPB' },
        { name: 'Москва (МСК)', value: 'MSK' },
        { name: 'Краснодар (КРД)', value: 'KRD' }
      ]
    }
  ]);
  const selectedRegion = regionAnswer.region;

  // 2. Интерактивный выбор товара со стрелочками (цены адаптируются под регион)
  const productChoices = catalog.map(item => ({
    name: `[${item.category}] ${item.name} — ${item.price[selectedRegion]} руб.`,
    value: item
  }));

  const productAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'product',
      message: `Доступные материалы в регионе [${regionNames[selectedRegion]}]:`,
      choices: productChoices
    }
  ]);
  const selectedProduct = productAnswer.product;

  let finalProduct = selectedProduct.name;
  let finalPrice = selectedProduct.price[selectedRegion];
  let systemNotes = 'Оформлено по стандартной цене каталога.';

  // 3. Вопрос об оформлении (ввод с валидацией)
  const confirmAnswer = await inquirer.prompt([
    {
      type: 'input',
      name: 'confirm',
      message: `Оформляем "${selectedProduct.name}" за ${finalPrice} руб.? (y/n):`,
      validate: function (input) {
        const value = input.trim().toLowerCase();
        if (value === 'y' || value === 'n') {
          return true;
        }
        return 'Пожалуйста, введите только "y" (да) или "n" (нет)';
      }
    }
  ]);

  const isConfirmed = confirmAnswer.confirm.trim().toLowerCase() === 'y';

  // 4. Логика удержания при отказе
  if (!isConfirmed) {
    console.log('\n[Система удержания] Обработка отказа...');
    
    const retentionResult = processRetention(catalog, selectedProduct, selectedRegion);
    console.log(`\n📢 ${retentionResult.message}`);

    const alternativeConfirm = await inquirer.prompt([
      {
        type: 'input',
        name: 'accept',
        message: 'Принимаете новое предложение? (y/n):',
        validate: function (input) {
          const value = input.trim().toLowerCase();
          if (value === 'y' || value === 'n') {
            return true;
          }
          return 'Пожалуйста, введите только "y" (да) или "n" (нет)';
        }
      }
    ]);

    if (alternativeConfirm.accept.trim().toLowerCase() !== 'y') {
      console.log('\n❌ Заявка отменена. Будем рады видеть вас снова!');
      return;
    }

    finalProduct = retentionResult.product.name;
    finalPrice = retentionResult.finalPrice;
    systemNotes = retentionResult.type === 'discount' 
      ? `Предоставлена скидка 5% на самый дешевый товар в категории.` 
      : `Предложен более дешевый аналог вместо изначально выбранного.`;
  }


  // 5. Сохранение заявки
  const orderData = {
    orderDate: new Date().toISOString(),
    region: regionNames[selectedRegion],
    product: finalProduct,
    pricePaid: finalPrice,
    status: 'Подтвержден',
    systemNotes
  };

  if (saveOrder(orderData)) {
    console.log('\n🎉 Заявка успешно сохранена в файл order.json');
  }
}

run();
