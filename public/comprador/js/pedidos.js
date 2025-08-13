// pedidos.js (Frontend)

// Función principal para cargar y renderizar el carrito
async function cargarCarrito() {
  try {
    const response = await fetch("/api/pedidos/items", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.mensaje || "Error al cargar el carrito");
    }

    const cartItems = await response.json();
    const cartItemsList = document.getElementById("cart-items-list");
    cartItemsList.innerHTML = "";

    let subtotal = 0;

    if (cartItems.length === 0) {
      cartItemsList.innerHTML =
        '<p class="empty-cart-message">Tu carrito está vacío.</p>';
    } else {
      cartItems.forEach((item) => {
        const totalItem = item.precio_unitario * item.cantidad;
        subtotal += totalItem;

        const itemCard = document.createElement("div");
        itemCard.classList.add("cart-item-card");
        itemCard.dataset.itemId = item.item_id;
        itemCard.dataset.itemPrice = item.precio_unitario; // Agregamos el precio unitario como data attribute

        itemCard.innerHTML = `
                    <img src="${item.imagen_producto}" alt="${
          item.nombre_producto
        }" class="item-image">
                    <div class="item-details">
                        <h3 class="item-name">${item.nombre_producto}</h3>
                        <p class="item-seller">Vendido por: ${
                          item.nombre_vendedor
                        }</p>
                        <div class="item-controls">
                            <div class="quantity-control">
                                <button class="quantity-btn" data-action="decrease">-</button>
                                <span class="item-quantity">${
                                  item.cantidad
                                }</span>
                                <button class="quantity-btn" data-action="increase">+</button>
                            </div>
                            <span class="item-price">$${totalItem.toFixed(
                              2
                            )}</span>
                        </div>
                    </div>
                    <button class="remove-btn" data-item-id="${
                      item.item_id
                    }"><i class="fas fa-trash-alt"></i></button>
                `;
        cartItemsList.appendChild(itemCard);
      });
    }

    document.getElementById("cart-subtotal").textContent = `$${subtotal.toFixed(
      2
    )}`;
    document.getElementById("cart-total").textContent = `$${subtotal.toFixed(
      2
    )}`;
  } catch (error) {
    console.error("Error al cargar el carrito:", error);
    const cartItemsList = document.getElementById("cart-items-list");
    cartItemsList.innerHTML = `<p class="error-message">${error.message}</p>`;
  }
}

// Función para recalcular los totales en el frontend
function recalcularTotales() {
  let nuevoSubtotal = 0;
  document.querySelectorAll(".cart-item-card").forEach((itemCard) => {
    const price = parseFloat(itemCard.dataset.itemPrice);
    const quantity = parseInt(
      itemCard.querySelector(".item-quantity").textContent,
      10
    );
    nuevoSubtotal += price * quantity;
  });

  document.getElementById(
    "cart-subtotal"
  ).textContent = `$${nuevoSubtotal.toFixed(2)}`;
  document.getElementById("cart-total").textContent = `$${nuevoSubtotal.toFixed(
    2
  )}`;
}

// Función que inicia el proceso de pago
async function iniciarPagoPayPal() {
  const subtotalElement = document.getElementById("cart-subtotal");
  const total = parseFloat(subtotalElement.textContent.replace("$", ""));

  if (total <= 0) {
    alert("Tu carrito está vacío. Agrega productos para proceder al pago.");
    return;
  }

  try {
    // Llama a tu backend para crear la orden de pago de PayPal
    const response = await fetch("/api/pedidos/create-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ total: total }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.mensaje || "Error al crear la orden de pago");
    }

    const order = await response.json();

    // Redirige al cliente a la página de PayPal para completar el pago
    window.location.href = order.links.find(
      (link) => link.rel === "approve"
    ).href;
  } catch (error) {
    console.error("Error al iniciar el pago con PayPal:", error);
    alert(
      "Ocurrió un error al procesar tu pago. Por favor, inténtalo de nuevo."
    );
  }
}

// Función para actualizar la cantidad de un ítem en el servidor
async function actualizarCantidadEnServidor(itemId, nuevaCantidad) {
  try {
    const response = await fetch("/api/pedidos/update-quantity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId, nuevaCantidad }),
    });

    if (!response.ok) {
      // Si el servidor falla, recarga el carrito para volver al estado anterior
      await cargarCarrito();
      const errorData = await response.json();
      throw new Error(errorData.mensaje || "Error al actualizar la cantidad");
    }
  } catch (error) {
    console.error("Error al actualizar la cantidad:", error);
    alert(error.message);
  }
}

// Función para eliminar un ítem del servidor
async function eliminarItemEnServidor(itemId) {
  try {
    const response = await fetch("/api/pedidos/remove-item", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.mensaje || "Error al eliminar el ítem");
    }

    // Si la eliminación es exitosa, volvemos a cargar el carrito
    await cargarCarrito();
  } catch (error) {
    console.error("Error al eliminar el ítem:", error);
    alert(error.message);
  }
}

// --- Manejo de eventos para los botones ---
// Agrega un "listener" al contenedor principal para manejar los clics
document.addEventListener("click", async (event) => {
  // Manejar botones de aumentar/disminuir cantidad
  if (event.target.closest(".quantity-btn")) {
    const btn = event.target.closest(".quantity-btn");
    const action = btn.dataset.action;
    const itemCard = btn.closest(".cart-item-card");
    const itemId = itemCard.dataset.itemId;
    const itemPrice = parseFloat(itemCard.dataset.itemPrice);

    const quantityElement = itemCard.querySelector(".item-quantity");
    let currentQuantity = parseInt(quantityElement.textContent, 10);
    let newQuantity = currentQuantity;

    if (action === "increase") {
      newQuantity = currentQuantity + 1;
    } else if (action === "decrease" && currentQuantity > 1) {
      newQuantity = currentQuantity - 1;
    } else if (action === "decrease" && currentQuantity === 1) {
      const confirmacion = confirm(
        "¿Quieres eliminar este producto del carrito?"
      );
      if (confirmacion) {
        await eliminarItemEnServidor(itemId);
        return;
      } else {
        return;
      }
    } else {
      return;
    }

    // Actualiza la cantidad y el precio en la interfaz inmediatamente
    quantityElement.textContent = newQuantity;
    const totalItemPriceElement = itemCard.querySelector(".item-price");
    totalItemPriceElement.textContent = `$${(newQuantity * itemPrice).toFixed(
      2
    )}`;

    // Recalcular los totales de forma local
    recalcularTotales();

    // Llama a la función del servidor para actualizar
    await actualizarCantidadEnServidor(itemId, newQuantity);
  }

  // Manejar botón de eliminar
  if (event.target.closest(".remove-btn")) {
    const btn = event.target.closest(".remove-btn");
    const itemId = btn.dataset.itemId;
    const confirmacion = confirm(
      "¿Estás seguro de que quieres eliminar este producto del carrito?"
    );
    if (confirmacion) {
      await eliminarItemEnServidor(itemId);
    }
  }

  // --- NUEVO: Manejar botón de pago con PayPal ---
  if (event.target.closest(".checkout-btn")) {
    await iniciarPagoPayPal();
  }
});

// Cargar el carrito al iniciar la página
document.addEventListener("DOMContentLoaded", cargarCarrito);
