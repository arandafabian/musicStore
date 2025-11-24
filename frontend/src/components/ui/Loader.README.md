# Componente Loader

Componente reutilizable de carga con múltiples variantes y configuraciones.

## Importación

```jsx
import { Loader } from '../components/ui';
```

## Props

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `variant` | `'spinner' \| 'dots' \| 'pulse' \| 'bars'` | `'spinner'` | Tipo de animación |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Tamaño del loader |
| `text` | `string` | `''` | Texto descriptivo |
| `fullScreen` | `boolean` | `false` | Ocupa toda la pantalla |
| `overlay` | `boolean` | `false` | Se superpone al contenido |

## Variantes

### Spinner (default)
3 anillos concéntricos giratorios con colores diferentes.
```jsx
<Loader variant="spinner" />
```

### Dots
3 puntos que saltan en secuencia.
```jsx
<Loader variant="dots" />
```

### Pulse
Círculo pulsante con ondas expansivas.
```jsx
<Loader variant="pulse" />
```

### Bars
4 barras verticales animadas.
```jsx
<Loader variant="bars" />
```

## Ejemplos de uso

### Básico
```jsx
<Loader />
```

### Con texto
```jsx
<Loader text="Cargando productos..." />
```

### Pantalla completa
```jsx
<Loader variant="spinner" size="lg" text="Cargando aplicación..." fullScreen />
```

### Overlay sobre contenido
```jsx
<div style={{ position: 'relative' }}>
  <YourContent />
  {loading && <Loader overlay text="Procesando..." />}
</div>
```

### En componentes
```jsx
const MyComponent = () => {
  const [loading, setLoading] = useState(true);
  
  if (loading) {
    return <Loader variant="spinner" size="lg" text="Cargando..." fullScreen />;
  }
  
  return <div>{/* contenido */}</div>;
};
```

### Diferentes tamaños
```jsx
<Loader size="sm" />  // Pequeño
<Loader size="md" />  // Mediano (default)
<Loader size="lg" />  // Grande
<Loader size="xl" />  // Extra grande
```

## Clases Skeleton

Para placeholders de contenido mientras carga:

```jsx
// Card placeholder
<div className="skeleton-card"></div>

// Texto placeholder
<div className="skeleton-text"></div>
<div className="skeleton-text skeleton-text-sm"></div>
<div className="skeleton-text skeleton-text-lg"></div>

// Avatar placeholder
<div className="skeleton-avatar"></div>

// Botón placeholder
<div className="skeleton-button"></div>
```

## Casos de uso por variante

- **spinner**: Cargas generales, inicialización de app
- **dots**: Cargas cortas, procesos rápidos
- **pulse**: Sincronización, actualizaciones en tiempo real
- **bars**: Procesamiento de datos, análisis
