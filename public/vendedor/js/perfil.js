// Cargar contenido inicial
function detectarClicks() {
  document.addEventListener("click", function (event) {
    if (event.target.id === "pedidos") {
      cargarContenido("pedidos.html");
    } else if (event.target.id === "ventas") {
      cargarContenido("ventas.html");
    } else if (event.target.id === "productos") {
      cargarContenido("productos.html");
    } else if (event.target.id === "inventario") {
      cargarContenido("inventario.html");
    } else if (event.target.id === "cerrar-sesion") {
      CerrarSesion();
    } else if (event.target.id === "perfil") {
      montrarContenidoPrincipal();
    }
  });
}
function cargarContenido(rutaArchivo) {
  document.getElementById("container-principal").classList.add("oculto");
  fetch(rutaArchivo)
    .then((response) => {
      if (!response.ok) {
        throw new Error("No se pudo cargar el contenido.");
      }
      return response.text();
    })
    .then((html) => {
      document.getElementById("container-modal").innerHTML = html;
      // Eliminar script anterior si existe
      const scriptAntiguo = document.getElementById("script-dinamico-productos");
      if (scriptAntiguo) scriptAntiguo.remove();
      console.log("Contenido cargado:", rutaArchivo);
      // Cargar script dinámicamente según la ruta del archivo
      if (rutaArchivo === "productos.html") {
        const script = document.createElement("script");
        script.src = "/vendedor/js/productos.js";
        script.id = "script-dinamico-productos";
        script.onload = () => {
          if (typeof initProductos === "function") {
            initProductos(); // ← llamada directa a función exportada
          }
        };
        document.head.appendChild(script);
      }
      // Cargar script para inventario
      if (rutaArchivo === "inventario.html") {
        const script = document.createElement("script");
        script.src = "/vendedor/js/inventario.js";
        script.id = "script-dinamico-inventario";
        script.onload = () => {
          if (typeof initInventario === "function") {
            initInventario(); // ← llamada directa a función exportada
          }
          console.log("Script de inventario cargado.");
        };
        document.head.appendChild(script);
      }
    })
    .catch((error) => {
      document.getElementById("container-modal").innerHTML =
        "<p>Error al cargar la sección.</p>";
      console.error(error);
    });
}
// Mostrar contenido principal
function montrarContenidoPrincipal() {
  document.getElementById("container-principal").classList.remove("oculto");
  document.getElementById("container-modal").innerHTML = "";
}

// Cerrar sesión
function CerrarSesion() {
  // Limpiamos los datos del localStorage primero
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // Hacemos una petición GET simple a la API de logout
  fetch("/api/auth/logout", {
    method: "GET",
    credentials: "include" // Es importante para que se envíe la cookie de sesión
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Error en el servidor al cerrar sesión.");
      }
      return response.json();
    })
    .then((data) => {
      console.log(data.message);
      // Redirigir a la página de inicio una vez que el backend confirma
      window.location.href = "/index.html"; 
    })
    .catch((error) => {
      console.error("Error:", error);
      alert("No se pudo cerrar sesión. Por favor, inténtalo de nuevo.");
      // Incluso si falla, redirigimos para que el usuario no se quede atascado
      window.location.href = "/vendedor/pages/perfil.html";
    });
}

document.addEventListener("DOMContentLoaded", () => {
  detectarClicks();
});
