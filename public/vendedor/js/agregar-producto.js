const form = document.getElementById("formulario-producto");

// Manejar el envío del formulario de producto
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  console.log("Enviando datos del producto...");
  // Crear un objeto FormData para enviar los datos del formulario
  const formData = new FormData(form);

  // Validar antes de enviar
  if (!formData.get("imagen") || formData.get("imagen").size === 0) {
    alert("Por favor selecciona una imagen");
    return;
  }
  // Enviar los datos del formulario
  try {
    const res = await fetch("/api/productos/agregar-producto", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      // Redirigir al usuario a la página principal
      document.getElementById("espacio-modal").innerHTML = "";
      document.getElementById("espacio-modal").classList.add("oculta");
      window.location.href = "/vendedor/pages/perfil.html";
    } else {
      alert(`Error: ${res.message || "No se pudo registrar el producto."}`);
    }
  } catch (error) {
    console.error("Error al registrar:", error);
    alert("Ocurrió un error al enviar los datos de producto.");
  }
});
// Mapa de subcategorías por categoría_id
const subcategoriasPorCategoria = {
  1: [
    // Leche
    { id: 1, nombre: "Entera" },
    { id: 2, nombre: "Descremada" },
    { id: 3, nombre: "Semidescremada" },
    { id: 4, nombre: "UHT" },
    { id: 5, nombre: "Con chocolate" },
  ],
  2: [
    // Queso
    { id: 6, nombre: "Fresco" },
    { id: 7, nombre: "Curado" },
    { id: 8, nombre: "Mozzarella" },
    { id: 9, nombre: "Artesanal" },
    { id: 10, nombre: "Rallado" },
  ],
  3: [
    // Yogur
    { id: 11, nombre: "Natural" },
    { id: 12, nombre: "Con frutas" },
    { id: 13, nombre: "Bebible" },
    { id: 14, nombre: "Probiótico" },
  ],
  4: [
    // Crema
    { id: 15, nombre: "Crema ácida" },
    { id: 16, nombre: "Crema batida" },
    { id: 17, nombre: "Crema para cocinar" },
  ],
  5: [
    // Mantequilla
    { id: 18, nombre: "Con sal" },
    { id: 19, nombre: "Sin sal" },
    { id: 20, nombre: "Clarificada (ghee)" },
  ],
  6: [
    // Postres Lácteos
    { id: 21, nombre: "Flan" },
    { id: 22, nombre: "Arroz con leche" },
    { id: 23, nombre: "Pudín" },
    { id: 24, nombre: "Natillas" },
  ],
  7: [
    // Leches Alternativas
    { id: 25, nombre: "Leche de almendra" },
    { id: 26, nombre: "Leche de soja" },
    { id: 27, nombre: "Leche de avena" },
    { id: 28, nombre: "Leche de coco" },
  ],
};

const selectCategoria = document.getElementById("categoria");
const selectSubcategoria = document.getElementById("subcategoria");

selectCategoria.addEventListener("change", () => {
  const categoriaId = selectCategoria.value;

  // Limpiar subcategorías anteriores
  selectSubcategoria.innerHTML = `<option value="">Selecciona una subcategoría</option>`;

  if (categoriaId && subcategoriasPorCategoria[categoriaId]) {
    subcategoriasPorCategoria[categoriaId].forEach((subcat) => {
      const option = document.createElement("option");
      option.value = subcat.id;
      option.textContent = subcat.nombre;
      selectSubcategoria.appendChild(option);
    });
  }
});

// Cerrar modal
document.getElementById("btn-cancelar").addEventListener("click", () => {
  document.getElementById("espacio-modal").classList.add("oculta");
  document.getElementById("espacio-modal").innerHTML = "";
  document.getElementById("contenedor-productos").classList.remove("oculta");
  document.getElementById("header-productos").classList.remove("oculta");
});