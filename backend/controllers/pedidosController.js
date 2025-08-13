const db = require("../models/db").promise();
const paypal = require("@paypal/checkout-server-sdk");

// --- Configuración de la API de PayPal ---
const environment = new paypal.core.SandboxEnvironment(
  process.env.PAYPAL_CLIENT_ID,
  process.env.PAYPAL_CLIENT_SECRET
);
const client = new paypal.core.PayPalHttpClient(environment);

// Renombramos la función para que sea más clara
exports.obtenerCarritoItems = async (req, res) => {
  try {
    if (!req.session.usuario || !req.session.usuario.id) {
      return res.status(401).json({ mensaje: "No has iniciado sesión" });
    }

    const clienteId = req.session.usuario.id;

    // La consulta SQL para obtener los ítems del carrito con detalles
    const query = `
            SELECT
                ci.id AS item_id,
                ci.cantidad,
                p.id AS producto_id,
                p.name AS nombre_producto,
                p.description AS descripcion_producto,
                p.price AS precio_unitario,
                p.img AS imagen_producto,
                s.company_name AS nombre_vendedor
            FROM
                carrito_items ci
            INNER JOIN
                products p ON ci.producto_id = p.id
            INNER JOIN
                vendedores s ON ci.vendedor_id = s.id
            WHERE
                ci.cliente_id = ?
            ORDER BY
                ci.agregado_el DESC;
        `;

    const [results] = await db.query(query, [clienteId]);
    const carritoConImagenes = results.map((item) => {
      const imgBase64 = item.imagen_producto
        ? `data:image/webp;base64,${item.imagen_producto.toString("base64")}`
        : null; // O una URL de una imagen de placeholder si no existe

      return {
        ...item,
        imagen_producto: imgBase64, // Sobrescribe el buffer con la cadena Base64
      };
    });
    res.json(carritoConImagenes);
  } catch (error) {
    console.error("Error al obtener los ítems del carrito:", error);
    res
      .status(500)
      .json({ mensaje: "Error en el servidor al obtener el carrito" });
  }
};

// --- Nueva función para actualizar la cantidad de un ítem ---
exports.actualizarCantidad = async (req, res) => {
  try {
    if (!req.session.usuario || !req.session.usuario.id) {
      return res.status(401).json({ mensaje: "No has iniciado sesión" });
    }

    const { itemId, nuevaCantidad } = req.body;

    if (nuevaCantidad <= 0) {
      // Lógica para eliminar el ítem si la cantidad es 0 o menos
      await db.query(`DELETE FROM carrito_items WHERE id = ?`, [itemId]);
    } else {
      // Lógica para actualizar la cantidad
      await db.query(`UPDATE carrito_items SET cantidad = ? WHERE id = ?`, [
        nuevaCantidad,
        itemId,
      ]);
    }

    res.status(200).json({ mensaje: "Cantidad actualizada" });
  } catch (error) {
    console.error("Error al actualizar la cantidad del ítem:", error);
    res
      .status(500)
      .json({ mensaje: "Error en el servidor al actualizar la cantidad" });
  }
};

// --- Nueva función para eliminar un ítem del carrito ---
exports.eliminarItem = async (req, res) => {
  try {
    if (!req.session.usuario || !req.session.usuario.id) {
      return res.status(401).json({ mensaje: "No has iniciado sesión" });
    }

    const { itemId } = req.body;
    await db.query(`DELETE FROM carrito_items WHERE id = ?`, [itemId]);

    res.status(200).json({ mensaje: "Ítem eliminado del carrito" });
  } catch (error) {
    console.error("Error al eliminar el ítem del carrito:", error);
    res
      .status(500)
      .json({ mensaje: "Error en el servidor al eliminar el ítem" });
  }
};

exports.crearOrdenPayPal = async (req, res) => {
  try {
    if (!req.session.usuario || !req.session.usuario.id) {
      return res.status(401).json({ mensaje: "No has iniciado sesión" });
    }

    const { total } = req.body;

    if (!total || total <= 0) {
      return res
        .status(400)
        .json({ mensaje: "El total del pedido no es válido." });
    }

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: total.toFixed(2),
          },
        },
      ],
      application_context: {
        return_url: "http://localhost:3000/index.html",
        cancel_url: "http://localhost:3000/comprador/cancel.html",
      },
    });

    const order = await client.execute(request);
    console.log("Orden de PayPal creada:", order.result);

    res.status(200).json(order.result);
  } catch (error) {
    console.error("Error al crear la orden de PayPal:", error);
    res
      .status(500)
      .json({ mensaje: "Error en el servidor al crear la orden de pago" });
  }
};

// --- Función para capturar el pago de PayPal ---
exports.capturarPagoPayPal = async (req, res) => {
  try {
    if (!req.session.usuario || !req.session.usuario.id) {
      return res.status(401).json({ mensaje: "No has iniciado sesión" });
    }

    const { orderID } = req.body;

    const request = new paypal.orders.OrdersCaptureRequest(orderID);
    request.requestBody({});
    const capture = await client.execute(request);

    if (capture.result.status === "COMPLETED") {
      const clienteId = req.session.usuario.id;
      const paypalOrderId = capture.result.id;
      const total =
        capture.result.purchase_units[0].payments.captures[0].amount.value;

      const [cartItems] = await db.query(
        `SELECT producto_id, cantidad, vendedor_id, precio_unitario 
                 FROM carrito_items ci 
                 INNER JOIN products p ON ci.producto_id = p.id
                 WHERE cliente_id = ?`,
        [clienteId]
      );

      await db.beginTransaction();
      try {
        const [orderResult] = await db.query(
          `INSERT INTO orders (cliente_id, total, status, paypal_order_id) VALUES (?, ?, ?, ?)`,
          [clienteId, total, "completed", paypalOrderId]
        );
        const orderId = orderResult.insertId;

        const orderItemsQueries = cartItems.map((item) =>
          db.query(
            `INSERT INTO order_items (order_id, producto_id, cantidad, precio_unitario, vendedor_id) VALUES (?, ?, ?, ?, ?)`,
            [
              orderId,
              item.producto_id,
              item.cantidad,
              item.precio_unitario,
              item.vendedor_id,
            ]
          )
        );
        await Promise.all(orderItemsQueries);

        await db.query(`DELETE FROM carrito_items WHERE cliente_id = ?`, [
          clienteId,
        ]);
        await db.commit();

        res
          .status(200)
          .json({
            mensaje: "Pago exitoso y pedido registrado",
            orderId: orderId,
          });
      } catch (dbError) {
        await db.rollback();
        throw dbError;
      }
    } else {
      res
        .status(400)
        .json({ mensaje: "El pago no se pudo completar correctamente." });
    }
  } catch (error) {
    console.error("Error al capturar el pago de PayPal:", error);
    res
      .status(500)
      .json({ mensaje: "Error en el servidor al procesar el pago." });
  }
};
