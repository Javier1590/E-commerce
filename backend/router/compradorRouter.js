const express = require("express");
const router = express.Router();
const compradorController = require("../controllers/compradorController");

// Ruta para obtener los productos del comprador
router.get("/productos", compradorController.obtenerProductos);
module.exports = router;