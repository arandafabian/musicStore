import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { productoService } from '../services';
import { formatPrice } from '../utils';
import { 
  setCategory, 
  setBrand, 
  setSearchTerm, 
  clearFilters 
} from '../store/slice/filtersSlice';
import { Loader, Modal } from '../components/ui';
import { ProductReviews } from '../components/ProductReviews';
import { 
  useAuth, 
  useCart, 
  useProductImage, 
  useDebounce, 
  useFilters,
  useUI
} from '../hooks';
import { ASSETS, ROUTES } from '../constants';

export const ProductCatalog = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { isInCart, toggleProduct } = useCart();
  const { 
    categorias, 
    marcas, 
    selectedCategory, 
    selectedBrand, 
    searchTerm 
  } = useFilters();

  const [productos, setProductos] = useState([]);
  const [selectedProductForReviews, setSelectedProductForReviews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Debounce para el search (evitar requests excesivos)
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Función unificada para cargar productos (inicial + con filtros)
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const filtros = {};
      if (selectedCategory) filtros.categoria = parseInt(selectedCategory);
      if (selectedBrand) filtros.marca = parseInt(selectedBrand);

      const productosData = await productoService.getAll(filtros);
      setProductos(productosData?.content || []);
      setError('');
    } catch (error) {
      if (String(error.message).includes('403'))
        setError('🚫 Error de permisos al filtrar.');
      else if (String(error.message).includes('404'))
        setError('🔍 No se encontraron productos.');
      else if (String(error.message).includes('Failed to fetch'))
        setError('🔌 Error de conexión.');
      else setError(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedBrand]);

  // Filtrado local por búsqueda (con debounce)
  const filteredProducts = useMemo(() => {
    if (!debouncedSearch.trim()) return productos;
    
    const query = debouncedSearch.toLowerCase();
    return productos.filter((producto) => {
      const nombre = (producto.nombre || '').toLowerCase();
      const descripcion = (producto.descripcion || '').toLowerCase();
      const marca = (producto.marcaNombre || '').toLowerCase();
      const categoria = (producto.categoriaNombre || '').toLowerCase();
      
      return nombre.includes(query) || 
             descripcion.includes(query) || 
             marca.includes(query) || 
             categoria.includes(query);
    });
  }, [productos, debouncedSearch]);

  // Cargar productos al montar y cuando cambien los filtros
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  if (loading) return <Loader variant="spinner" size="lg" text="Cargando catálogo..." fullScreen />;
  if (error)
    return (
      <div className="catalog-container">
        <div className="error-message">{error}</div>
      </div>
    );

  return (
    <div className="catalog-layout">
      <aside className="catalog-sidebar">
        <div className="sidebar-sticky">
          <div className="sidebar-header">
            <h3>🔍 Filtros</h3>
            {(selectedCategory || selectedBrand || searchTerm) && (
              <button
                className="clear-filters-btn"
                onClick={() => dispatch(clearFilters())}
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="filter-section">
            <label htmlFor="search" className="filter-label">
              🔎 Buscar
            </label>
            <input
              id="search"
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => dispatch(setSearchTerm(e.target.value))}
              className="filter-input"
            />
            {searchTerm && (
              <div className="search-info">
                {filteredProducts.length} resultado{filteredProducts.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          <div className="filter-section">
            <label htmlFor="categoria" className="filter-label">
              📂 Categoría
            </label>
            <select
              id="categoria"
              value={selectedCategory}
              onChange={(e) => dispatch(setCategory(e.target.value))}
              className="filter-select"
            >
              <option value="">Todas</option>
              {Array.isArray(categorias) &&
                categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
            </select>
          </div>

          <div className="filter-section">
            <label htmlFor="marca" className="filter-label">
              🏷️ Marca
            </label>
            <select
              id="marca"
              value={selectedBrand}
              onChange={(e) => dispatch(setBrand(e.target.value))}
              className="filter-select"
            >
              <option value="">Todas</option>
              {Array.isArray(marcas) &&
                marcas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </aside>

      <main className="catalog-main">
        <div className="catalog-header">
          <h2>Catálogo de productos</h2>
          <p className="catalog-subtitle">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'} 
            {searchTerm && ` encontrado${filteredProducts.length !== 1 ? 's' : ''} para "${searchTerm}"`}
          </p>
        </div>

        <div className="products-grid">
          {filteredProducts.map((producto) => (
            <ProductCard 
              key={producto.id} 
              producto={producto}
              isInCart={isInCart(producto.id)}
              onToggleCart={() => toggleProduct(producto.id)}
              onViewReviews={() => setSelectedProductForReviews(producto)}
              navigate={navigate}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="no-products">
            <p>
              {searchTerm 
                ? `No se encontraron productos para "${searchTerm}"` 
                : 'No hay productos disponibles.'}
            </p>
          </div>
        )}
      </main>

      {/* Modal de Reseñas */}
      {selectedProductForReviews && (
        <Modal 
          open={true} 
          onClose={() => setSelectedProductForReviews(null)}
        >
          <div className="reviews-modal">
            <h2>{selectedProductForReviews.nombre}</h2>
            <p className="modal-product-desc">{selectedProductForReviews.descripcion}</p>
            <ProductReviews productoId={selectedProductForReviews.id} />
          </div>
        </Modal>
      )}
    </div>
  );
};

// Componente separado para tarjeta de producto
const ProductCard = ({ producto, isInCart, onToggleCart, onViewReviews, navigate }) => {
  const imageSrc = useProductImage(producto.imagenBase64);
  const { isPreviewMode } = useUI();
  const { isAdmin, isAuthenticated } = useAuth();

  // Usar datos de descuento del backend
  const hasDiscount = producto.precioFinal && producto.precio > producto.precioFinal;
  const discountPercentage = hasDiscount 
    ? Math.round(((producto.precio - producto.precioFinal) / producto.precio) * 100)
    : 0;
  const discountLabel = hasDiscount ? `-${discountPercentage}%` : null;

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img
          src={imageSrc}
          alt={producto.nombre}
          className="product-image"
          onError={(e) => {
            e.target.src = ASSETS.IMAGES.PLACEHOLDER_PRODUCT;
          }}
        />
        {hasDiscount && (
          <div className="discount-badge" title={producto.descuentoNombre || 'Descuento'}>
            {discountLabel}
          </div>
        )}
        {(!producto.stock || producto.stock === 0) && (
          <div className="out-of-stock-badge">Sin Stock</div>
        )}
      </div>

      <div className="product-content">
        <div className="product-header">
          <h3 className="product-title">{producto.nombre}</h3>

          <div className="product-price">
            {hasDiscount ? (
              <>
                <span className="price-final">
                  {formatPrice(producto.precioFinal)}
                </span>
                <span className="price-original">
                  {formatPrice(producto.precio)}
                </span>
              </>
            ) : (
              <span className="price-final">
                {formatPrice(producto.precio)}
              </span>
            )}
          </div>
        </div>

        <p className="product-description">{producto.descripcion}</p>

        <div className="product-details">
          <div className="product-meta">
            <span className="product-category">
              <span className="meta-label">📂</span>
              {producto.categoriaNombre || 'N/A'}
            </span>
            <span className="product-brand">
              <span className="meta-label">🏷️</span>
              {producto.marcaNombre || 'N/A'}
            </span>
          </div>

          <div className="product-stock">
            <span className="stock-indicator">
              {producto.stock > 0 ? '✅' : '❌'}
            </span>
            <span className="stock-text">
              {producto.stock > 0
                ? `${producto.stock} disponibles`
                : 'Agotado'}
            </span>
          </div>
        </div>

        <div className="product-actions">
          {isAdmin && !isPreviewMode ? (
            <div className="admin-notice">
              <span>👨‍💼 Admin: Activa "Vista de Cliente" para comprar</span>
            </div>
          ) : isAuthenticated ? (
            <button
              className={`btn-add-to-cart ${
                !producto.stock || producto.stock === 0
                  ? 'disabled'
                  : isInCart
                  ? 'in-cart'
                  : 'available'
              }`}
              onClick={onToggleCart}
              disabled={!producto.stock || producto.stock === 0}
            >
              {!producto.stock || producto.stock === 0
                ? '❌ Sin Stock'
                : isInCart
                ? '🗑️ Quitar del Carrito'
                : '🛒 Agregar al Carrito'}
            </button>
          ) : (
            <button 
              className="btn-login-prompt"
              onClick={() => navigate(ROUTES.LOGIN)}
            >
              <span>🔒 Inicia sesión para comprar</span>
            </button>
          )}
          
          <button 
            className="btn-view-reviews"
            onClick={onViewReviews}
          >
            ⭐ Ver Reseñas
          </button>
        </div>
      </div>
    </div>
  );
};
