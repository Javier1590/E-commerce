const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/registrar', authController.registrar);
router.get('/logout', authController.cerrarSesion);

module.exports = router;