const db = require("../models/db").promise();

exports.agregarItems = async (req, res) => {
  try {
    if (!req.session.usuario || !req.session.usuario.id) {
      return res.status(401).json({ error: "No has iniciado sesión" });
    }
    const clienteId = req.session.usuario.id; // Asegúrate de que el ID del cliente esté en la sesión
    const { id, cantidad } = req.body;

    // Validar que id y cantidad sean correctos
    if (!id || !cantidad) {
      return res.status(400).json({ error: "Faltan datos en la solicitud" });
    }

    // Obtener vendedor
    const [rows] = await db.query(
      `SELECT seller_id FROM products WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const producto = rows[0];

    await db.query(
      `INSERT INTO carrito_items (cliente_id, producto_id, vendedor_id, cantidad, agregado_el)
        VALUES (?, ?, ?, ?, NOW())`,
      [clienteId, id, producto.seller_id, cantidad]
    );

    res.status(200).json({ message: "Producto agregado al carrito" });
  } catch (error) {
    console.error("Error al agregar al carrito:", error);
    return res.status(500).json({ error: "Error al agregar al carrito" });
  }
};

exports.comprobar = async (req, res) => {
  try {
    const clienteId = req.session.usuario.id; // Asegúrate de que el ID del cliente esté en la sesión
    const [rows] = await db.query(
      `SELECT COUNT(*) AS total FROM carrito_items WHERE cliente_id = ?`,
      [clienteId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "No hay items en el carrito" });
    }

    const total = rows[0].total;
    res.status(200).json({ message: total });
  } catch (error) {
    console.error("Error al agregar al carrito:", error);
    return res.status(500).json({ error: "Error al agregar al carrito" });
  }
};
