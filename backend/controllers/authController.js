const session = require("express-session");
const db = require("../models/db");
const bcrypt = require("bcrypt");

exports.login = async (req, res) => {
  const { email, password, rol } = req.body; // rol: cliente o vendedor

  // Validar datos de entrada
  if (!email || !password || !rol) {
    return res
      .status(400)
      .json({ message: "Faltan datos para iniciar sesión" });
  }

  // Conexión a la base de datos
  try {
    let tabla = rol === "vendedor" ? "vendedores" : "client";

    // Buscar usuario en la base de datos
    const sql = `
      SELECT * FROM ${tabla} WHERE email = ?
    `;
    db.query(sql, [email], async (err, rows) => {
      if (err) {
        console.error("Error al conectar con la base de datos:", err);
        return res
          .status(500)
          .json({ message: "Error al conectar con la base de datos" });
      }

      if (rows.length === 0) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      const user = rows[0];

      // Verificar la contraseña
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ message: "Contraseña incorrecta" });
      }

      // Geuardar sesion del usuario
      req.session.usuario = {
        id: user.id,
        name: user.name,
        last_name: user.last_name,
        email: user.email,
        rol: rol,
      };
      return res.status(200).json({ message: "Sesión iniciada correctamente" });
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

exports.registrar = async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    company_name,
    bank_account,
    location,
    rol,
  } = req.body;
  if (!rol || (rol !== "cliente" && rol !== "vendedor")) {
    return res.status(400).json({ message: "No se especificó el rol" });
  }
  try {
    const { email, password, rol } = req.body;
    // Validar datos de entrada
    if (!email || !password || !rol) {
      return res.status(400).json({ message: "Faltan datos para registrar" });
    }

    // Conexión a la base de datos
    try {
      let tabla = rol === "vendedor" ? "vendedores" : "client";
      if (rol === "vendedor") {
        const sql = `
          INSERT INTO ${tabla} (company_name, name, last_name, phone, bank_account, location, email, password)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        db.query(
          sql,
          [
            req.body.company_name,
            req.body.name,
            req.body.last_name,
            req.body.phone,
            req.body.bank_account,
            req.body.location,
            email,
            bcrypt.hashSync(password, 10),
          ],
          (err, result) => {
            if (err) {
              console.error("Error al registrar usuario:", err);
              return res
                .status(500)
                .json({ message: "Error al registrar usuario" });
            }
            res
              .status(201)
              .json({ message: "Usuario registrado correctamente" });
            // Guardar sesión del usuario vendedor
            req.session.usuario = {
              id: result.insertId, // Guardar ID del vendedor en la sesión
              name: req.body.name,
              last_name: req.body.last_name,
              email: email,
              rol: "vendedor",
            };
          }
        );
      } else {
        const sql = `
        INSERT INTO ${tabla} (name, last_name, email, password, phone)
        VALUES (?, ?, ?, ?, ?)
      `;
        db.query(
          sql,
          [
            req.body.name,
            req.body.last_name,
            email,
            bcrypt.hashSync(password, 10),
            req.body.phone,
          ],
          (err, result) => {
            if (err) {
              console.error("Error al registrar usuario:", err);
              return res
                .status(500)
                .json({ message: "Error al registrar usuario" });
            }
            res
              .status(201)
              .json({ message: "Usuario registrado correctamente" });
          }
        );
        // Guardar sesión del usuario cliente
        req.session.usuario = {
          id: result.id,
          name: req.body.name,
          last_name: req.body.last_name,
          email: email,
          rol: "cliente",
        };
      }
    } catch (error) {
      console.error("Error al registrar usuario:", error);
      return res.status(500).json({ message: "Error interno del servidor" });
    }
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

exports.cerrarSesion = (req, res) => {
  // Verificamos si existe una sesión activa
  if (req.session) {
    // Destruimos la sesión
    req.session.destroy((err) => {
      if (err) {
        // Si hay un error al destruir la sesión
        console.error("Error al cerrar sesión:", err);
        return res
          .status(500)
          .json({ message: "Error en el servidor al cerrar sesión." });
      } else {
        // La sesión se destruyó con éxito, redirigimos o respondemos
        res.clearCookie('connect.sid'); // Limpia la cookie de sesión del navegador
        return res.status(200).json({ message: "Sesión cerrada correctamente." });
      }
    });
  } else {
    // Si no hay una sesión activa, respondemos que ya está cerrada
    return res.status(200).json({ message: "No había una sesión activa para cerrar." });
  }
};