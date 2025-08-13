const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
// Ruta para obtener el carrito del comprador
router.post("/agregar", cartController.agregarItems);
router.get("/comprobar", cartController.comprobar);
module.exports = router;