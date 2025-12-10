// frontend/js/orders.js
class OrderService {
  static async createOrder(orderData) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear orden');
      }

      return data;
    } catch (error) {
      console.error('Create order error:', error);
      throw error;
    }
  }

  static async getOrders(filters = {}) {
    try {
      const token = AuthService.getToken();
      const queryParams = new URLSearchParams(filters).toString();
      
      const response = await fetch(`${API_BASE_URL}/orders?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener órdenes');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get orders error:', error);
      throw error;
    }
  }

  static async getOrderById(id) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener orden');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get order error:', error);
      throw error;
    }
  }

  static async cancelOrder(id, reason) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE_URL}/orders/${id}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reason)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al cancelar orden');
      }

      return data;
    } catch (error) {
      console.error('Cancel order error:', error);
      throw error;
    }
  }
}

// Crear orden desde el carrito
async function createOrderFromCart(orderData) {
  try {
    // Preparar items para la orden
    const orderItems = AppState.cart.map(item => ({
      product: item.id,
      quantity: item.quantity
    }));

    const orderPayload = {
      items: orderItems,
      deliveryAddress: orderData.deliveryAddress,
      contactInfo: orderData.contactInfo,
      deliveryTime: orderData.deliveryTime,
      paymentMethod: orderData.paymentMethod,
      customerNotes: orderData.customerNotes
    };

    const result = await OrderService.createOrder(orderPayload);
    
    if (result.success) {
      // Limpiar carrito
      clearCart();
      
      // Mostrar confirmación
      showOrderConfirmation(result.data.order);
      
      return result;
    } else {
      throw new Error(result.message || 'Error al crear orden');
    }
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

// Mostrar confirmación de orden
function showOrderConfirmation(order) {
  const modal = new bootstrap.Modal(document.getElementById('orderConfirmationModal'));
  
  document.getElementById('confirmationOrderNumber').textContent = order.orderNumber;
  document.getElementById('confirmationOrderTotal').textContent = formatPrice(order.totalAmount);
  document.getElementById('confirmationEstimatedTime').textContent = '30-45 minutos';
  
  modal.show();
}

// Cargar órdenes del usuario
async function loadUserOrders() {
  if (!AuthService.isAuthenticated()) {
    showNotification('Por favor inicia sesión para ver tus órdenes', 'warning');
    window.location.href = 'iniciosesion.html';
    return;
  }

  const ordersContainer = document.getElementById('ordersContainer');
  if (!ordersContainer) return;

  ordersContainer.innerHTML = `
    <div class="text-center">
      <div class="spinner"></div>
      <p>Cargando tus órdenes...</p>
    </div>
  `;

  try {
    const response = await OrderService.getOrders();
    const orders = response.data?.orders || response;

    if (orders.length === 0) {
      ordersContainer.innerHTML = `
        <div class="text-center py-5">
          <i class="fas fa-shopping-bag fa-3x text-muted mb-3"></i>
          <h4 class="text-muted">No tienes órdenes aún</h4>
          <p class="text-muted">¡Realiza tu primer pedido!</p>
          <a href="catalogo.html" class="btn btn-primary">Ir al Catálogo</a>
        </div>
      `;
      return;
    }

    renderUserOrders(orders);
  } catch (error) {
    console.error('Error loading orders:', error);
    ordersContainer.innerHTML = `
      <div class="text-center py-5">
        <i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i>
        <h4 class="text-danger">Error al cargar órdenes</h4>
        <p class="text-muted">Por favor, intenta nuevamente.</p>
        <button class="btn btn-primary mt-2" onclick="loadUserOrders()">
          <i class="fas fa-redo"></i> Reintentar
        </button>
      </div>
    `;
  }
}

// Renderizar órdenes del usuario
function renderUserOrders(orders) {
  const ordersContainer = document.getElementById('ordersContainer');
  if (!ordersContainer) return;

  ordersContainer.innerHTML = orders.map(order => `
    <div class="order-card card mb-4">
      <div class="card-header bg-light">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-0">Orden #${order.orderNumber}</h5>
            <small class="text-muted">${formatDate(order.createdAt)}</small>
          </div>
          <div>
            <span class="badge ${getStatusBadgeClass(order.status)}">${getStatusText(order.status)}</span>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-8">
            <h6>Productos:</h6>
            ${order.items.map(item => `
              <div class="d-flex align-items-center mb-2">
                <div class="item-image bg-primary rounded me-3 d-flex align-items-center justify-content-center text-white" 
                     style="width: 40px; height: 40px;">
                  <i class="fas fa-${getProductIcon(item.product?.category)}"></i>
                </div>
                <div class="flex-grow-1">
                  <div class="fw-bold">${item.product?.name}</div>
                  <small class="text-muted">Cantidad: ${item.quantity} × €${item.price.toFixed(2)}</small>
                </div>
                <div class="fw-bold">€${(item.price * item.quantity).toFixed(2)}</div>
              </div>
            `).join('')}
          </div>
          <div class="col-md-4">
            <div class="order-summary">
              <div class="d-flex justify-content-between mb-2">
                <span>Subtotal:</span>
                <span>€${order.subtotal.toFixed(2)}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Envío:</span>
                <span>${order.shippingFee === 0 ? 'Gratis' : `€${order.shippingFee.toFixed(2)}`}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Impuestos:</span>
                <span>€${order.taxAmount.toFixed(2)}</span>
              </div>
              <hr>
              <div class="d-flex justify-content-between fw-bold">
                <span>Total:</span>
                <span>€${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
            
            <div class="mt-3">
              ${order.canBeCancelled ? `
                <button class="btn btn-outline-danger btn-sm w-100" onclick="cancelOrder('${order._id}')">
                  <i class="fas fa-times-circle me-1"></i> Cancelar Orden
                </button>
              ` : ''}
              
              ${order.canBeRated ? `
                <button class="btn btn-outline-primary btn-sm w-100 mt-2" onclick="rateOrder('${order._id}')">
                  <i class="fas fa-star me-1"></i> Calificar
                </button>
              ` : ''}
              
              <button class="btn btn-outline-secondary btn-sm w-100 mt-2" onclick="viewOrderDetails('${order._id}')">
                <i class="fas fa-eye me-1"></i> Ver Detalles
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Obtener clase CSS para el badge de estado
function getStatusBadgeClass(status) {
  const classes = {
    'pending': 'badge-warning',
    'confirmed': 'badge-info',
    'preparing': 'badge-primary',
    'ready': 'badge-success',
    'on_the_way': 'badge-success',
    'delivered': 'badge-success',
    'cancelled': 'badge-danger',
    'refunded': 'badge-secondary'
  };
  return classes[status] || 'badge-secondary';
}

// Obtener texto para el estado
function getStatusText(status) {
  const texts = {
    'pending': 'Pendiente',
    'confirmed': 'Confirmado',
    'preparing': 'En Preparación',
    'ready': 'Listo',
    'on_the_way': 'En Camino',
    'delivered': 'Entregado',
    'cancelled': 'Cancelado',
    'refunded': 'Reembolsado'
  };
  return texts[status] || status;
}

// Cancelar orden
async function cancelOrder(orderId) {
  if (!confirm('¿Estás seguro de que deseas cancelar esta orden?')) {
    return;
  }

  try {
    const reason = {
      reason: 'Cancelado por el cliente',
      note: 'El cliente canceló la orden desde la aplicación web'
    };

    const result = await OrderService.cancelOrder(orderId, reason);
    
    showNotification('Orden cancelada exitosamente', 'success');
    
    // Recargar órdenes
    setTimeout(() => {
      loadUserOrders();
    }, 1000);
    
  } catch (error) {
    console.error('Error cancelling order:', error);
    showNotification(error.message, 'danger');
  }
}

// Ver detalles de orden
function viewOrderDetails(orderId) {
  window.location.href = `detalles-orden.html?id=${orderId}`;
}

// Calificar orden
function rateOrder(orderId) {
  // Implementar calificación de orden
  showNotification('Funcionalidad de calificación en desarrollo', 'info');
}

// Inicializar página de órdenes
if (window.location.pathname.includes('mis-ordenes.html')) {
  document.addEventListener('DOMContentLoaded', function() {
    loadUserOrders();
  });
}

// Inicializar página de checkout
if (window.location.pathname.includes('pagoenlinea.html')) {
  document.addEventListener('DOMContentLoaded', function() {
    initializeCheckout();
  });
}

// Inicializar checkout
function initializeCheckout() {
  if (AppState.cart.length === 0) {
    showNotification('Tu carrito está vacío', 'warning');
    window.location.href = 'catalogo.html';
    return;
  }

  updateOrderSummary();
  loadUserAddresses();
}

// Cargar direcciones del usuario
async function loadUserAddresses() {
  if (!AuthService.isAuthenticated()) {
    return;
  }

  try {
    const user = await AuthService.getCurrentUser();
    if (user && user.address) {
      populateAddressForm(user.address);
    }
  } catch (error) {
    console.error('Error loading user addresses:', error);
  }
}

// Llenar formulario de dirección
function populateAddressForm(address) {
  const streetInput = document.getElementById('deliveryStreet');
  const cityInput = document.getElementById('deliveryCity');
  const zipCodeInput = document.getElementById('deliveryZipCode');

  if (streetInput && address.street) streetInput.value = address.street;
  if (cityInput && address.city) cityInput.value = address.city;
  if (zipCodeInput && address.zipCode) zipCodeInput.value = address.zipCode;
}

// Procesar pago
async function processPayment(paymentData) {
  try {
    // Validar datos de envío
    const deliveryAddress = {
      street: document.getElementById('deliveryStreet').value,
      city: document.getElementById('deliveryCity').value,
      zipCode: document.getElementById('deliveryZipCode').value,
      references: document.getElementById('deliveryReferences').value
    };

    const contactInfo = {
      phone: document.getElementById('contactPhone').value,
      email: AppState.currentUser ? AppState.currentUser.email : document.getElementById('contactEmail').value,
      contactName: AppState.currentUser ? AppState.currentUser.name : document.getElementById('contactName').value
    };

    const deliveryTime = {
      preferred: document.getElementById('deliveryTime').value
    };

    const orderData = {
      deliveryAddress,
      contactInfo,
      deliveryTime,
      paymentMethod: paymentData.method,
      customerNotes: document.getElementById('customerNotes')?.value || ''
    };

    const result = await createOrderFromCart(orderData);
    return result;

  } catch (error) {
    console.error('Error processing payment:', error);
    throw error;
  }
}

// Manejar pago con tarjeta
async function handleCardPayment(cardData) {
  const submitBtn = document.querySelector('#paymentForm button[type="submit"]');
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando Pago...';

  try {
    // Simular procesamiento de pago con tarjeta
    await new Promise(resolve => setTimeout(resolve, 2000));

    const paymentData = {
      method: 'card',
      card: cardData
    };

    const result = await processPayment(paymentData);
    
    showNotification('¡Pago procesado exitosamente!', 'success');
    return result;
    
  } catch (error) {
    showNotification(error.message, 'danger');
    throw error;
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-lock me-2"></i> Realizar Pago';
  }
}