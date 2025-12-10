// ===== GESTIÓN SIMPLE DEL CARRITO =====
// Versión simplificada sin dependencias externas

const CartManager = {
    // Inicializar el carrito
    init() {
        this.loadCartFromStorage();
        this.setupEventListeners();
        this.updateCartUI();
        console.log('🛒 CartManager inicializado');
    },

    // Cargar carrito desde localStorage
    loadCartFromStorage() {
        try {
            const savedCart = localStorage.getItem('cart');
            if (savedCart) {
                AppState.cart = JSON.parse(savedCart);
                console.log('✅ Carrito cargado:', AppState.cart);
            } else {
                AppState.cart = [];
            }
        } catch (error) {
            console.error('Error cargando carrito:', error);
            AppState.cart = [];
        }
    },

    // Guardar carrito en localStorage
    saveCart() {
        try {
            localStorage.setItem('cart', JSON.stringify(AppState.cart));
            return true;
        } catch (error) {
            console.error('Error guardando carrito:', error);
            return false;
        }
    },

    // Configurar event listeners
    setupEventListeners() {
        // Botones de agregar al carrito
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-add-to-cart]')) {
                const button = e.target.closest('[data-add-to-cart]');
                this.handleAddToCart(button);
            }

            // Controles de cantidad
            if (e.target.closest('[data-cart-decrease]')) {
                const button = e.target.closest('[data-cart-decrease]');
                this.handleQuantityChange(button, -1);
            }

            if (e.target.closest('[data-cart-increase]')) {
                const button = e.target.closest('[data-cart-increase]');
                this.handleQuantityChange(button, 1);
            }

            // Eliminar item
            if (e.target.closest('[data-cart-remove]')) {
                const button = e.target.closest('[data-cart-remove]');
                this.handleRemoveItem(button);
            }

            // Vaciar carrito
            if (e.target.closest('[data-cart-clear]')) {
                this.handleClearCart();
            }
        });

        // Sincronizar entre pestañas
        window.addEventListener('storage', (e) => {
            if (e.key === 'cart') {
                this.loadCartFromStorage();
                this.updateCartUI();
            }
        });
    },

    // Manejar agregar al carrito
    async handleAddToCart(button) {
        const productId = button.dataset.productId;
        const quantity = parseInt(button.dataset.quantity) || 1;

        try {
            // Obtener info del producto
            const response = await fetch(`http://localhost:5000/api/products/${productId}`);
            const data = await response.json();
            
            if (data.success && data.data) {
                const product = data.data;
                
                // Buscar si ya existe
                const existingItem = AppState.cart.find(item => item.product._id === productId);
                
                if (existingItem) {
                    existingItem.quantity += quantity;
                } else {
                    AppState.cart.push({
                        product: product,
                        price: product.price,
                        quantity: quantity
                    });
                }
                
                this.saveCart();
                this.updateCartUI();
                
                // Feedback
                button.textContent = '✓ Agregado';
                button.disabled = true;
                setTimeout(() => {
                    button.textContent = 'Agregar al Carrito';
                    button.disabled = false;
                }, 1000);
            }
        } catch (error) {
            console.error('Error agregando al carrito:', error);
        }
    },

    // Manejar cambio de cantidad
    handleQuantityChange(button, change) {
        const card = button.closest('[data-cart-item]');
        if (!card) return;
        
        const itemId = card.dataset.cartItem;
        const item = AppState.cart.find(i => i.product._id === itemId);
        
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                AppState.cart = AppState.cart.filter(i => i.product._id !== itemId);
            }
            this.saveCart();
            this.updateCartUI();
        }
    },

    // Manejar eliminar item
    handleRemoveItem(button) {
        const card = button.closest('[data-cart-item]');
        if (!card) return;
        
        const itemId = card.dataset.cartItem;
        AppState.cart = AppState.cart.filter(i => i.product._id !== itemId);
        this.saveCart();
        this.updateCartUI();
    },

    // Vaciar carrito
    handleClearCart() {
        if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
            AppState.cart = [];
            this.saveCart();
            this.updateCartUI();
        }
    },

    // Calcular totales
    calculateTotals() {
        const subtotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const taxes = subtotal * 0.10; // 10% IVA
        const shipping = subtotal > 50 ? 0 : 5; // Envío gratis si > 50€
        const total = subtotal + taxes + shipping;

        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            taxes: parseFloat(taxes.toFixed(2)),
            shipping: parseFloat(shipping.toFixed(2)),
            total: parseFloat(total.toFixed(2))
        };
    },

    // Renderizar carrito
    renderCart(container) {
        if (!container) return;

        if (AppState.cart.length === 0) {
            container.innerHTML = `
                <div class="text-center p-5">
                    <i class="fas fa-shopping-cart fa-4x text-muted mb-3"></i>
                    <h4 class="text-muted">Tu carrito está vacío</h4>
                    <p class="text-muted mb-4">Agrega algunos productos deliciosos</p>
                    <a href="catalogo.html" class="btn btn-primary">
                        <i class="fas fa-utensils me-2"></i>Explorar Catálogo
                    </a>
                </div>
            `;
            return;
        }

        const items = AppState.cart.map(item => {
            // Soportar ambas estructuras de item
            const itemId = item.product?._id || item.id;
            const itemName = item.product?.name || item.name;
            const itemDesc = item.product?.description || item.description;
            const itemPrice = item.price;
            const itemQuantity = item.quantity;
            const itemTotal = itemPrice * itemQuantity;
            
            return `
                <div class="card mb-3" data-cart-item="${itemId}">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-6">
                                <h5 class="card-title mb-1">${itemName}</h5>
                                <p class="card-text text-muted small mb-2">${itemDesc || ''}</p>
                                <div class="text-primary fw-bold">
                                    €${itemPrice.toFixed(2)} c/u
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="d-flex align-items-center justify-content-center gap-2">
                                    <button class="btn btn-sm btn-outline-secondary" data-cart-decrease title="Disminuir cantidad">
                                        <i class="fas fa-minus"></i>
                                    </button>
                                    <span class="fw-bold" style="min-width: 30px; text-align: center;">${itemQuantity}</span>
                                    <button class="btn btn-sm btn-outline-secondary" data-cart-increase title="Aumentar cantidad">
                                        <i class="fas fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="col-md-2 text-end">
                                <div class="fw-bold fs-5 text-success mb-2">
                                    €${itemTotal.toFixed(2)}
                                </div>
                                <button class="btn btn-sm btn-danger" data-cart-remove>
                                    <i class="fas fa-trash"></i> Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const totals = this.calculateTotals();

        const summary = `
            <div class="cart-summary">
                <div class="row mb-2">
                    <div class="col">Subtotal:</div>
                    <div class="col text-end fw-bold">€${totals.subtotal.toFixed(2)}</div>
                </div>
                <div class="row mb-2">
                    <div class="col">Impuestos (10%):</div>
                    <div class="col text-end fw-bold">€${totals.taxes.toFixed(2)}</div>
                </div>
                <div class="row mb-2">
                    <div class="col">Envío:</div>
                    <div class="col text-end fw-bold">${totals.shipping === 0 ? 'Gratis' : '€' + totals.shipping.toFixed(2)}</div>
                </div>
                <hr class="my-2">
                <div class="row">
                    <div class="col fs-5 fw-bold">TOTAL:</div>
                    <div class="col text-end fs-5 fw-bold text-primary">€${totals.total.toFixed(2)}</div>
                </div>
            </div>
        `;

        container.innerHTML = items + summary;
    },

    // Actualizar UI
    updateCartUI() {
        console.log('📦 Actualizando carrito. Items:', AppState.cart.length);
        
        // Actualizar contador en navbar
        const cartCountElements = document.querySelectorAll('[data-cart-count]');
        cartCountElements.forEach(element => {
            const count = AppState.cart.reduce((sum, item) => sum + item.quantity, 0);
            element.textContent = count;
        });

        // Renderizar carrito si existe el contenedor
        const cartContainer = document.getElementById('cart-container');
        if (cartContainer) {
            this.renderCart(cartContainer);
        }

        // Actualizar resumen en checkout
        this.updateCheckoutSummary();
    },

    // Actualizar resumen de checkout
    updateCheckoutSummary() {
        const checkoutSummary = document.getElementById('checkout-summary');
        if (!checkoutSummary) return;

        const totals = this.calculateTotals();

        const itemsHtml = AppState.cart.map(item => {
            const itemName = item.product?.name || item.name;
            return `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                    <div>${itemName}</div>
                    <small class="text-muted">Cantidad: ${item.quantity}</small>
                </div>
                <div>€${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `;
        }).join('');

        checkoutSummary.innerHTML = `
            <div class="order-items mb-3">
                ${itemsHtml}
            </div>
            <hr class="my-3">
            <div class="order-totals">
                <div class="d-flex justify-content-between mb-2">
                    <span>Subtotal:</span>
                    <span>€${totals.subtotal.toFixed(2)}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Impuestos (10%):</span>
                    <span>€${totals.taxes.toFixed(2)}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Envío:</span>
                    <span>${totals.shipping === 0 ? 'Gratis' : '€' + totals.shipping.toFixed(2)}</span>
                </div>
                <div class="d-flex justify-content-between fw-bold fs-5 mt-2 pt-2 border-top">
                    <span>TOTAL:</span>
                    <span class="text-primary">€${totals.total.toFixed(2)}</span>
                </div>
            </div>
        `;
    }
};

// Inicializar cuando carga el DOM
document.addEventListener('DOMContentLoaded', function() {
    console.log('📦 DOM Cargado, inicializando CartManager');
    CartManager.init();
});

// Disponible globalmente
window.CartManager = CartManager;
