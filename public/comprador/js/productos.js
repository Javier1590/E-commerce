let productosOriginales = [];
async function cargarProductos() {
  try {
    const res = await fetch("/api/comprador/productos");
    const productos = await res.json();

    const contenedorProductos = document.getElementById("contenedorProductos");
    contenedorProductos.innerHTML = ""; // Limpia productos anteriores

    if (productos.length === 0) {
      contenedorProductos.innerHTML = `<p class="mensaje-vacio">No hay productos disponibles.</p>`;
      return;
    }
    // Formatear fecha
    productos.forEach((producto) => {
      producto.creado = producto.creado.split("T")[0];
      producto.expirado = producto.expirado.split("T")[0];
    });

    productos.forEach((producto) => {
      const card = document.createElement("article");
      card.classList.add("producto-card");
      card.setAttribute("data-id", producto.id);

      card.innerHTML = `
        <div class="contenedor-img">
          <img src="${producto.img}" alt="Imagen de ${producto.name}" class="producto-imagen" loading="lazy" />
        </div>
        <h3 class="producto-nombre">${producto.name}</h3>
        <p class="producto-descripcion">${producto.description}</p>
        <p class="producto-peso">${producto.peso} ${producto.nombre_tipo_peso} </p>
        <p class="producto-precio">$${producto.price}</p>
        <div class="acciones">
          <button class="btnMasInfo" data-id="${producto.id}">Mas información</button>
        </div>
      `;
      const btnMasInfo = card.querySelector(".btnMasInfo");
      btnMasInfo.addEventListener("click", () => {
        const carrito = document.getElementById("contenedor-carrito");
        carrito.classList.remove("oculto");
        carrito.innerHTML = ""; // Limpiar contenido previo
        carrito.innerHTML = `
        <div class="agregar-carrito-producto">
          <div class="agregar-contenedor-img">
            <img src="${producto.img}" alt="${producto.name}" class="agregar-carrito-imagen">
          </div>
          <div class="agregar-carrito-info">
            <div class="agregar-contenedor-header">
              <h3 class="agregar-carrito-nombre">${producto.name}</h3>
              <p class="agregar-carrito-precio">$${producto.price}</p>
              <i data-id="close" class="fas fa-times agregar-carrito-cerrar"></i>
            </div>
            <p class="agregar-carrito-vendedor">Compañia: ${producto.nombre_vendedor}</p>
            <p class="agregar-carrito-categoria">Categoria: ${producto.nombre_categoria}</p>
            <p class="agregar-carrito-descripcion">${producto.description} con unidad de producto ${producto.unidad}</p>
            <div class="agregar-carrito-nutricion">
              <span>Calorías: ${producto.calorias}</span>
              <span>Grasa Sat.: ${producto.grasas_saturadas}</span>
              <span>Grasa Total: ${producto.grasas_totales}</span>
              <span>Carbs: ${producto.carbohidratos}</span>
              <span>Azúcar: ${producto.azucar}</span>
              <span>Proteína: ${producto.proteina}</span>
              <span>Sodio: ${producto.sodio}</span>
              <span>Energía: ${producto.energia}</span>
            </div>
            <div class="agregar-carrito-extra-info">
              <span>Fecha de creación: ${producto.creado}</span>
              <span>Vencimiento: ${producto.expirado}</span>
              <span>Cantidad: ${producto.stock}</span>
              <span>Reglas: ${producto.reglas}</span>
            </div>
            <div class="agregar-carrito-acciones">
              <button class="agregar-btn-agregar-carrito" data-id="${producto.id}">Agregar al carrito</button>
            </div>
          </div>
        </div>
        `;
        // Mostrar carrito
        carrito.classList.remove("oculto");
        // Cerrar carrito
        const btnCerrar = document.querySelector(".agregar-carrito-cerrar");
        btnCerrar.addEventListener("click", () => {
          carrito.innerHTML = "";
          carrito.classList.add("oculto");
        });
        // Agregar al carrito
        const btnAgregar = document.querySelector(
          ".agregar-btn-agregar-carrito"
        );
        btnAgregar.onclick = async () => {
          try {
            // Enviar dsatos de un producto al carrito
            const productoId = btnAgregar.getAttribute("data-id");

            const cantiadad = 1;
            const res = await fetch("/api/cart/agregar", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: productoId,
                cantidad: cantiadad,
              }),
            });
            if (!res.ok) {
              throw new Error("Error al agregar al carrito");
            }
            const data = await res.json();
            alert(`Se agregó el producto con éxito al carrito items.`);
            actualizarContadorCarrito();
          } catch (error) {
            console.error("Error al agregar al carrito:", error);
            alert("Error al agregar al carrito");
          }
        };
      });
      contenedorProductos.appendChild(card);
    });
  } catch (error) {
    console.error("Error al obtener los productos:", error);
  }
}
function actualizarContadorCarrito() {
  try {
    // Enviar dsatos de un producto al carrito
    const num = document.getElementById("cart-count");
    num.innerHTML = "";
    // Actualizar el número de items en el carrito
    fetch("/api/cart/comprobar")
      .then((response) => response.json())
      .then((data) => {
        num.innerHTML = data.message || 0;
      })
      .catch((error) => {
        console.error(
          "Error al obtener el número de items en el carrito:",
          error
        );
      });
  } catch (error) {
    console.error("Error al agregar al carrito:", error);
    alert("Error al agregar al carrito");
  }
}
const btnMostrarCompra = document.getElementById("cart-icon-compras");
btnMostrarCompra.addEventListener("click", mostrarCompra);
function mostrarCompra() {
  window.location.href = "/comprador/pages/pedidos.html";
}
document.addEventListener("DOMContentLoaded", () => {
  cargarProductos();
  actualizarContadorCarrito();
});
