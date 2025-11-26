-- Migración: Cambiar descuentos de producto a marca
-- Fecha: 2025-11-26
-- Descripción: Elimina id_producto, agrega id_marca y actualiza el constraint de alcance

-- 1. Eliminar constraint anterior de alcance
ALTER TABLE descuento 
DROP CONSTRAINT IF EXISTS chk_descuento_alcance;

-- 2. Eliminar foreign key constraint de producto
ALTER TABLE descuento
DROP CONSTRAINT IF EXISTS fk_descuento_producto;

-- 3. Eliminar columna id_producto
ALTER TABLE descuento 
DROP COLUMN IF EXISTS id_producto;

-- 4. Agregar columna id_marca
ALTER TABLE descuento 
ADD COLUMN IF NOT EXISTS id_marca BIGINT NULL;

-- 5. Agregar foreign key constraint para marca
ALTER TABLE descuento
ADD CONSTRAINT fk_descuento_marca
    FOREIGN KEY (id_marca) REFERENCES marca(id) ON DELETE SET NULL;

-- 6. Crear nuevo constraint de alcance (solo marca, categoría o global)
ALTER TABLE descuento
ADD CONSTRAINT chk_descuento_alcance CHECK (
    (CASE WHEN id_categoria IS NOT NULL THEN 1 ELSE 0 END +
     CASE WHEN id_marca IS NOT NULL THEN 1 ELSE 0 END +
     CASE WHEN es_global THEN 1 ELSE 0 END) = 1
);

-- Nota: Esta migración elimina la columna id_producto. Los descuentos existentes 
-- por producto se perderán. Asegurate de respaldar la base de datos antes de ejecutar.
