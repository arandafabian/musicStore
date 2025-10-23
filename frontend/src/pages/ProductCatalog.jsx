import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { apiService } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useOutletContext } from 'react-router-dom';

export const ProductCatalog = ({ onAddToCart }) => {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const addToCartFunction = onAddToCart || outletContext?.onAddToCart;
  const carrito = outletContext?.carrito || [];
  const { user } = useAuth();

  // ======= helpers =======
  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  const valFromPrice = (p) =>
    typeof p === 'number'
      ? p
      : p && typeof p === 'object' && p.parsedValue != null
      ? Number(p.parsedValue)
      : Number(p ?? 0);

  const isProductInCart = (productoId) =>
    Array.isArray(carrito) &&
    carrito.some((item) => item.id === productoId || item.idProducto === productoId);

  const getImageSrc = (imagen) => {
    if (!imagen || typeof imagen !== 'string') return '/placeholder-product.png';
    const trimmed = imagen.trim();
    if (trimmed.startsWith('data:')) return trimmed;
    if (trimmed.startsWith('http') || trimmed.startsWith('/')) return trimmed;

    const base64Regex = /^[A-Za-z0-9+/=\s]+$/;
    if (base64Regex.test(trimmed) && trimmed.length > 100) {
      let mime = 'image/png';
      if (trimmed.startsWith('/9j')) mime = 'image/jpeg';
      else if (trimmed.startsWith('iVBOR')) mime = 'image/png';
      return `data:${mime};base64,${trimmed}`;
    }
    try {
      const decoded = decodeURIComponent(trimmed);
      if (decoded.startsWith('data:')) return decoded;
    } catch {}
    return '/placeholder-product.png';
  };

  // ======= descuento =======
  const getDiscountInfo = (producto) => {
    const base = valFromPrice(producto?.precio);

    if (producto?.precioFinal != null) {
      const finalPrice = valFromPrice(producto.precioFinal);
      const diff = base - finalPrice;
      const percent = base > 0 ? Math.round((diff / base) * 100) : 0;
      return {
        hasDiscount: finalPrice < base,
        finalPrice,
        percentOff: percent > 0 ? percent : null,
        label: percent > 0 ? `-${percent}%` : producto?.descuentoNombre || 'Oferta',
        name: producto?.descuentoNombre || null,
      };
    }

    return {
      hasDiscount: false,
      finalPrice: base,
      percentOff: null,
      label: null,
      name: null,
    };
  };

  // ======= estados =======
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMarca, setSelectedMarca] = useState('');
  const [error, setError] = useState('');

  // ======= data fetch =======
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const filtros = {};
      if (selectedCategory) filtros.categoria = parseInt(selectedCategory);
      if (selectedMarca) filtros.marca = parseInt(selectedMarca);

      const productosData = await apiService.getProductos(filtros);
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
    }
  }, [selectedCategory, selectedMarca]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [categoriasData, marcasData, productosData] = await Promise.all([
        apiService.getCategorias(),
        apiService.getMarcas(),
        apiService.getProductos(),
      ]);
      setCategorias(categoriasData?.content || []);
      setMarcas(marcasData?.content || []);
      setProductos(productosData?.content || []);
    } catch {
      setError('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  // ======= carrito =======
  const handleCartAction = async (producto) => {
    if (!user) {
      const shouldLogin = window.confirm(
        '¡Necesitas iniciar sesión para agregar productos al carrito!\n\n¿Quieres ir a la página de login?'
      );
      if (shouldLogin) navigate('/login');
      return;
    }
    const productInCart = isProductInCart(producto.id);
    try {
      if (productInCart) {
        const cartItem = carrito.find(
          (item) => item.id === producto.id || item.idProducto === producto.id
        );
        const productIdToRemove = cartItem?.idProducto || producto.id;
        await apiService.eliminarDelCarrito(productIdToRemove);
      } else {
        if (addToCartFunction) await addToCartFunction(producto);
        else await apiService.agregarAlCarrito(producto.id, 1);
      }
      if (outletContext?.updateCartCount) await outletContext.updateCartCount();
    } catch {
      const action = productInCart ? 'quitar del' : 'agregar al';
      alert(`Error al ${action} carrito. Inténtalo de nuevo.`);
    }
  };

  // ======= render =======
  if (loading) return <div className="loading">Cargando catálogo...</div>;
  if (error)
    return (
      <div className="catalog-container">
        <div className="error-message">{error}</div>
      </div>
    );

  return (
    <div className="catalog-container">
      <div className="catalog-header">
        <h2>Catálogo de Instrumentos</h2>

        <div className="filters-container">
          <div className="filters-header">
            <h3>🔍 Filtrar Productos</h3>
            {(selectedCategory || selectedMarca) && (
              <button
                className="clear-filters-btn"
                onClick={() => {
                  setSelectedCategory('');
                  setSelectedMarca('');
                }}
              >
                🗑️ Limpiar filtros
              </button>
            )}
          </div>

          <div className="filters-row">
            <div className="filter-group">
              <label htmlFor="categoria" className="filter-label">
                📂 Categoría
              </label>
              <select
                id="categoria"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                <option value="">🔘 Todas las categorías</option>
                {Array.isArray(categorias) &&
                  categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="marca" className="filter-label">
                🏷️ Marca
              </label>
              <select
                id="marca"
                value={selectedMarca}
                onChange={(e) => setSelectedMarca(e.target.value)}
                className="filter-select"
              >
                <option value="">🔘 Todas las marcas</option>
                {Array.isArray(marcas) &&
                  marcas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="products-grid">
        {Array.isArray(productos) &&
          productos.map((producto) => {
            const d = getDiscountInfo(producto);
            const base = valFromPrice(producto.precio);
            const hasDisc = d.hasDiscount && d.finalPrice < base;

            return (
              <div key={producto.id} className="product-card">
                <div className="product-image-container">
                  <img
                    src={getImageSrc(producto.imagenBase64)}
                    alt={producto.nombre}
                    className="product-image"
                    onError={(e) => {
                      e.target.src = '/placeholder-product.png';
                    }}
                  />
                  {hasDisc && (
                    <div className="discount-badge" title={d.name || ''}>
                      {d.label || d.name || 'Oferta'}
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
                      {hasDisc ? (
                        <>
                          <span className="price-final">
                            {formatPrice(d.finalPrice)}
                          </span>
                          <span className="price-original">
                            {formatPrice(base)}
                          </span>
                        </>
                      ) : (
                        <span className="price-final">
                          {formatPrice(base)}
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
                    {user ? (
                      <button
                        className={`btn-add-to-cart ${
                          !producto.stock || producto.stock === 0
                            ? 'disabled'
                            : isProductInCart(producto.id)
                            ? 'in-cart'
                            : 'available'
                        }`}
                        onClick={() => handleCartAction(producto)}
                        disabled={!producto.stock || producto.stock === 0}
                      >
                        {!producto.stock || producto.stock === 0
                          ? '❌ Sin Stock'
                          : isProductInCart(producto.id)
                          ? '🗑️ Quitar del Carrito'
                          : '🛒 Agregar al Carrito'}
                      </button>
                    ) : (
                      <div className="login-prompt">
                        <span>🔒 Inicia sesión para comprar</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {Array.isArray(productos) && productos.length === 0 && (
        <div className="no-products">
          <p>No hay productos disponibles.</p>
        </div>
      )}
    </div>
  );
};

ProductCatalog.propTypes = {
  onAddToCart: PropTypes.func,
};
