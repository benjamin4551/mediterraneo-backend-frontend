// frontend/js/main.js
const API_BASE_URL = 'http://localhost:5000/api';

// Estado global de la aplicación
const AppState = {
  currentUser: null,
  cart: JSON.parse(localStorage.getItem('cart')) || [],
  currentOrder: null,
  products: []
};

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

async function initializeApp() {
  await checkAuthentication();
  initializeCart();
  loadUserPreferences();
  setupEventListeners();
}

// Verificar autenticación
async function checkAuthentication() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  if (token && user) {
    try {
      AppState.currentUser = JSON.parse(user);
      updateUIForAuthenticatedUser();
    } catch (error) {
      console.error('Error parsing user data:', error);
      logout();
    }
  } else {
    updateUIForUnauthenticatedUser();
  }
}

// Actualizar UI para usuario autenticado
function updateUIForAuthenticatedUser() {
  // Mostrar elementos para usuarios logueados
  const userElements = document.querySelectorAll('.user-only');
  userElements.forEach(el => el.style.display = 'block');

  // Ocultar elementos para invitados
  const guestElements = document.querySelectorAll('.guest-only');
  guestElements.forEach(el => el.style.display = 'none');

  // Actualizar nombre de usuario
  const userNameElements = document.querySelectorAll('.user-name');
  userNameElements.forEach(el => {
    el.textContent = AppState.currentUser.name;
  });

  // Actualizar rol de usuario
  const userRoleElements = document.querySelectorAll('.user-role');
  userRoleElements.forEach(el => {
    el.textContent = AppState.currentUser.role;
  });

  // Mostrar/ocultar elementos de admin
  if (AppState.currentUser.role === 'admin') {
    const adminElements = document.querySelectorAll('.admin-only');
    adminElements.forEach(el => el.style.display = 'block');
  }
}

// Actualizar UI para usuario no autenticado
function updateUIForUnauthenticatedUser() {
  const userElements = document.querySelectorAll('.user-only');
  userElements.forEach(el => el.style.display = 'none');

  const guestElements = document.querySelectorAll('.guest-only');
  guestElements.forEach(el => el.style.display = 'block');

  const adminElements = document.querySelectorAll('.admin-only');
  adminElements.forEach(el => el.style.display = 'none');
}

// Inicializar carrito
function initializeCart() {
  updateCartUI();
}

// Actualizar UI del carrito
function updateCartUI() {
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');
  const cartItems = document.getElementById('cartItems');

  if (cartCount) {
    cartCount.textContent = AppState.cart.reduce((total, item) => total + item.quantity, 0);
  }

  if (cartTotal) {
    cartTotal.textContent = `€${calculateCartTotal().toFixed(2)}`;
  }

  if (cartItems) {
    renderCartItems();
  }
}

