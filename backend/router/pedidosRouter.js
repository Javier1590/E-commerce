// router/cartRouter.js
const express = require("express");
const router = express.Router();
const cartController = require("../controllers/pedidosController");

// Ruta para obtener todos los ítems del carrito de un cliente
router.get("/items", cartController.obtenerCarritoItems);

// Ruta para actualizar la cantidad de un ítem en el carrito
router.post("/update-quantity", cartController.actualizarCantidad);

// Ruta para eliminar un ítem del carrito
router.post("/remove-item", cartController.eliminarItem);

// Ruta para crear una orden de pago de PayPal
router.post("/create-payment", cartController.crearOrdenPayPal);

// Ruta para capturar el pago una vez que el cliente regresa de PayPal
router.post("/capture-payment", cartController.capturarPagoPayPal);
module.exports = router;