const db = require("../models/db");

exports.obtenerProductos = async (req, res) => {

  const sql = `
  SELECT
  p.*,
  tp.nombre AS nombre_tipo_peso,
  e.nombre AS nombre_envase,
  cat.nombre AS nombre_categoria,
  sub.nombre AS nombre_subcategoria,
  v.company_name AS nombre_vendedor
  FROM products p
  INNER JOIN tipo_peso tp ON p.tipo_peso = tp.id
  INNER JOIN envase e ON p.envase = e.id
  INNER JOIN categorias cat ON p.categoria_id = cat.id
  INNER JOIN subcategory sub ON p.subcategoria_id = sub.id
  INNER JOIN vendedores v ON p.seller_id = v.id

  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("ERROR AL OBTENER PRODUCTOS DEL VENDEDOR:", err);
      return res
        .status(500)
        .json({ error: "Error al conectar con la base de datos" });
    }

    // Convertir imagen binaria a base64 para cada producto
    const productosConImagenBase64 = results.map((producto) => {
      const imgBase64 = producto.img
        ? `data:image/webp;base64,${producto.img.toString("base64")}`
        : null;

      return {
        ...producto,
        img: imgBase64,
      };
    });

    res.status(200).json(productosConImagenBase64);
  });
};