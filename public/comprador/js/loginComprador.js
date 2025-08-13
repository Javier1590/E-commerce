
const form = document.getElementById("formulario-registro");
const formU = document.getElementById("formulario-usuario");
const contenedorform = document.getElementById("contenedor-formulario-registro");
const contenedorformU = document.getElementById("contenedor-formulario-login");
// Manejar el envío del formulario de registro
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    name: document.getElementById("nombre").value,
    last_name: document.getElementById("apellido").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    phone: document.getElementById("phone").value,
    shipping_address: document.getElementById("ubicacion").value,
    rol: "cliente",
  };

  try {
    const res = await fetch("/api/auth/registrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });

    if (res.ok) {
      // Redirigir al usuario a la página principal
      window.location.href = "/index.html"; // Cambia '/' si tu ruta principal es otra, como '/inicio' o '/home'
    } else {
      alert(`Error: ${resultado.message || "No se pudo registrar"}`);
    }
  } catch (error) {
    console.error("Error al registrar:", error);
    alert("Ocurrió un error al enviar los datos.");
  }
});

// Manejar el envío del formulario de ingreso
formU.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    email: document.getElementById("correo").value,
    password: document.getElementById("contrasena").value,
    rol: "cliente",
  };

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });

    const resultado = await res.json();
    console.log(resultado);

    if (res.ok) {
      // Redirigir al usuario a la página principal
      window.location.href = "/index.html"; // Cambia '/' si tu ruta principal es otra, como '/inicio' o '/home'
    } else {
      alert(`Error: ${resultado.message || "No se pudo registrar"}`);
    }
  } catch (error) {
    console.error("Error al registrar:", error);
    alert("Ocurrió un error al enviar los datos.");
  }
});

// Manejar el cambio entre formularios de registro e inicio de sesión
document.getElementById("link-registro").addEventListener("click", (e) => {
  e.preventDefault();
  mostrarRegistro();
});

document.getElementById("link-login").addEventListener("click", (e) => {
  e.preventDefault();
  mostrarUsuario();
});

function mostrarRegistro() {
  contenedorform.classList.remove("oculto");
  contenedorformU.classList.add("oculto");
}

function mostrarUsuario() {   
  contenedorform.classList.add("oculto");
  contenedorformU.classList.remove("oculto");
}
