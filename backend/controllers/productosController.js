const db = require("../models/db");
const sharp = require("sharp");

exports.agregarProducto = async (req, res) => {
  try {
    // Validar que la sesión de vendedor exista
    if (!req.session || !req.session.usuario) {
      console.error("No hay sesión activa del vendedor");
      return res
        .status(401)
        .json({ error: "No hay sesión activa del vendedor" });
    }

    // Validar que la imagen esté presente
    if (!req.file) {
      console.error("No se recibió ninguna imagen");
      return res.status(400).json({ error: "La imagen es obligatoria" });
    }

    // Procesar imagen a WebP
    let imgwebp;
    try {
      imgwebp = await sharp(req.file.buffer).webp({ quality: 80 }).toBuffer();
    } catch (err) {
      console.error("Error al procesar la imagen:", err);
      return res.status(500).json({ error: "Error al procesar la imagen" });
    }

    // Extraer datos del formulario
    const {
      nombre,
      descripcion,
      tipo_peso,
      peso,
      envase,
      unidad,
      fecha_creacion,
      fecha_vencimiento,
      cantidad,
      instrucciones,
      calorias,
      grasas_totales,
      grasas_saturadas,
      carbohidratos,
      azucar,
      proteina,
      sodio,
      energia,
      precio,
      categoria_id,
      subcategoria_id,
    } = req.body;

    const seller_id = req.session.usuario.id;

    const sql = `
      INSERT INTO products (
        name, description, tipo_peso, peso, envase, unidad,
        creado, expirado, stock, reglas, calorias,
        grasas_totales, grasas_saturadas, carbohidratos, azucar,
        proteina, sodio, energia, price, img,
        seller_id, categoria_id, subcategoria_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        nombre,
        descripcion,
        tipo_peso,
        peso,
        envase,
        unidad,
        fecha_creacion,
        fecha_vencimiento,
        cantidad,
        instrucciones,
        calorias,
        grasas_totales,
        grasas_saturadas,
        carbohidratos,
        azucar,
        proteina,
        sodio,
        energia,
        precio,
        imgwebp, // Guardar imagen procesada
        seller_id,
        categoria_id,
        subcategoria_id,
      ],
      (err, result) => {
        if (err) {
          console.error("Error al insertar producto:", err);
          return res
            .status(500)
            .json({ error: "Error al registrar el producto" });
        }
        res.status(201).json({ message: "Producto registrado correctamente" });
      }
    );
  } catch (error) {
    console.error("Error general:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

exports.obtenerMisProductos = (req, res) => {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({ error: "No hay sesión activa del vendedor" });
  }
console.log("Sesión de usuario:", req.session.usuario);
    const sellerId = req.session.usuario.id;

  const sql = `
  SELECT
  p.*,
  tp.nombre AS nombre_tipo_peso,
  e.nombre AS nombre_envase,
  cat.nombre AS nombre_categoria,
  sub.nombre AS nombre_subcategoria
  FROM products p
  INNER JOIN tipo_peso tp ON p.tipo_peso = tp.id
  INNER JOIN envase e ON p.envase = e.id
  INNER JOIN categorias cat ON p.categoria_id = cat.id
  INNER JOIN subcategory sub ON p.subcategoria_id = sub.id
  WHERE p.seller_id = ?
  `;
  db.query(sql, [sellerId], (err, results) => {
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

exports.eliminarProducto = (req, res) => {
  if (!req.session || !req.session.vendedores) {
    return res.status(401).json({ error: "No hay sesión activa del vendedor" });
  }

  const sellerId = req.session.vendedores.id;
  const productId = req.params.id;
  console.log("🔍 Intentando eliminar producto ID:", productId, "para vendedor ID:", sellerId);

  const sql = "DELETE FROM products WHERE id = ? AND seller_id = ?";
  db.query(sql, [productId, sellerId], (err, result) => {
    console.log("Resultado de DELETE:", result);
    if (err) {
      console.error("ERROR AL ELIMINAR PRODUCTO:", err);
      return res
        .status(500)
        .json({ error: "Error al conectar con la base de datos" });
    }

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ error: "Producto no encontrado o no autorizado" });
    }

    res.status(200).json({ message: "Producto eliminado correctamente" });
  });
}