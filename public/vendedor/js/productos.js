function initProductos() {
  cargarProductos();

  document.getElementById("contenedor-productos").addEventListener("click", async (event) => {
    if (event.target.classList.contains("btn-eliminar")) {
      const id = event.target.dataset.id;

      const confirmacion = confirm("¿Estás seguro de que quieres eliminar este producto?");
      if (!confirmacion) return;

      try {
        const res = await fetch(`/api/productos/eliminarProducto/${id}`, {
          method: "DELETE",
        });

        if (res.ok) {
          event.target.closest(".producto-card").remove();
          console.log("Producto eliminado correctamente");
        } else {
          console.error("Error al eliminar producto");
        }
      } catch (error) {
        console.error("Error al conectar con el backend:", error);
      }
    }
  });
  document.getElementById("agregar-producto").addEventListener("click", () => {
    cargarModalAgregarProducto();
  });
}

async function cargarProductos() {
  try {
    const res = await fetch("/api/productos/obtenerMisProductos");
    const productos = await res.json();

    const contenedor = document.getElementById("contenedor-productos");
    contenedor.innerHTML = ""; // Limpia productos anteriores

    productos.forEach((producto) => {
      const card = document.createElement("div");
      card.classList.add("producto-card");

      card.innerHTML = `
        <div class="contenedor-img">
          <img src="${producto.img}" alt="${producto.name}" class="producto-imagen">
        </div>
        <h3 class="producto-nombre">${producto.name}</h3>
        <p class="producto-precio">$${producto.price}</p>
        <span class="producto-peso">${producto.peso}</span>
        <span class="producto-tipo-peso">${producto.nombre_tipo_peso}</span>
        <p class="producto-unidad">${producto.unidad}</p>
        <p class="producto-envase">ENVASE: ${producto.nombre_envase}</p>
        <p class="producto-categoria">${producto.nombre_categoria}</p>
        <p class="producto-descripcion">${producto.description}</p>
      `;

      contenedor.appendChild(card);
    });
  } catch (error) {
    console.error("Error al obtener los productos:", error);
  }
}
function cargarModalAgregarProducto() {
  document.getElementById("contenedor-productos").classList.add("oculta");
  document.getElementById("header-productos").classList.add("oculta");
  const modal = document.getElementById("espacio-modal");
  modal.classList.remove("oculta");

  fetch("/vendedor/pages/agregar-producto.html")
    .then(res => res.text())
    .then(html => {
      modal.innerHTML = html;

      const script = document.createElement("script");
      script.src = "/vendedor/js/agregar-producto.js";
      script.id = "agregar-producto-js";
      document.body.appendChild(script);
    })
    .catch(err => {
      modal.innerHTML = "<p>Error al cargar el formulario</p>";
      console.error(err);
    });
}
