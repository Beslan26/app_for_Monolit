const fs = require('fs');

function saveOrder(orderData, filename = 'order.json') {
  try {
    fs.writeFileSync(filename, JSON.stringify(orderData, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Ошибка при сохранении файла:', error);
    return false;
  }
}

module.exports = { saveOrder };