// Calcular total del carrito
function calculateCartTotal() {
  return AppState.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Renderizar items del carrito
function renderCartItems() {
  const cartItems = document.getElementById('cartItems');
  if (!cartItems) return;

  if (AppState.cart.length === 0) {
    cartItems.innerHTML = `
      <div class="text-center py-4">
        <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
        <p class="text-muted">Tu carrito está vacío</p>
        <a href="catalogo.html" class="btn btn-primary">Ir al Catálogo</a>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = AppState.cart.map(item => `
    <div class="cart-item border-bottom pb-3 mb-3">
      <div class="d-flex align-items-center">
        <div class="item-image bg-primary rounded me-3 d-flex align-items-center justify-content-center text-white" 
             style="width: 60px; height: 60px;">
          <i class="fas fa-${getProductIcon(item.category)}"></i>
        </div>
        <div class="flex-grow-1">
          <h6 class="mb-1">${item.name}</h6>
          <p class="text-muted mb-2 small">${item.description}</p>
          <div class="d-flex justify-content-between align-items-center">
            <div class="quantity-controls d-flex align-items-center">
              <button class="btn btn-sm btn-outline-secondary" onclick="updateCartItemQuantity('${item.id}', ${item.quantity - 1})">
                <i class="fas fa-minus"></i>
              </button>
              <span class="mx-2 fw-bold">${item.quantity}</span>
              <button class="btn btn-sm btn-outline-secondary" onclick="updateCartItemQuantity('${item.id}', ${item.quantity + 1})">
                <i class="fas fa-plus"></i>
              </button>
            </div>
            <div class="text-end">
              <div class="fw-bold">€${(item.price * item.quantity).toFixed(2)}</div>
              <small class="text-muted">€${item.price.toFixed(2)} c/u</small>
            </div>
          </div>
        </div>
        <button class="btn btn-outline-danger btn-sm ms-3" onclick="removeFromCart('${item.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
  `).join('');

  // Actualizar resumen del pedido
  updateOrderSummary();
}

// Actualizar resumen del pedido
function updateOrderSummary() {
  const subtotalElement = document.getElementById('orderSubtotal');
  const shippingElement = document.getElementById('orderShipping');
  const taxElement = document.getElementById('orderTax');
  const totalElement = document.getElementById('orderTotal');

  if (subtotalElement) {
    const subtotal = calculateCartTotal();
    const shipping = subtotal > 30 ? 0 : 2.70;
    const tax = subtotal * 0.21;
    const total = subtotal + shipping + tax;

    subtotalElement.textContent = `€${subtotal.toFixed(2)}`;
    shippingElement.textContent = shipping === 0 ? 'Gratis' : `€${shipping.toFixed(2)}`;
    taxElement.textContent = `€${tax.toFixed(2)}`;
    totalElement.textContent = `€${total.toFixed(2)}`;
  }
}

// Agregar al carrito
function addToCart(product, quantity = 1) {
  console.log('🛒 Agregando producto:', product);
  
  // Asegurar que tenemos un ID
  const productId = product._id || product.id;
  
  const existingItem = AppState.cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
    console.log('📦 Cantidad actualizada:', existingItem);
  } else {
    const newItem = {
      id: productId,
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      quantity: quantity,
      image: product.images && product.images.length > 0 
        ? (typeof product.images[0] === 'string' ? product.images[0] : product.images[0].url) 
        : ''
    };
    AppState.cart.push(newItem);
    console.log('✅ Nuevo producto agregado:', newItem);
  }

  saveCart();
  updateCartUI();
  showNotification('✓ Producto agregado al carrito', 'success');
}

// Remover del carrito
function removeFromCart(productId) {
  AppState.cart = AppState.cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  showNotification('Producto removido del carrito', 'warning');
}

// Actualizar cantidad en carrito
function updateCartItemQuantity(productId, newQuantity) {
  if (newQuantity < 1) {
    removeFromCart(productId);
    return;
  }

  const item = AppState.cart.find(item => item.id === productId);
  if (item) {
    item.quantity = newQuantity;
    saveCart();
    updateCartUI();
  }
}

// Guardar carrito en localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(AppState.cart));
}

// Vaciar carrito
function clearCart() {
  AppState.cart = [];
  saveCart();
  updateCartUI();
}

// Mostrar notificación
function showNotification(message, type = 'info') {
  // Crear elemento de notificación
  const notification = document.createElement('div');
  notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
  notification.style.cssText = `
    top: 20px;
    right: 20px;
    z-index: 9999;
    min-width: 300px;
  `;
  notification.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  document.body.appendChild(notification);

  // Auto-remover después de 5 segundos
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 5000);
}

// Obtener ícono de producto
function getProductIcon(category) {
  const icons = {
    'Platos Principales': 'drumstick-bite',
    'Entradas': 'leaf',
    'Postres': 'ice-cream',
    'Bebidas': 'glass-martini-alt',
    'Acompañamientos': 'utensils',
    'Especialidades': 'star'
  };
  return icons[category] || 'utensils';
}

// Configurar event listeners
function setupEventListeners() {
  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  // Los event listeners del catálogo se configuran en catalogo.html
}

// Cerrar sesión
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  AppState.currentUser = null;
  window.location.href = 'iniciosesion.html';
}

// Debounce para búsqueda
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Cargar preferencias de usuario
function loadUserPreferences() {
  const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
  // Aplicar preferencias (tema, idioma, etc.)
  if (preferences.theme === 'dark') {
    document.body.classList.add('dark-theme');
  }
}

// Guardar preferencias de usuario
function saveUserPreferences(preferences) {
  localStorage.setItem('userPreferences', JSON.stringify(preferences));
}

// Formatear fecha
function formatDate(dateString) {
  const options = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateString).toLocaleDateString('es-ES', options);
}

// Formatear precio
function formatPrice(amount) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
}

// Clase para servicio de órdenes
class OrderService {
  static async getOrders(filters = {}) {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams(filters).toString();
      const response = await fetch(`${API_BASE_URL}/orders?${params}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  }

  static async getOrderById(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  }

  static async createOrder(orderData) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  static async updateOrder(id, orderData) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating order:', error);
      throw error;
    }
  }

  static async deleteOrder(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  }
}

// Manejar errores de API
function handleApiError(error) {
  console.error('API Error:', error);
  
  if (error.status === 401) {
    showNotification('Sesión expirada. Por favor, inicia sesión nuevamente.', 'warning');
    logout();
    return;
  }

  if (error.status === 403) {
    showNotification('No tienes permisos para realizar esta acción.', 'danger');
    return;
  }

  showNotification('Error de conexión. Por favor, intenta nuevamente.', 'danger');
}

// Exportar funciones globales
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCartItemQuantity = updateCartItemQuantity;
window.clearCart = clearCart;
window.showNotification = showNotification;
window.formatDate = formatDate;
window.formatPrice = formatPrice;

// Registrar ProductService solo si no existe (evitar redeclaraciones)
if (typeof window.ProductService === 'undefined') {
  window.ProductService = class ProductService {
    static async getProducts(filters = {}) {
      try {
        const params = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_BASE_URL}/products?${params}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
      }
    }

    static async getProductById(id) {
      try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`);
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
      }
    }

    static async createProduct(productData) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/products`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: productData
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || `Error: ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        console.error('Error creating product:', error);
        throw error;
      }
    }

    static async updateProduct(id, productData) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: productData
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || `Error: ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        console.error('Error updating product:', error);
        throw error;
      }
    }

    static async deleteProduct(id) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || `Error: ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        console.error('Error deleting product:', error);
        throw error;
      }
    }
  };
}
var ProductService = window.ProductService;