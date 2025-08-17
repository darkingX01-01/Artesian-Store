-- =====================================================
-- DATOS DE EJEMPLO PARA ARTISAN STORE
-- =====================================================

USE artisan_store;

-- Insertar productos de ejemplo
INSERT INTO products (name, description, price, original_price, category_id, artisan_name, artisan_location, artisan_experience, stock_quantity, is_featured, is_best_seller, is_new, status) VALUES
-- Cerámica
('Jarrón Artesanal de Barro', 'Hermoso jarrón hecho a mano con técnicas ancestrales de alfarería. Perfecto para decorar cualquier espacio.', 45.00, 55.00, 1, 'María González', 'Cuenca, Ecuador', '15 años de experiencia', 10, TRUE, TRUE, FALSE, 'active'),
('Taza de Cerámica Pintada', 'Taza única pintada a mano con motivos indígenas. Cada pieza es única y especial.', 25.00, NULL, 1, 'Carlos Méndez', 'Otavalo, Ecuador', '8 años de experiencia', 25, TRUE, FALSE, TRUE, 'active'),
('Plato Decorativo de Arcilla', 'Plato decorativo con diseños tradicionales. Ideal para servir o decorar.', 35.00, 40.00, 1, 'Ana López', 'Cuenca, Ecuador', '12 años de experiencia', 15, FALSE, TRUE, FALSE, 'active'),

-- Joyería
('Collar de Plata con Turquesa', 'Collar artesanal de plata 925 con piedra turquesa natural. Diseño único y elegante.', 120.00, 150.00, 2, 'Roberto Silva', 'Quito, Ecuador', '20 años de experiencia', 8, TRUE, TRUE, FALSE, 'active'),
('Pulsera de Oro con Diseño Inca', 'Pulsera de oro 18k con diseño inspirado en la cultura Inca. Trabajo artesanal excepcional.', 280.00, NULL, 2, 'Elena Torres', 'Cuenca, Ecuador', '25 años de experiencia', 5, TRUE, FALSE, TRUE, 'active'),
('Anillo de Plata con Ópalo', 'Anillo de plata con ópalo natural. Diseño moderno con toque artesanal.', 85.00, 95.00, 2, 'Diego Ramírez', 'Guayaquil, Ecuador', '10 años de experiencia', 12, FALSE, TRUE, FALSE, 'active'),

-- Textil
('Manta Andina Tejida a Mano', 'Manta tradicional tejida en telar de cintura. Colores vibrantes y diseño ancestral.', 180.00, 220.00, 3, 'Rosa Quispe', 'Otavalo, Ecuador', '30 años de experiencia', 6, TRUE, TRUE, FALSE, 'active'),
('Chal de Lana de Alpaca', 'Chal suave y cálido hecho con lana de alpaca 100% natural. Perfecto para el frío.', 95.00, NULL, 3, 'Carmen Yupa', 'Riobamba, Ecuador', '18 años de experiencia', 15, TRUE, FALSE, TRUE, 'active'),
('Cartera Bordada a Mano', 'Cartera bordada con hilos de colores. Cada puntada es única y especial.', 65.00, 75.00, 3, 'Patricia Flores', 'Ambato, Ecuador', '12 años de experiencia', 20, FALSE, TRUE, FALSE, 'active'),

-- Madera
('Caja de Madera Tallada', 'Caja de madera tallada con motivos indígenas. Perfecta para guardar tesoros.', 75.00, 85.00, 4, 'José Morales', 'Esmeraldas, Ecuador', '22 años de experiencia', 8, TRUE, TRUE, FALSE, 'active'),
('Juego de Ajedrez Artesanal', 'Juego de ajedrez tallado a mano en madera de cedro. Piezas únicas y detalladas.', 150.00, NULL, 4, 'Luis Castillo', 'Loja, Ecuador', '15 años de experiencia', 4, TRUE, FALSE, TRUE, 'active'),
('Marco de Fotos Tallado', 'Marco de fotos tallado con diseños florales. Ideal para regalar.', 45.00, 50.00, 4, 'Miguel Ángel', 'Cuenca, Ecuador', '10 años de experiencia', 18, FALSE, TRUE, FALSE, 'active'),

