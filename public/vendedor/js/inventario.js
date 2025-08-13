function initInventario() {
  cargarInventario();

  // Escuchar clics en los botones dentro de la tabla
  document.getElementById("tabla-inventario").addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-eliminar")) {
      const id = e.target.dataset.id;
      const confirmar = confirm("¿Deseas eliminar este producto?");
      if (!confirmar) return;

      try {
        const res = await fetch(`/api/productos/eliminarProducto/${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          e.target.closest("tr").remove();
          console.log("Producto eliminado correctamente.");
        } else {
          console.error("Error al eliminar el producto");
        }
      } catch (err) {
        console.error("Error de red al eliminar:", err);
      }
    }

    if (e.target.classList.contains("btn-editar")) {
      const id = e.target.dataset.id;
      console.log("Editar producto con ID:", id);
      // Aquí puedes abrir un modal con los datos o redirigir a otra vista
    }
  });
};

async function cargarInventario() {
  try {
    const res = await fetch("/api/productos/obtenerMisProductos");
    const productos = await res.json();

    const cuerpoTabla = document.getElementById("cuerpo-inventario");
    cuerpoTabla.innerHTML = "";

    productos.forEach((prod) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${prod.id}</td>
        <td>${prod.name}</td>
        <td>${prod.description}</td>
        <td>${prod.peso} ${prod.tipo_peso}</td>
        <td>${prod.unidad}</td>
        <td>${prod.nombre_envase}</td>
        <td>${prod.stock}</td>
        <td>$${prod.price}</td>
        <td>${formatearFecha(prod.creado)}</td>
        <td>${formatearFecha(prod.expirado)}</td>
        <td>
          <button class="btn-editar" data-id="${prod.id}"><i class="fa fa-edit"></i></button>
          <button class="btn-eliminar" data-id="${prod.id}"><i class="fa fa-trash"></i></button>
        </td>
      `;
      cuerpoTabla.appendChild(fila);
    });
  } catch (err) {
    console.error("Error al cargar inventario:", err);
  }
}

function formatearFecha(fechaStr) {
  const fecha = new Date(fechaStr);
  return fecha.toLocaleDateString();
}
