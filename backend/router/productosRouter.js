const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productosController');
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/agregar-producto', upload.single('imagen'), productosController.agregarProducto);
router.get('/obtenerMisProductos', productosController.obtenerMisProductos);
router.delete('/eliminarProducto/:id', productosController.eliminarProducto);

module.exports = router;