-- Vidrio
('Florero de Vidrio Soplado', 'Florero de vidrio soplado a mano. Colores únicos y forma artística.', 110.00, 130.00, 5, 'Arturo Vega', 'Guayaquil, Ecuador', '28 años de experiencia', 6, TRUE, TRUE, FALSE, 'active'),
('Copa de Vidrio Artesanal', 'Copa de vidrio soplado con diseño único. Perfecta para ocasiones especiales.', 85.00, NULL, 5, 'Sofía Mendoza', 'Cuenca, Ecuador', '16 años de experiencia', 12, TRUE, FALSE, TRUE, 'active'),
('Lámpara de Vidrio Coloreado', 'Lámpara de vidrio coloreado con técnica tradicional. Iluminación artística.', 200.00, 250.00, 5, 'Ricardo Paz', 'Quito, Ecuador', '20 años de experiencia', 3, FALSE, TRUE, FALSE, 'active'),

-- Cuero
('Billetera de Cuero Artesanal', 'Billetera de cuero genuino cosida a mano. Diseño elegante y duradero.', 55.00, 65.00, 6, 'Fernando Rojas', 'Loja, Ecuador', '14 años de experiencia', 25, TRUE, TRUE, FALSE, 'active'),
('Cinturón de Cuero Bordado', 'Cinturón de cuero con bordados artesanales. Único y elegante.', 75.00, NULL, 6, 'Gloria Herrera', 'Ambato, Ecuador', '19 años de experiencia', 15, TRUE, FALSE, TRUE, 'active'),
('Bolso de Cuero Tejido', 'Bolso de cuero con técnica de tejido artesanal. Funcional y hermoso.', 120.00, 140.00, 6, 'Héctor Valdez', 'Esmeraldas, Ecuador', '12 años de experiencia', 10, FALSE, TRUE, FALSE, 'active');

-- Insertar imágenes de productos
INSERT INTO product_images (product_id, image_url, is_primary) VALUES
-- Jarrón Artesanal
(1, '/handmade-ceramic-vase.png', TRUE),
(1, '/ceramic-vase-2.jpg', FALSE),
(1, '/ceramic-vase-3.jpg', FALSE),

-- Taza de Cerámica
(2, '/ceramic-cup.jpg', TRUE),
(2, '/ceramic-cup-2.jpg', FALSE),

-- Plato Decorativo
(3, '/decorative-plate.jpg', TRUE),

-- Collar de Plata
(4, '/silver-turquoise-necklace.png', TRUE),
(4, '/necklace-2.jpg', FALSE),
(4, '/necklace-3.jpg', FALSE),

-- Pulsera de Oro
(5, '/gold-bracelet.jpg', TRUE),
(5, '/bracelet-2.jpg', FALSE),

-- Anillo de Plata
(6, '/silver-ring.jpg', TRUE),

-- Manta Andina
(7, '/handwoven-rug-textile.png', TRUE),
(7, '/blanket-2.jpg', FALSE),

-- Chal de Lana
(8, '/alpaca-shawl.jpg', TRUE),
(8, '/shawl-2.jpg', FALSE),

-- Cartera Bordada
(9, '/embroidered-bag.jpg', TRUE),

-- Caja de Madera
(10, '/carved-wooden-box.png', TRUE),
(10, '/wooden-box-2.jpg', FALSE),

-- Juego de Ajedrez
(11, '/chess-set.jpg', TRUE),
(11, '/chess-2.jpg', FALSE),

-- Marco de Fotos
(12, '/photo-frame.jpg', TRUE),

-- Florero de Vidrio
(13, '/glass-vase.jpg', TRUE),
(13, '/vase-2.jpg', FALSE),

-- Copa de Vidrio
(14, '/glass-cup.jpg', TRUE),

-- Lámpara de Vidrio
(15, '/glass-lamp.jpg', TRUE),

-- Billetera de Cuero
(16, '/leather-wallet.jpg', TRUE),
(16, '/wallet-2.jpg', FALSE),

