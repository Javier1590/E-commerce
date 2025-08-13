const form = document.getElementById("formulario-registro");
const formNew = document.getElementById("formulario-login");


// Detectar clicks en los enlaces de registro e inicio de sesión
document.getElementById("link-registro").addEventListener("click", mostrarRegistro);
document.getElementById("link-login").addEventListener("click", mostrarLogin);

function mostrarRegistro() {
  document.getElementById("contenedor-formulario-registro").classList.remove("oculto");
  document.getElementById("contenedor-formulario-login").classList.add("oculto");
}

function mostrarLogin() {
  document.getElementById("contenedor-formulario-registro").classList.add("oculto");
  document.getElementById("contenedor-formulario-login").classList.remove("oculto");
}
// Manejar el envío del formulario de registro
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const datos = {
    company_name: document.getElementById("company").value,
    name: document.getElementById("name").value,
    last_name: document.getElementById("last_name").value,
    phone: document.getElementById("phone").value,
    bank_account: document.getElementById("bank").value,
    location: document.getElementById("location").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    rol: "vendedor",
  };
  try {
    const res = await fetch("/api/auth/registrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    if (res.ok) {
      // Redirigir al usuario a la página principal
      window.location.href = "/vendedor/pages/perfil.html";
    } else {
      alert(`Error: ${res.message || "No se pudo registrar"}`);
    }
  } catch (error) {
    console.error("Error al registrar:", error);
    alert("Ocurrió un error al enviar los datos.");
  }
});

formNew.addEventListener("submit", async (e) => {
  e.preventDefault();
  const datos = {
    email: document.getElementById("correo").value,
    password: document.getElementById("contrasena").value,
    rol: "vendedor",
  };
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    if (res.ok) {
      // Redirigir al usuario a la página principal
      window.location.href = "/vendedor/pages/perfil.html";
    } else {
      alert(`Error: ${res.message || "No se pudo registrar"}`);
      console.error("Error al iniciar sesión:", res);
    }
  } catch (error) {
    console.error("Error al registrar:", error);
    alert("Ocurrió un error al enviar los datos.");
  }
});

