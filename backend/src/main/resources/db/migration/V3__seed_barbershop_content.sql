ALTER TABLE services
  ADD COLUMN description VARCHAR(500) NOT NULL DEFAULT '';

UPDATE services SET description = 'Corte personalizado con tijera o máquina y acabado a elección.'
WHERE name = 'Corte de autor';
UPDATE services SET description = 'Perfilado de barba con toalla caliente y productos de cuidado.'
WHERE name = 'Perfilado de barba';
UPDATE services SET description = 'Corte personalizado y perfilado de barba en una sola visita.'
WHERE name = 'Corte + barba';

INSERT INTO users(name, email, role, active) VALUES
  ('Camila Soto', 'camila.soto@barberia.example.invalid', 'BARBER', TRUE),
  ('Diego Araya', 'diego.araya@barberia.example.invalid', 'BARBER', TRUE),
  ('Fernanda Muñoz', 'fernanda.munoz@cliente.example.invalid', 'CLIENT', TRUE),
  ('Joaquín Silva', 'joaquin.silva@cliente.example.invalid', 'CLIENT', TRUE),
  ('Valentina Reyes', 'valentina.reyes@cliente.example.invalid', 'CLIENT', TRUE),
  ('Fernando Perez', 'fernandoperez@gmail.com', 'ADMIN', TRUE);

INSERT INTO barbers(user_id, specialty, bio)
SELECT id, 'Degradados y diseño', 'Especialista en degradados, diseños personalizados y acabados prolijos.'
FROM users WHERE email = 'camila.soto@barberia.example.invalid';
INSERT INTO barbers(user_id, specialty, bio)
SELECT id, 'Barba y cortes clásicos', 'Combina técnicas clásicas con asesoría de estilo y cuidado de barba.'
FROM users WHERE email = 'diego.araya@barberia.example.invalid';

CREATE TABLE blog_posts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  published_at DATE NOT NULL,
  reading_minutes INT NOT NULL,
  excerpt VARCHAR(500) NOT NULL
);

INSERT INTO blog_posts(title, category, published_at, reading_minutes, excerpt) VALUES
  ('Cómo elegir un corte que se adapte a tu estilo', 'Estilo', '2026-12-01', 4,
   'La forma de tu rostro, tu rutina y la textura del cabello ayudan a encontrar un corte cómodo y fácil de mantener.'),
  ('Una rutina sencilla para cuidar la barba', 'Cuidado personal', '2026-12-04', 3,
   'Limpieza, hidratación y un perfilado regular son la base para mantener la barba saludable entre visitas.'),
  ('Qué esperar de un buen degradado', 'Técnicas', '2026-12-08', 5,
   'Te contamos cómo se construye un degradado equilibrado y qué detalles conversar con tu barbero antes de comenzar.');

CREATE TABLE shop_profile (
  id BIGINT PRIMARY KEY,
  about VARCHAR(1200) NOT NULL
);

INSERT INTO shop_profile(id, about) VALUES
  (1, 'Somos una barbería de barrio dedicada al oficio, al detalle y a la buena conversación. Nuestro equipo combina técnicas clásicas con estilos actuales para ofrecer una atención cercana y personalizada. Queremos que cada visita sea un momento para desconectarte, renovar tu estilo y salir sintiéndote bien. Reserva tu hora en línea y te esperamos.');