-- Cinturón de Cuero
(17, '/leather-belt.jpg', TRUE),

-- Bolso de Cuero
(18, '/leather-bag.jpg', TRUE),
(18, '/bag-2.jpg', FALSE);

-- Insertar características de productos
INSERT INTO product_features (product_id, feature_text) VALUES
-- Jarrón Artesanal
(1, 'Hecho a mano con técnicas ancestrales'),
(1, 'Material: Barro natural'),
(1, 'Tamaño: 25cm de altura'),
(1, 'Colores: Terracota natural'),

-- Taza de Cerámica
(2, 'Pintura a mano única'),
(2, 'Material: Cerámica de alta calidad'),
(2, 'Capacidad: 350ml'),
(2, 'Apto para microondas'),

-- Collar de Plata
(4, 'Plata 925 genuina'),
(4, 'Piedra turquesa natural'),
(4, 'Longitud ajustable'),
(4, 'Incluye certificado de autenticidad'),

-- Manta Andina
(7, 'Tejida en telar de cintura'),
(7, 'Lana 100% natural'),
(7, 'Diseño ancestral'),
(7, 'Tamaño: 1.5m x 1m'),

-- Caja de Madera
(10, 'Madera de cedro natural'),
(10, 'Tallado a mano'),
(10, 'Acabado con aceite natural'),
(10, 'Tamaño: 15cm x 10cm x 8cm'),

-- Florero de Vidrio
(13, 'Vidrio soplado a mano'),
(13, 'Colores únicos'),
(13, 'Altura: 30cm'),
(13, 'Ideal para flores naturales'),

-- Billetera de Cuero
(16, 'Cuero genuino'),
(16, 'Cosida a mano'),
(16, 'Múltiples compartimentos'),
(16, 'Diseño elegante y duradero');

-- Insertar reseñas de productos
INSERT INTO product_reviews (product_id, user_id, rating, review_text, status) VALUES
(1, 1, 5, 'Hermoso jarrón, la calidad es excepcional y llegó muy bien empacado.', 'approved'),
(1, 2, 4, 'Muy bonito, aunque esperaba que fuera un poco más grande.', 'approved'),
(4, 1, 5, 'El collar es espectacular, la plata es de excelente calidad.', 'approved'),
(4, 3, 5, 'Perfecto regalo para mi esposa, le encantó.', 'approved'),
(7, 2, 5, 'La manta es suave y cálida, los colores son vibrantes.', 'approved'),
(7, 4, 4, 'Hermosa manta, perfecta para el frío.', 'approved'),
(10, 1, 5, 'Caja muy bien hecha, el tallado es hermoso.', 'approved'),
(13, 3, 5, 'El florero es una obra de arte, los colores son únicos.', 'approved'),
(16, 2, 4, 'Billetera de excelente calidad, muy bien cosida.', 'approved');

-- Insertar usuarios de ejemplo
INSERT INTO users (first_name, last_name, email, password, cedula, phone, address, city, status) VALUES
('Juan', 'Pérez', 'juan.perez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '1234567890', '0987654321', 'Av. Amazonas 123', 'Quito', 'active'),
('María', 'González', 'maria.gonzalez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0987654321', '0998765432', 'Calle 10 de Agosto 456', 'Guayaquil', 'active'),
('Carlos', 'Rodríguez', 'carlos.rodriguez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '1122334455', '0977888999', 'Av. 9 de Octubre 789', 'Cuenca', 'active'),
('Ana', 'López', 'ana.lopez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '5544332211', '0966555444', 'Calle Bolívar 321', 'Ambato', 'active');

-- Insertar algunos items en carrito de ejemplo
INSERT INTO cart_items (user_id, product_id, quantity) VALUES
(1, 1, 2),
(1, 4, 1),
(2, 7, 1),
(3, 10, 1);

-- Insertar algunos favoritos de ejemplo
INSERT INTO wishlist (user_id, product_id) VALUES
(1, 4),
(1, 7),
(2, 1),
(2, 13),
(3, 16); 