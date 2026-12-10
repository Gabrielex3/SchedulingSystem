INSERT INTO services(name,minutes,price) VALUES
('Corte de autor',45,18000),('Perfilado de barba',30,12000),('Corte + barba',60,25000);
INSERT INTO users(name,email,role) VALUES ('Mateo Rojas','mateo@example.invalid','BARBER');
INSERT INTO barbers(user_id,specialty,bio) SELECT id,'Cortes clásicos y degradados','Precisión a tijera y acabados naturales.' FROM users WHERE email='mateo@example.invalid';
