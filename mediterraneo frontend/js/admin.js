// frontend/js/admin.js
// Servicios de administración

// Usar `window.API_BASE_URL` si existe, y exponerlo localmente como `API_BASE`
const API_BASE = (typeof window !== 'undefined' && window.API_BASE_URL) ? window.API_BASE_URL : 'http://localhost:5000/api';

// Disable debug logs (console.log/console.debug) per request
if (typeof window !== 'undefined') {
  try {
    console.debug = function(){};
    console.log = function(){};
  } catch (e) {
    // ignore
  }
}

// Fallback para showNotification si no está definida
if (typeof showNotification === 'undefined') {
  window.showNotification = function(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
  };
}

// Fallback para formatPrice si no está definida
if (typeof formatPrice === 'undefined') {
  window.formatPrice = function(price) {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };
}

// Fallback para formatDate si no está definida
if (typeof formatDate === 'undefined') {
  window.formatDate = function(dateString) {
    return new Date(dateString).toLocaleDateString('es-ES');
  };
}

// AuthService ya está definido en auth.js, solo usarlo
// No redefinir para evitar SyntaxError

// Registrar `ProductService` solo si no existe (evitar SyntaxError por redeclaración)
if (typeof window.ProductService === 'undefined') {
  window.ProductService = class ProductService {
    static async getProducts(filters = {}) {
      try {
        const token = AuthService.getToken();
        const params = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_BASE}/products?${params}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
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
        const response = await fetch(`${API_BASE}/products/${id}`);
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
        const token = AuthService.getToken();
        const headers = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: headers,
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
        const token = AuthService.getToken();
        const headers = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(`${API_BASE}/products/${id}`, {
          method: 'PUT',
          headers: headers,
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
        const token = AuthService.getToken();
        const response = await fetch(`${API_BASE}/products/${id}`, {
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

// Registrar `AdminService` solo si no existe
if (typeof window.AdminService === 'undefined') {
  window.AdminService = class AdminService {
    static async getDashboardStats() {
      try {
        const token = AuthService.getToken();
        const response = await fetch(`${API_BASE}/orders/stats`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Error al obtener estadísticas');
        }

        const data = await response.json();
        return data;
      } catch (error) {
        console.error('Get dashboard stats error:', error);
        throw error;
      }
    }

  static async getUsers(filters = {}) {
    try {
      const token = AuthService.getToken();
      const queryParams = new URLSearchParams(filters).toString();
      
      const response = await fetch(`${API_BASE}/users?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener usuarios');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  }

  static async updateUserRole(userId, role) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE}/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar rol');
      }

      return data;
    } catch (error) {
      console.error('Update user role error:', error);
      throw error;
    }
  }

  static async getUserById(userId) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener usuario');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get user by id error:', error);
      throw error;
    }
  }

  static async createUser(userData) {
    try {
      const token = AuthService.getToken();
      // Use public register endpoint to create user; include admin token in header to avoid side-effects on localStorage
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear usuario');
      }

      return data;
    } catch (error) {
      console.error('Create user error:', error);
      throw error;
    }
  }

  static async updateUser(userId, payload) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar usuario');
      }
      return data;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  }

  static async deleteUser(userId) {
    try {
      const token = AuthService.getToken();
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al eliminar usuario');
      }

      return data;
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  }
}
}
const AdminService = window.AdminService;

// Objeto global para administración de productos
const adminProducts = {
  allProducts: [],
  filteredProducts: [],
  currentPage: 1,
  itemsPerPage: 10,
  currentProductId: null,
  selectedProducts: new Set(),

  async init() {
        // Verificar autenticación
        console.log('isAuthenticated:', AuthService.isAuthenticated());
    console.log('isAdmin:', AuthService.isAdmin());
    console.log('Token:', AuthService.getToken());
    console.log('User:', AuthService.getUser());

    if (!AuthService.isAuthenticated() || !AuthService.isAdmin()) {
      console.error('Usuario no autenticado o no es admin');
      showNotification('No tienes permisos para acceder a esta página', 'danger');
      window.location.href = 'catalogo.html';
      return;
    }

        // Cargar productos
    await this.loadProducts();

    // Configurar event listeners
    this.setupEventListeners();

    // Actualizar estadísticas
    this.updateStats();
  },

  async loadProducts() {
    try {
      const response = await ProductService.getProducts({ limit: 1000 });
      
      // Extraer productos de la estructura de respuesta del API
      let products = [];
      if (response.data && response.data.products) {
        products = response.data.products;
      } else if (response.products) {
        products = response.products;
      } else if (Array.isArray(response)) {
        products = response;
      }
      
      this.allProducts = products;
      this.filteredProducts = [...this.allProducts];
      this.currentPage = 1;
      this.renderProducts();
      this.updateStats();
    } catch (error) {
      console.error('Error loading products:', error);
      showNotification('Error al cargar productos', 'danger');
    }
  },

  setupEventListeners() {
    // Filtros
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilter = document.getElementById('statusFilter');
    const sortFilter = document.getElementById('sortFilter');
    const searchFilter = document.getElementById('searchFilter');

    if (categoryFilter) categoryFilter.addEventListener('change', () => this.applyFilters());
    if (statusFilter) statusFilter.addEventListener('change', () => this.applyFilters());
    if (sortFilter) sortFilter.addEventListener('change', () => this.applyFilters());
    if (searchFilter) searchFilter.addEventListener('input', () => this.applyFilters());

    // Select all checkbox
    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
      selectAll.addEventListener('change', (e) => this.toggleSelectAll(e.target.checked));
    }

    // Modal de producto
    const productForm = document.getElementById('productForm');
    if (productForm) {
      productForm.addEventListener('submit', (e) => e.preventDefault());
    }

    // Contador de caracteres
    const shortDesc = document.getElementById('productShortDescription');
    if (shortDesc) {
      shortDesc.addEventListener('input', (e) => {
        document.getElementById('shortDescCounter').textContent = e.target.value.length;
      });
    }

    // Preview de imagen
    const productImage = document.getElementById('productImage');
    if (productImage) {
      productImage.addEventListener('change', (e) => this.previewImage(e));
    }

    // Botón de guardar producto
    const saveProductBtn = document.getElementById('saveProductBtn');
    if (saveProductBtn) {
      saveProductBtn.addEventListener('click', () => this.saveProduct());
    }

    // Botón de eliminar producto
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
    }

    // Logout
    const logoutLink = document.querySelector('[data-action="logout"]');
    if (logoutLink) {
      logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.logout();
      });
    }
  },

  applyFilters() {
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const statusFilter = document.getElementById('statusFilter')?.value || '';
    const sortFilter = document.getElementById('sortFilter')?.value || 'name';
    const searchFilter = document.getElementById('searchFilter')?.value || '';

    // Filtrar por categoría
    let filtered = this.allProducts.filter(p => {
      if (categoryFilter && p.category !== categoryFilter) return false;
      if (searchFilter && !p.name.toLowerCase().includes(searchFilter.toLowerCase())) return false;
      return true;
    });

    // Filtrar por estado
    if (statusFilter) {
      filtered = filtered.filter(p => {
        switch (statusFilter) {
          case 'active':
            return p.isActive === true;
          case 'inactive':
            return p.isActive === false;
          case 'low-stock':
            return p.stock > 0 && p.stock <= (p.lowStockAlert || 5);
          case 'out-of-stock':
            return p.stock === 0;
          default:
            return true;
        }
      });
    }

    // Ordenar
    filtered = this.sortProducts(filtered, sortFilter);

    this.filteredProducts = filtered;
    this.currentPage = 1;
    this.renderProducts();
  },

  sortProducts(products, sortBy) {
    const sorted = [...products];

    switch (sortBy) {
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'name_desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case 'price':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price_desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'stock':
        return sorted.sort((a, b) => a.stock - b.stock);
      case 'stock_desc':
        return sorted.sort((a, b) => b.stock - a.stock);
      case 'updated':
        return sorted.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      case 'updated_old':
        return sorted.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
      default:
        return sorted;
    }
  },

  renderProducts() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    const pageProducts = this.filteredProducts.slice(start, end);

    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = pageProducts.map(product => {
      // Obtener imagen (puede ser product.image o product.images[0].url)
      const imageUrl = product.image || (product.images && product.images[0] ? product.images[0].url : null);
      
      return `
      <tr>
        <td>
          <div class="form-check">
            <input class="form-check-input" type="checkbox" value="${product._id}" 
                   ${this.selectedProducts.has(product._id) ? 'checked' : ''}
                   onchange="adminProducts.toggleProduct('${product._id}', this.checked)">
          </div>
        </td>
        <td>
          <div class="d-flex align-items-center">
            ${imageUrl ? `<img src="${imageUrl}" class="rounded me-2" style="width: 40px; height: 40px; object-fit: cover;">` : '<div class="bg-light rounded me-2" style="width: 40px; height: 40px;"></div>'}
            <div>
              <strong>${product.name}</strong>
              <div class="text-muted small">${product.description ? product.description.substring(0, 50) : 'Sin descripción'}</div>
            </div>
          </div>
        </td>
        <td>${product.category || '-'}</td>
        <td>${formatPrice(product.price)}</td>
        <td>
          <span class="${product.stock === 0 ? 'text-danger fw-bold' : product.stock <= (product.lowStockAlert || 5) ? 'text-warning fw-bold' : 'text-success'}">
            ${product.stock}
          </span>
        </td>
        <td>
          <span class="badge ${product.isActive ? 'bg-success' : 'bg-danger'}">
            ${product.isActive ? 'Activo' : 'Inactivo'}
          </span>
        </td>
        <td>${formatDate(product.updatedAt)}</td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-primary" onclick="adminProducts.editProduct('${product._id}')" title="Editar">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-outline-danger" onclick="adminProducts.deleteProductClick('${product._id}', '${product.name}')" title="Eliminar">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `}).join('');

    // Actualizar información de tabla
    document.getElementById('tableInfo').textContent = `Mostrando ${pageProducts.length} de ${this.filteredProducts.length} productos`;

    // Renderizar paginación
    this.renderPagination();
  },

  renderPagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;

    const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    pagination.innerHTML = '';

    // Botón anterior
    pagination.innerHTML += `
      <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
        <button class="page-link" onclick="adminProducts.goToPage(${this.currentPage - 1})">
          <i class="fas fa-chevron-left"></i> Anterior
        </button>
      </li>
    `;

    // Números de página
    for (let i = 1; i <= totalPages; i++) {
      pagination.innerHTML += `
        <li class="page-item ${i === this.currentPage ? 'active' : ''}">
          <button class="page-link" onclick="adminProducts.goToPage(${i})">${i}</button>
        </li>
      `;
    }

    // Botón siguiente
    pagination.innerHTML += `
      <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
        <button class="page-link" onclick="adminProducts.goToPage(${this.currentPage + 1})">
          Siguiente <i class="fas fa-chevron-right"></i>
        </button>
      </li>
    `;
  },

  goToPage(page) {
    const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    if (page >= 1 && page <= totalPages) {
      this.currentPage = page;
      this.renderProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  toggleProduct(productId, checked) {
    if (checked) {
      this.selectedProducts.add(productId);
    } else {
      this.selectedProducts.delete(productId);
    }
  },

  toggleSelectAll(checked) {
    const pageProducts = this.filteredProducts.slice(
      (this.currentPage - 1) * this.itemsPerPage,
      this.currentPage * this.itemsPerPage
    );

    if (checked) {
      pageProducts.forEach(p => this.selectedProducts.add(p._id));
    } else {
      pageProducts.forEach(p => this.selectedProducts.delete(p._id));
    }

    this.renderProducts();
  },

  updateStats() {
    const totalProducts = this.allProducts.length;
    const activeProducts = this.allProducts.filter(p => p.isActive).length;
    const lowStockProducts = this.allProducts.filter(p => p.stock > 0 && p.stock <= (p.lowStockAlert || 5)).length;
    const outOfStockProducts = this.allProducts.filter(p => p.stock === 0).length;

    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('activeProducts').textContent = activeProducts;
    document.getElementById('lowStockProducts').textContent = lowStockProducts;
    document.getElementById('outOfStockProducts').textContent = outOfStockProducts;
  },

  previewImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('imagePreview');

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        preview.innerHTML = `
          <div style="position: relative; width: fit-content;">
            <img src="${e.target.result}" style="max-width: 150px; max-height: 150px; border-radius: 4px;">
            <button type="button" class="btn btn-sm btn-danger position-absolute" style="top: 5px; right: 5px;" 
                    onclick="document.getElementById('productImage').value=''; document.getElementById('imagePreview').innerHTML='';">
              <i class="fas fa-times"></i>
            </button>
          </div>
        `;
      };
      reader.readAsDataURL(file);
    }
  },

  openProductModal(product = null) {
    document.getElementById('productId').value = product?._id || '';
    document.getElementById('productModalTitle').textContent = product ? 'Editar Producto' : 'Nuevo Producto';

    if (product) {
      document.getElementById('productName').value = product.name;
      document.getElementById('productCategory').value = product.category;
      document.getElementById('productPrice').value = product.price;
      document.getElementById('productOriginalPrice').value = product.originalPrice || '';
      document.getElementById('productStock').value = product.stock;
      document.getElementById('productLowStockAlert').value = product.lowStockAlert || 5;
      document.getElementById('productPreparationTime').value = product.preparationTime || 30;
      document.getElementById('productShortDescription').value = product.shortDescription || '';
      document.getElementById('shortDescCounter').textContent = product.shortDescription?.length || 0;
      document.getElementById('productDescription').value = product.description;
      document.getElementById('productCalories').value = product.calories || '';
      document.getElementById('productSpiceLevel').value = product.spiceLevel || 0;
      document.getElementById('productTags').value = (product.tags || []).join(', ');
      document.getElementById('productIsActive').checked = product.isActive !== false;
      document.getElementById('productIsFeatured').checked = product.isFeatured || false;

      // Cargar alérgenos
      document.getElementById('allergenGluten').checked = product.allergens?.includes('gluten') || false;
      document.getElementById('allergenLactose').checked = product.allergens?.includes('lactose') || false;
      document.getElementById('allergenNuts').checked = product.allergens?.includes('nuts') || false;
      document.getElementById('allergenSeafood').checked = product.allergens?.includes('seafood') || false;
      document.getElementById('allergenSoy').checked = product.allergens?.includes('soy') || false;
      document.getElementById('allergenEggs').checked = product.allergens?.includes('eggs') || false;

      // Cargar ingredientes
      this.loadIngredients(product.ingredients || []);
    } else {
      document.getElementById('productForm').reset();
      document.getElementById('imagePreview').innerHTML = '';
      document.getElementById('ingredientsContainer').innerHTML = '';
      document.getElementById('shortDescCounter').textContent = '0';
    }

    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
  },

  loadIngredients(ingredients) {
    const container = document.getElementById('ingredientsContainer');
    container.innerHTML = '';

    ingredients.forEach((ingredient, index) => {
      container.innerHTML += `
        <div class="input-group mb-2">
          <input type="text" class="form-control" value="${ingredient.name || ingredient}" placeholder="Nombre del ingrediente">
          <button type="button" class="btn btn-outline-danger" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `;
    });
  },

  async editProduct(productId) {
    try {
      const product = this.allProducts.find(p => p._id === productId);
      if (product) {
        this.currentProductId = productId;
        this.openProductModal(product);
      }
    } catch (error) {
      console.error('Error editing product:', error);
      showNotification('Error al editar producto', 'danger');
    }
  },

  async saveProduct() {
    try {
      const productId = document.getElementById('productId').value;
      const formData = new FormData();

      // Recolectar campos
      formData.append('name', document.getElementById('productName').value);
      formData.append('category', document.getElementById('productCategory').value);
      formData.append('price', document.getElementById('productPrice').value);
      formData.append('originalPrice', document.getElementById('productOriginalPrice').value || 0);
      formData.append('stock', document.getElementById('productStock').value);
      formData.append('lowStockAlert', document.getElementById('productLowStockAlert').value || 5);
      formData.append('preparationTime', document.getElementById('productPreparationTime').value || 30);
      formData.append('shortDescription', document.getElementById('productShortDescription').value);
      formData.append('description', document.getElementById('productDescription').value);
      formData.append('calories', document.getElementById('productCalories').value || 0);
      formData.append('spiceLevel', document.getElementById('productSpiceLevel').value || 0);
      formData.append('isActive', document.getElementById('productIsActive').checked);
      formData.append('isFeatured', document.getElementById('productIsFeatured').checked);

      // Tags
      const tags = document.getElementById('productTags').value
        .split(',')
        .map(t => t.trim())
        .filter(t => t);
      formData.append('tags', JSON.stringify(tags));

      // Alérgenos
      const allergens = [];
      if (document.getElementById('allergenGluten').checked) allergens.push('gluten');
      if (document.getElementById('allergenLactose').checked) allergens.push('lactose');
      if (document.getElementById('allergenNuts').checked) allergens.push('nuts');
      if (document.getElementById('allergenSeafood').checked) allergens.push('seafood');
      if (document.getElementById('allergenSoy').checked) allergens.push('soy');
      if (document.getElementById('allergenEggs').checked) allergens.push('eggs');
      formData.append('allergens', JSON.stringify(allergens));

      // Ingredientes
      const ingredients = [];
      document.querySelectorAll('#ingredientsContainer input').forEach(input => {
        if (input.value) {
          ingredients.push({ name: input.value });
        }
      });
      formData.append('ingredients', JSON.stringify(ingredients));

      // Imagen
      const imageFile = document.getElementById('productImage').files[0];
      if (imageFile) {
        formData.append('productImages', imageFile);
      }

      // Validación básica
      if (!document.getElementById('productName').value) {
        showNotification('El nombre del producto es obligatorio', 'warning');
        return;
      }

      if (!document.getElementById('productDescription').value) {
        showNotification('La descripción del producto es obligatoria', 'warning');
        return;
      }

      // Guardar
      let response;
      if (productId) {
        response = await ProductService.updateProduct(productId, formData);
      } else {
        response = await ProductService.createProduct(formData);
      }

      showNotification(
        productId ? '✓ Producto actualizado exitosamente' : '✓ Producto creado exitosamente',
        'success'
      );

      // Cerrar modal y recargar
      const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
      if (modal) modal.hide();

      await this.loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      showNotification(`Error: ${error.message}`, 'danger');
    }
  },

  deleteProductClick(productId, productName) {
    this.currentProductId = productId;
    document.getElementById('deleteProductName').textContent = productName;

    const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    deleteModal.show();
  },

  async confirmDelete() {
    if (!this.currentProductId) return;

    try {
      await ProductService.deleteProduct(this.currentProductId);
      showNotification('✓ Producto eliminado exitosamente', 'success');

      const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
      if (deleteModal) deleteModal.hide();

      await this.loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      showNotification(`Error: ${error.message}`, 'danger');
    }
  },

  async applyBulkAction() {
    if (this.selectedProducts.size === 0) {
      showNotification('Selecciona al menos un producto', 'warning');
      return;
    }

    const action = document.getElementById('bulkAction').value;
    if (!action) {
      showNotification('Selecciona una acción', 'warning');
      return;
    }

    try {
      for (const productId of this.selectedProducts) {
        const product = this.allProducts.find(p => p._id === productId);
        if (!product) continue;

        if (action === 'activate') {
          product.isActive = true;
          const fd = new FormData();
          fd.append('isActive', true);
          await ProductService.updateProduct(productId, fd);
        } else if (action === 'deactivate') {
          product.isActive = false;
          const fd = new FormData();
          fd.append('isActive', false);
          await ProductService.updateProduct(productId, fd);
        } else if (action === 'delete') {
          await ProductService.deleteProduct(productId);
        }
      }

      showNotification('✓ Acción aplicada exitosamente', 'success');
      this.selectedProducts.clear();
      await this.loadProducts();
    } catch (error) {
      console.error('Error applying bulk action:', error);
      showNotification(`Error: ${error.message}`, 'danger');
    }
  },

  exportProducts() {
    const dataStr = JSON.stringify(this.filteredProducts, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `productos_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  },

  clearFilters() {
    document.getElementById('categoryFilter').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('sortFilter').value = 'name';
    document.getElementById('searchFilter').value = '';
    this.applyFilters();
  },

  refreshProducts() {
    this.loadProducts();
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'iniciosesion.html';
  }
};

// Cargar dashboard administrativo
async function loadAdminDashboard() {
  if (!AuthService.isAuthenticated() || AppState.currentUser.role !== 'admin') {
    showNotification('No tienes permisos para acceder a esta página', 'danger');
    window.location.href = 'catalogo.html';
    return;
  }

  try {
    const statsResponse = await AdminService.getDashboardStats();
    const stats = statsResponse.data;

    renderDashboardStats(stats);
    loadRecentOrders();
    loadSalesChart();
  } catch (error) {
    console.error('Error loading admin dashboard:', error);
    showNotification('Error al cargar el dashboard', 'danger');
  }
}

// Renderizar estadísticas del dashboard
function renderDashboardStats(stats) {
  document.getElementById('totalOrders').textContent = stats.overview?.totalOrders || 0;
  document.getElementById('totalRevenue').textContent = formatPrice(stats.overview?.totalRevenue || 0);
  document.getElementById('pendingOrders').textContent = stats.overview?.pendingOrders || 0;
  document.getElementById('completedOrders').textContent = stats.overview?.completedOrders || 0;
}

// Cargar órdenes recientes
async function loadRecentOrders() {
  try {
    const response = await OrderService.getOrders({
      limit: 5,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });

    const orders = response.data?.orders || response;
    renderRecentOrders(orders);
  } catch (error) {
    console.error('Error loading recent orders:', error);
  }
}

// Renderizar órdenes recientes
function renderRecentOrders(orders) {
  const container = document.getElementById('recentOrders');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = '<p class="text-muted">No hay órdenes recientes</p>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="recent-order-item d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
      <div>
        <div class="fw-bold">#${order.orderNumber}</div>
        <small class="text-muted">${formatDate(order.createdAt)}</small>
      </div>
      <div>
        <span class="badge ${getStatusBadgeClass(order.status)}">${getStatusText(order.status)}</span>
      </div>
      <div class="fw-bold">${formatPrice(order.totalAmount)}</div>
    </div>
  `).join('');
}

// Cargar gráfico de ventas (simulado)
function loadSalesChart() {
  }

// Cargar usuarios para administración (actualizado para usar la tabla existente)
async function loadAdminUsers() {
  // Verificar autenticación y rol usando AuthService (no depender de AppState)
  if (!AuthService.isAuthenticated() || !AuthService.isAdmin()) {
    showNotification('No tienes permisos para acceder a esta página', 'danger');
    window.location.href = 'catalogo.html';
    return;
  }

  const tbody = document.getElementById('usersTableBody');
  const tableInfo = document.getElementById('tableInfo');
  if (!tbody) return;

  // Mostrar fila de carga
  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="text-center py-4">
        <div class="spinner-border" role="status"><span class="visually-hidden">Cargando...</span></div>
        <div class="mt-2">Cargando usuarios...</div>
      </td>
    </tr>
  `;

  try {
    const response = await AdminService.getUsers();
    const users = response.data?.users || response;

    renderAdminUsers(users);
    if (tableInfo) tableInfo.textContent = `Mostrando ${users.length} usuarios`;
  } catch (error) {
    console.error('Error loading users:', error);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-danger py-4">
          <i class="fas fa-exclamation-triangle fa-lg"></i>
          <div>Error al cargar usuarios. Reintenta.</div>
        </td>
      </tr>
    `;
  }
}

// Renderizar usuarios en panel de administración
function renderAdminUsers(users) {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  if (!Array.isArray(users) || users.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted py-4">No se encontraron usuarios</td>
      </tr>
    `;
    // Actualizar estadísticas a cero
    document.getElementById('totalUsers').textContent = 0;
    document.getElementById('activeUsers').textContent = 0;
    document.getElementById('adminUsers').textContent = 0;
    document.getElementById('newUsersMonth').textContent = 0;
    return;
  }

  tbody.innerHTML = users.map(user => `
    <tr>
      <td>
        <div class="form-check">
          <input class="form-check-input user-select" type="checkbox" data-id="${user._id}">
        </div>
      </td>

      <td>
        <div class="d-flex align-items-center">
          <div class="user-avatar bg-primary rounded-circle me-3 d-flex align-items-center justify-content-center text-white" 
               style="width: 40px; height: 40px; flex: 0 0 40px;">
            ${user.name ? user.name.charAt(0).toUpperCase() : '?'}
          </div>
          <div>
            <strong>${user.name || 'Sin nombre'}</strong>
            <div class="text-muted small">${user.email ? '' : ''}${user.phone || 'Sin teléfono'}</div>
          </div>
        </div>
      </td>

      <td>${user.email || '-'}</td>

      <td>
        <span class="badge ${getRoleBadgeClass(user.role)}">${getRoleText(user.role)}</span>
      </td>

      <td>${user.phone || '-'}</td>

      <td>
        <div class="form-check form-switch">
          <input class="form-check-input" type="checkbox" ${user.isActive ? 'checked' : ''} onchange="toggleUserStatus('${user._id}', this.checked)">
        </div>
      </td>

      <td>${user.lastLogin ? formatDate(user.lastLogin) : (user.createdAt ? formatDate(user.createdAt) : '-')}</td>

      <td>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-secondary" onclick="openUserModal('${user._id}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteUser('${user._id}', '${user.name}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  // Actualizar estadísticas simples
  const total = users.length;
  const active = users.filter(u => u.isActive).length;
  const admins = users.filter(u => u.role === 'admin').length;
  // Calcular nuevos este mes (si createdAt disponible)
  const now = new Date();
  const newThisMonth = users.filter(u => {
    if (!u.createdAt) return false;
    const d = new Date(u.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  document.getElementById('totalUsers').textContent = total;
  document.getElementById('activeUsers').textContent = active;
  document.getElementById('adminUsers').textContent = admins;
  document.getElementById('newUsersMonth').textContent = newThisMonth;
}

// Obtener clase CSS para el badge de rol
function getRoleBadgeClass(role) {
  const classes = {
    'admin': 'badge-danger',
    'staff': 'badge-warning',
    'customer': 'badge-success'
  };
  return classes[role] || 'badge-secondary';
}

// Obtener texto para el rol
function getRoleText(role) {
  const texts = {
    'admin': 'Administrador',
    'staff': 'Staff',
    'customer': 'Cliente'
  };
  return texts[role] || role;
}

// Cambiar rol de usuario
async function changeUserRole(userId, newRole) {
  try {
    await AdminService.updateUserRole(userId, newRole);
    showNotification('Rol de usuario actualizado exitosamente', 'success');
    loadAdminUsers();
  } catch (error) {
    console.error('Error changing user role:', error);
    showNotification(error.message, 'danger');
  }
}

// Eliminar usuario - abrir modal de confirmación
function deleteUser(userId, userName) {
  // setear usuario a eliminar y mostrar modal
  window._userToDelete = { id: userId, name: userName };
  const nameEl = document.getElementById('deleteUserName');
  if (nameEl) nameEl.textContent = userName || '';
  const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
  deleteModal.show();
}

// Confirmación real de eliminación
document.addEventListener('DOMContentLoaded', function() {
  const confirmBtn = document.getElementById('confirmDeleteBtn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', async function() {
      const info = window._userToDelete;
      if (!info || !info.id) return;
      try {
        await AdminService.deleteUser(info.id);
        showNotification('Usuario eliminado exitosamente', 'success');
        const deleteModalEl = document.getElementById('deleteModal');
        const modal = bootstrap.Modal.getInstance(deleteModalEl);
        if (modal) modal.hide();
        loadAdminUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        showNotification(error.message, 'danger');
      }
    });
  }
});

// Abrir modal para crear nuevo usuario
function openUserModal() {
  console.log('openUserModal() called');
  
  try {
    // Limpiar formulario
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('userRole').value = 'customer';
    document.getElementById('userIsActive').checked = true;
    document.getElementById('userEmailVerified').checked = false;
    document.getElementById('notifyEmail').checked = true;
    document.getElementById('notifySMS').checked = false;
    document.getElementById('userCountry').value = 'España';
    document.getElementById('userPassword').value = '';
    document.getElementById('userConfirmPassword').value = '';
    
    togglePasswordRequired(true);
    document.getElementById('userModalTitle').textContent = 'Nuevo Usuario';
    
    console.log('Modal prepared, form cleaned');
  } catch (error) {
    console.error('Error in openUserModal:', error);
  }
}

// Guardar usuario (crear)
async function saveUser() {
  console.log('saveUser() called');
  
  const name = (document.getElementById('userName').value || '').trim();
  const lastName = (document.getElementById('userLastName').value || '').trim();
  const email = (document.getElementById('userEmail').value || '').trim();
  const phone = (document.getElementById('userPhone').value || '').trim();
  const password = document.getElementById('userPassword').value;
  const confirmPassword = document.getElementById('userConfirmPassword').value;
  const role = document.getElementById('userRole').value;
  const address = {
    street: document.getElementById('userStreet').value || '',
    city: document.getElementById('userCity').value || '',
    state: document.getElementById('userState').value || '',
    zipCode: document.getElementById('userZipCode').value || '',
    country: document.getElementById('userCountry').value || 'España'
  };

  console.log('Form data:', { name, email, password: '***', role });

  if (!name || !email) {
    console.error('Missing name or email');
    showNotification('Nombre y email son obligatorios', 'warning');
    return;
  }

  if (!password || password.length < 6) {
    console.error('Password too short');
    showNotification('La contraseña debe tener al menos 6 caracteres', 'warning');
    return;
  }

  // Validar que la contraseña cumpla requisitos: mayúscula, minúscula, número
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  if (!hasUpperCase || !hasLowerCase || !hasNumber) {
    console.error('Password does not meet complexity requirements');
    showNotification('La contraseña debe contener mayúscula, minúscula y número', 'warning');
    return;
  }

  if (password !== confirmPassword) {
    console.error('Passwords do not match');
    showNotification('Las contraseñas no coinciden', 'warning');
    return;
  }

  const payload = {
    name: `${name} ${lastName}`.trim(),
    email,
    password,
    phone,
    address
  };

  try {
    console.log('Creating user with payload:', { ...payload, password: '***' });
    const res = await AdminService.createUser(payload);
    console.log('Create user response:', res);
    
    const newUser = res.data?.user || res.data || res;
    console.log('New user:', newUser);

    // Si se desea otro rol que no sea customer, actualizar rol (se requiere token admin)
    if (role && role !== 'customer') {
      console.log('Updating user role to:', role);
      await AdminService.updateUserRole(newUser._id || newUser.user?._id, role);
    }

    showNotification('Usuario creado exitosamente', 'success');
    const modalEl = document.getElementById('userModal');
    const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    if (modal) modal.hide();
    loadAdminUsers();
  } catch (error) {
    console.error('Error creating user:', error);
    showNotification(error.message || 'Error al crear usuario', 'danger');
  }
}

// Alternar estado de usuario
async function toggleUserStatus(userId, isActive) {
  try {
    showNotification('Estado de usuario actualizado', 'success');
  } catch (error) {
    console.error('Error toggling user status:', error);
    showNotification('Error al actualizar estado', 'danger');
  }
}

// Funciones globales para HTML
function openProductModal() {
  adminProducts.openProductModal();
}

function saveProduct() {
  adminProducts.saveProduct();
}

// Aplicar filtros a usuarios
function applyFilters() {
  const roleFilter = document.getElementById('roleFilter')?.value || '';
  const statusFilter = document.getElementById('statusFilter')?.value || '';
  const sortFilter = document.getElementById('sortFilter')?.value || 'name';
  const searchFilter = document.getElementById('searchFilter')?.value || '';

  console.log('Applying filters:', { roleFilter, statusFilter, sortFilter, searchFilter });

  // Construir parámetros de query
  const params = {};
  if (roleFilter) params.role = roleFilter;
  if (statusFilter) params.isActive = statusFilter === 'active' ? 'true' : statusFilter === 'inactive' ? 'false' : '';
  if (searchFilter) params.search = searchFilter;
  if (sortFilter) {
    const [sortBy, order] = sortFilter.includes('_') ? sortFilter.split('_') : [sortFilter, 'asc'];
    params.sortBy = sortBy;
    params.sortOrder = order === 'desc' ? 'desc' : 'asc';
  }

  // Cargar usuarios filtrados
  loadFilteredAdminUsers(params);
}

// Cargar usuarios con filtros
async function loadFilteredAdminUsers(filters = {}) {
  if (!AuthService.isAuthenticated() || !AuthService.isAdmin()) {
    showNotification('No tienes permisos para acceder a esta página', 'danger');
    window.location.href = 'catalogo.html';
    return;
  }

  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="text-center py-4">
        <div class="spinner-border" role="status"><span class="visually-hidden">Cargando...</span></div>
        <div class="mt-2">Cargando usuarios...</div>
      </td>
    </tr>
  `;

  try {
    const response = await AdminService.getUsers(filters);
    const users = response.data?.users || response;

    renderAdminUsers(users);
    const tableInfo = document.getElementById('tableInfo');
    if (tableInfo) tableInfo.textContent = `Mostrando ${users.length} usuarios`;
  } catch (error) {
    console.error('Error loading filtered users:', error);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-danger py-4">
          <i class="fas fa-exclamation-triangle fa-lg"></i>
          <div>Error al cargar usuarios. Reintenta.</div>
        </td>
      </tr>
    `;
  }
}

// Limpiar filtros
function clearFilters() {
  document.getElementById('roleFilter').value = '';
  document.getElementById('statusFilter').value = '';
  document.getElementById('sortFilter').value = 'name';
  document.getElementById('searchFilter').value = '';
  
  console.log('Filters cleared');
  loadAdminUsers(); // Cargar todos los usuarios nuevamente
}

function refreshProducts() {
  adminProducts.refreshProducts();
}

function addIngredient() {
  const container = document.getElementById('ingredientsContainer');
  container.innerHTML += `
    <div class="input-group mb-2">
      <input type="text" class="form-control" placeholder="Nombre del ingrediente">
      <button type="button" class="btn btn-outline-danger" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;
}

function exportProducts() {
  adminProducts.exportProducts();
}

function applyBulkAction() {
  adminProducts.applyBulkAction();
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
  if (window.location.pathname.includes('adminproduct')) {
    adminProducts.init();
  }
  if (window.location.pathname.includes('admin.html')) {
    loadAdminDashboard();
  }
  if (window.location.pathname.includes('adminusuarios.html')) {
    loadAdminUsers();
  }
});

// Proveer compatibilidad con la plantilla `adminusuarios.html` que espera
// un objeto `adminUsers` con método `init()`.
// Exponer controladora con nombre distinto para evitar conflicto con el id DOM `adminUsers`
window.adminUsersApp = {
  init() {
    // Cargar lista inicial
    loadAdminUsers();

    // Enlazar eventos de filtros
    const roleFilter = document.getElementById('roleFilter');
    const statusFilter = document.getElementById('statusFilter');
    const sortFilter = document.getElementById('sortFilter');
    const searchFilter = document.getElementById('searchFilter');

    if (roleFilter) roleFilter.addEventListener('change', () => applyFilters());
    if (statusFilter) statusFilter.addEventListener('change', () => applyFilters());
    if (sortFilter) sortFilter.addEventListener('change', () => applyFilters());
    if (searchFilter) {
      searchFilter.addEventListener('input', () => {
        clearTimeout(window._adminUsersSearchTimeout);
        window._adminUsersSearchTimeout = setTimeout(applyFilters, 300);
      });
    }
  }
};

