const bcrypt = require('bcrypt');

bcrypt.hash('pepeyperro', 10).then(hash => {
  console.log('Hash generado:', hash);
});