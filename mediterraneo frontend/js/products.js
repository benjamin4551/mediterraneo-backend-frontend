// frontend/js/products.js
if (typeof window.ProductService === 'undefined') {
  window.ProductService = class ProductService {
    static async getProducts(filters = {}) {
      try {
        const queryParams = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_BASE_URL}/products?${queryParams}`);

        if (!response.ok) {
          throw new Error('Error al obtener productos');
        }

        return await response.json();
      } catch (error) {
        console.error('Get products error:', error);
        throw error;
      }
    }

  static async getProduct(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`);
      
      if (!response.ok) {
        throw new Error('Error al obtener producto');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get product error:', error);
      throw error;
    }
  }

  static async createProduct(productData) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear producto');
      }

      return data;
    } catch (error) {
      console.error('Create product error:', error);
      throw error;
    }
  }

  static async updateProduct(id, productData) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar producto');
      }

      return data;
    } catch (error) {
      console.error('Update product error:', error);
      throw error;
    }
  }

  static async deleteProduct(id) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al eliminar producto');
      }

      return data;
    } catch (error) {
      console.error('Delete product error:', error);
      throw error;
    }
    }
  };
}
var ProductService = window.ProductService;

// Cargar productos en el catálogo
async function loadProducts(filters = {}) {
  const productsContainer = document.getElementById('productsContainer');
  if (!productsContainer) return;

  // Mostrar loading
  productsContainer.innerHTML = `
    <div class="col-12 text-center">
      <div class="spinner"></div>
      <p>Cargando productos...</p>
    </div>
  `;

  try {
    const response = await ProductService.getProducts(filters);
    AppState.products = response.data || response;

    if (AppState.products.length === 0) {
      productsContainer.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="fas fa-search fa-3x text-muted mb-3"></i>
          <h4 class="text-muted">No se encontraron productos</h4>
          <p class="text-muted">Intenta con otros filtros o términos de búsqueda.</p>
        </div>
      `;
      return;
    }

    renderProducts(AppState.products);
  } catch (error) {
    console.error('Error loading products:', error);
    productsContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i>
        <h4 class="text-danger">Error al cargar productos</h4>
        <p class="text-muted">Por favor, intenta nuevamente.</p>
        <button class="btn btn-primary mt-2" onclick="loadProducts()">
          <i class="fas fa-redo"></i> Reintentar
        </button>
      </div>
    `;
  }
}

// Renderizar productos
function renderProducts(products) {
  const productsContainer = document.getElementById('productsContainer');
  if (!productsContainer) return;

  productsContainer.innerHTML = products.map(product => `
    <div class="col-lg-4 col-md-6 mb-4">
      <div class="product-card fade-in">
        <div class="product-image" style="background: linear-gradient(45deg, #2c5aa0, #4a7bc8);">
          <i class="fas fa-${getProductIcon(product.category)}"></i>
          ${product.onSale ? '<div class="product-badge">¡OFERTA!</div>' : ''}
          ${product.outOfStock ? '<div class="product-badge bg-danger">AGOTADO</div>' : ''}
        </div>
        <div class="product-info">
          <h5>${product.name}</h5>
          <p class="text-muted small">${product.shortDescription || product.description.substring(0, 100)}...</p>
          
          <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
              <span class="price-tag">€${product.price.toFixed(2)}</span>
              ${product.originalPrice && product.originalPrice > product.price ? 
                `<small class="text-muted ms-2"><del>€${product.originalPrice.toFixed(2)}</del></small>
                 <small class="badge bg-danger ms-1">-${product.discountPercentage}%</small>` : ''}
            </div>
            <div class="text-warning small">
              <i class="fas fa-star"></i>
              <span>${product.ratings?.average?.toFixed(1) || '0.0'}</span>
            </div>
          </div>

          <div class="product-specs small text-muted mb-3">
            <div class="d-flex justify-content-between">
              <span><i class="fas fa-clock me-1"></i> ${product.preparationTime} min</span>
              <span><i class="fas fa-fire me-1"></i> ${product.calories || 'N/A'} cal</span>
              <span><i class="fas fa-box me-1"></i> ${product.stock} disp.</span>
            </div>
          </div>

          <div class="d-flex gap-2">
            <button class="btn btn-primary btn-sm flex-fill" 
                    onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')}, 1)"
                    ${product.outOfStock ? 'disabled' : ''}>
              <i class="fas fa-plus me-1"></i> Agregar
            </button>
            <button class="btn btn-outline-primary btn-sm" 
                    onclick="viewProductDetails('${product._id}')">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Ver detalles del producto
function viewProductDetails(productId) {
  window.location.href = `vistadetallada.html?id=${productId}`;
}

// Buscar productos
async function searchProducts() {
  const searchInput = document.getElementById('searchInput');
  const searchTerm = searchInput ? searchInput.value.trim() : '';

  const filters = {};
  if (searchTerm) {
    filters.search = searchTerm;
  }

  await loadProducts(filters);
}

// Aplicar filtros
async function applyFilters() {
  const categoryFilter = document.getElementById('categoryFilter');
  const priceFilter = document.getElementById('priceFilter');

  const filters = {};

  if (categoryFilter && categoryFilter.value !== 'all') {
    filters.category = categoryFilter.value;
  }

  if (priceFilter && priceFilter.value !== 'all') {
    const [min, max] = priceFilter.value.split('-').map(Number);
    filters.minPrice = min;
    if (max < 100) { // Asumiendo que "30-100" es el rango máximo
      filters.maxPrice = max;
    }
    // Para "Más de €30" no se establece maxPrice
  }

  await loadProducts(filters);
}

// Cargar detalles del producto en la página de vista detallada
async function loadProductDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    showNotification('Producto no encontrado', 'danger');
    window.location.href = 'catalogo.html';
    return;
  }

  try {
    const response = await ProductService.getProduct(productId);
    const product = response.data || response;

    renderProductDetails(product);
  } catch (error) {
    console.error('Error loading product details:', error);
    showNotification('Error al cargar el producto', 'danger');
    window.location.href = 'catalogo.html';
  }
}

// Renderizar detalles del producto
function renderProductDetails(product) {
  document.title = `${product.name} - Mediterráneo`;

  const container = document.getElementById('productDetails');
  if (!container) return;

  container.innerHTML = `
    <div class="row">
      <div class="col-lg-6">
        <div class="product-image-large">
          <div class="main-image">
            <i class="fas fa-${getProductIcon(product.category)}"></i>
          </div>
        </div>
      </div>
      <div class="col-lg-6">
        <h1>${product.name}</h1>
        <div class="rating mb-3">
          <span class="text-warning">
            ${generateStarRating(product.ratings?.average || 0)}
          </span>
          <span class="text-muted ms-2">(${product.ratings?.count || 0} reseñas)</span>
        </div>

        <div class="price-section mb-4">
          <h2 class="text-primary">€${product.price.toFixed(2)}</h2>
          ${product.originalPrice && product.originalPrice > product.price ? `
            <div class="d-flex align-items-center">
              <span class="text-muted me-2"><del>€${product.originalPrice.toFixed(2)}</del></span>
              <span class="badge bg-danger">Ahorra ${product.discountPercentage}%</span>
            </div>
          ` : ''}
        </div>

        <div class="product-meta mb-4">
          <div class="row text-center">
            <div class="col-4">
              <i class="fas fa-clock text-primary mb-2"></i>
              <div class="fw-bold">${product.preparationTime} min</div>
              <small class="text-muted">Preparación</small>
            </div>
            <div class="col-4">
              <i class="fas fa-fire text-warning mb-2"></i>
              <div class="fw-bold">${product.calories || 'N/A'}</div>
              <small class="text-muted">Calorías</small>
            </div>
            <div class="col-4">
              <i class="fas fa-box text-success mb-2"></i>
              <div class="fw-bold ${product.stock === 0 ? 'text-danger' : 'text-success'}">
                ${product.stock === 0 ? 'Agotado' : `${product.stock} disp.`}
              </div>
              <small class="text-muted">Stock</small>
            </div>
          </div>
        </div>

        <div class="description-section mb-4">
          <h5>Descripción</h5>
          <p>${product.description}</p>
        </div>

        ${product.ingredients && product.ingredients.length > 0 ? `
          <div class="ingredients-section mb-4">
            <h5>Ingredientes</h5>
            <div class="row">
              ${product.ingredients.map(ingredient => `
                <div class="col-md-6">
                  <i class="fas fa-check text-success me-2"></i>
                  ${ingredient.name}${ingredient.quantity ? ` (${ingredient.quantity})` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="action-section">
          <div class="row align-items-center">
            <div class="col-md-4 mb-3">
              <label class="form-label fw-bold">Cantidad</label>
              <div class="input-group">
                <button class="btn btn-outline-secondary" type="button" onclick="updateProductQuantity(-1)">-</button>
                <input type="text" class="form-control text-center" id="productQuantity" value="1">
                <button class="btn btn-outline-secondary" type="button" onclick="updateProductQuantity(1)">+</button>
              </div>
            </div>
            <div class="col-md-8">
              <div class="d-grid gap-2">
                <button class="btn btn-primary btn-lg" onclick="addToCartFromDetails(${JSON.stringify(product).replace(/"/g, '&quot;')})" 
                        ${product.stock === 0 ? 'disabled' : ''}>
                  <i class="fas fa-shopping-cart me-2"></i>
                  ${product.stock === 0 ? 'Agotado' : `Agregar al Carrito - €${product.price.toFixed(2)}`}
                </button>
                <button class="btn btn-outline-primary" onclick="addToWishlist('${product._id}')">
                  <i class="fas fa-heart me-2"></i>Agregar a Favoritos
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Generar estrellas de rating
function generateStarRating(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  let stars = '';
  for (let i = 0; i < fullStars; i++) {
    stars += '<i class="fas fa-star"></i>';
  }
  if (halfStar) {
    stars += '<i class="fas fa-star-half-alt"></i>';
  }
  for (let i = 0; i < emptyStars; i++) {
    stars += '<i class="far fa-star"></i>';
  }

  return stars;
}

// Actualizar cantidad en detalles de producto
function updateProductQuantity(change) {
  const quantityInput = document.getElementById('productQuantity');
  if (!quantityInput) return;

  let quantity = parseInt(quantityInput.value) + change;
  if (quantity < 1) quantity = 1;

  quantityInput.value = quantity;
}

// Agregar al carrito desde detalles
function addToCartFromDetails(product) {
  const quantityInput = document.getElementById('productQuantity');
  const quantity = quantityInput ? parseInt(quantityInput.value) : 1;

  addToCart(product, quantity);
}

// Agregar a lista de deseos
function addToWishlist(productId) {
  if (!AuthService.isAuthenticated()) {
    showNotification('Por favor inicia sesión para agregar a favoritos', 'warning');
    return;
  }

  // Implementar lógica de lista de deseos
  showNotification('Producto agregado a favoritos', 'success');
}

// Inicializar página de productos
if (window.location.pathname.includes('catalogo.html')) {
  document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
  });
}

// Inicializar página de detalles de producto
if (window.location.pathname.includes('vistadetallada.html')) {
  document.addEventListener('DOMContentLoaded', function() {
    loadProductDetails();
  });
}