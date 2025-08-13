const express = require("express");
const sesion = require("express-session");
const path = require("path");
const dotenv = require("dotenv");
const cors = require("cors");
const MySQLstore = require("express-mysql-session")(sesion);
dotenv.config();

// Configuración del almacenamiento de sesiones
const sessionStore = new MySQLstore({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de la sesión vendedor
app.use(
  // Configuración de la sesión vendedor
  sesion({
    key: "mi-sesion",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 365 }, // 365 días
  })
);

// Conexion a rutas externas
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; " +
      "script-src 'self' https://kit.fontawesome.com https://www.paypal.com; " +
      "style-src 'self' https://ka-f.fontawesome.com https://www.gstatic.com 'unsafe-inline'; " +
      "font-src 'self' https://ka-f.fontawesome.com; " +
      "connect-src 'self' https://ka-f.fontawesome.com https://api-m.sandbox.paypal.com https://www.sandbox.paypal.com; " +
      "img-src 'self' data:;" 
  );
  next();
});

// Rutas públicas (estáticas)
app.use(express.static(path.join(__dirname, "../public")));

// Rutas de vista
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "../public/index.html"))
);

// Rutas API
app.use("/api/auth", require("./router/authRoutes"));
app.use("/api/productos", require("./router/productosRouter"));
app.use("/api/comprador", require("./router/compradorRouter"));
app.use("/api/cart", require("./router/cartRouter"));
app.use("/api/pedidos", require("./router/pedidosRouter"));
// Servidor 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { 
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
