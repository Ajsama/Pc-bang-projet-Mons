-- PC Bang Manager : jeu de données de démonstration
-- À lancer après 01_structure.sql, sur une base vide.
-- Les mots de passe sont hachés avec bcrypt (jamais en clair dans la base).
--   clients : Demo1234  |  administrateur : Admin1234  |  employé : Employe1234

BEGIN;

-- 1) Les postes
INSERT INTO poste (numero, type, tarif_horaire, statut) VALUES
  (1,  'Standard', 3.50, 'DISPONIBLE'),
  (2,  'Standard', 3.50, 'OCCUPE'),
  (3,  'Standard', 3.50, 'DISPONIBLE'),
  (4,  'Standard', 3.50, 'DISPONIBLE'),
  (5,  'Standard', 3.50, 'MAINTENANCE'),
  (6,  'Standard', 3.50, 'OCCUPE'),
  (7,  'Premium',  5.00, 'DISPONIBLE'),
  (8,  'Premium',  5.00, 'OCCUPE'),
  (9,  'Premium',  5.00, 'DISPONIBLE'),
  (10, 'Premium',  5.00, 'HORS_SERVICE');

-- 2) Les utilisateurs (clients et personnel)
INSERT INTO utilisateur (nom, prenom, email, mot_de_passe_hash) VALUES
  ('Dupont',  'Lucas',   'lucas.dupont@mail.be', '$2b$10$W0DQGd1rCxMPLVQx.lkBf.1i0mO0vnp.wE6znDMIk/uzakSg6enLa'),
  ('Martin',  'Emma',    'emma.martin@mail.be',  '$2b$10$W0DQGd1rCxMPLVQx.lkBf.1i0mO0vnp.wE6znDMIk/uzakSg6enLa'),
  ('Lambert', 'Noah',    'noah.lambert@mail.be', '$2b$10$W0DQGd1rCxMPLVQx.lkBf.1i0mO0vnp.wE6znDMIk/uzakSg6enLa'),
  ('Dubois',  'Léa',     'lea.dubois@mail.be',   '$2b$10$W0DQGd1rCxMPLVQx.lkBf.1i0mO0vnp.wE6znDMIk/uzakSg6enLa'),
  ('Peeters', 'Liam',    'liam.peeters@mail.be', '$2b$10$W0DQGd1rCxMPLVQx.lkBf.1i0mO0vnp.wE6znDMIk/uzakSg6enLa'),
  ('Admin',   'Pc Bang', 'admin@pcbang.be',      '$2b$10$lW.KDKkDRkiUk6AICIk6nelaR7bVUnIIQ/yCGHPLmDrBQTiDFQVOm'),
  ('Accueil', 'Sam',     'employe@pcbang.be',    '$2b$10$sxP/tuALz83SX4d/6S678OWMDMA6my.stXbNTkHcOIodI3MjYRzZK');

-- 3) Un client EST un utilisateur : il a le même identifiant (on le retrouve avec l'e-mail)
INSERT INTO client (id_utilisateur, telephone)
SELECT u.id, t.telephone
FROM utilisateur u
JOIN (VALUES
  ('lucas.dupont@mail.be', '0470 12 34 56'),
  ('emma.martin@mail.be',  '0485 22 33 44'),
  ('noah.lambert@mail.be', NULL),
  ('lea.dubois@mail.be',   '0496 55 66 77'),
  ('liam.peeters@mail.be', '0472 88 99 00')
) AS t(email, telephone) ON t.email = u.email;

-- 4) Le personnel
INSERT INTO employe (id_utilisateur, role)
SELECT id, 'ADMIN' FROM utilisateur WHERE email = 'admin@pcbang.be';
INSERT INTO employe (id_utilisateur, role)
SELECT id, 'EMPLOYE' FROM utilisateur WHERE email = 'employe@pcbang.be';

-- 5) Trois réservations, demain et après-demain (les heures sont stockées en UTC, comme le fait l'application)
INSERT INTO reservation (id_client, id_poste, date_debut, date_fin)
SELECT u.id, p.id,
       (CURRENT_DATE + r.debut) AT TIME ZONE 'Europe/Brussels' AT TIME ZONE 'UTC',
       (CURRENT_DATE + r.fin)   AT TIME ZONE 'Europe/Brussels' AT TIME ZONE 'UTC'
FROM (VALUES
  ('lucas.dupont@mail.be', 7, INTERVAL '1 day 14 hours', INTERVAL '1 day 17 hours'),
  ('emma.martin@mail.be',  1, INTERVAL '1 day 18 hours', INTERVAL '1 day 20 hours'),
  ('noah.lambert@mail.be', 9, INTERVAL '2 days 15 hours', INTERVAL '2 days 19 hours')
) AS r(email, numero, debut, fin)
JOIN utilisateur u ON u.email = r.email
JOIN poste p ON p.numero = r.numero;

COMMIT;
