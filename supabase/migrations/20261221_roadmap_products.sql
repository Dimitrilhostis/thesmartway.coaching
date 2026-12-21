insert into products (name, slug, category, description, price_cents, published)
select 'Aura · Niveau 1', 'aura', 'roadmap', 'Comprendre, percevoir et entretenir son énergie : aura, ressenti, nettoyage et chakras.', 0, false
where not exists (select 1 from products where slug = 'aura');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Aura', 'pack-aura', 'roadmap', 'Comprendre, percevoir et entretenir son énergie : aura, ressenti, nettoyage et chakras.', 0, false
where not exists (select 1 from products where slug = 'pack-aura');
insert into products (name, slug, category, description, price_cents, published)
select 'Auto-coiffure · Niveau 1', 'auto-coiffure', 'roadmap', 'Apprendre à se couper et coiffer les cheveux soi-même, avec méthode et confiance.', 0, false
where not exists (select 1 from products where slug = 'auto-coiffure');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Auto-coiffure', 'pack-auto-coiffure', 'roadmap', 'Apprendre à se couper et coiffer les cheveux soi-même, avec méthode et confiance.', 0, false
where not exists (select 1 from products where slug = 'pack-auto-coiffure');
insert into products (name, slug, category, description, price_cents, published)
select 'Cuisine · Niveau 1', 'cuisine', 'roadmap', 'Maîtriser la nutrition, les techniques culinaires, l''inspiration et les associations de goûts.', 0, false
where not exists (select 1 from products where slug = 'cuisine');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Cuisine', 'pack-cuisine', 'roadmap', 'Maîtriser la nutrition, les techniques culinaires, l''inspiration et les associations de goûts.', 0, false
where not exists (select 1 from products where slug = 'pack-cuisine');
insert into products (name, slug, category, description, price_cents, published)
select 'Dessin · Niveau 1', 'dessin', 'roadmap', 'De l''observation au style personnel : trait, valeurs, perspective et couleur.', 0, false
where not exists (select 1 from products where slug = 'dessin');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Dessin', 'pack-dessin', 'roadmap', 'De l''observation au style personnel : trait, valeurs, perspective et couleur.', 0, false
where not exists (select 1 from products where slug = 'pack-dessin');
insert into products (name, slug, category, description, price_cents, published)
select 'Massages · Niveau 1', 'massages', 'roadmap', 'Du geste de base à la séance complète : anatomie, techniques, types de massage et ambiance.', 0, false
where not exists (select 1 from products where slug = 'massages');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Massages', 'pack-massages', 'roadmap', 'Du geste de base à la séance complète : anatomie, techniques, types de massage et ambiance.', 0, false
where not exists (select 1 from products where slug = 'pack-massages');
insert into products (name, slug, category, description, price_cents, published)
select 'Musique · Niveau 1', 'musique', 'roadmap', 'Théorie, piano, guitare et saxophone : une progression commune des premiers sons à l''improvisation.', 0, false
where not exists (select 1 from products where slug = 'musique');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Musique', 'pack-musique', 'roadmap', 'Théorie, piano, guitare et saxophone : une progression commune des premiers sons à l''improvisation.', 0, false
where not exists (select 1 from products where slug = 'pack-musique');
insert into products (name, slug, category, description, price_cents, published)
select 'Sexe · Niveau 1', 'sexe', 'roadmap', 'Une approche saine et bienveillante : connaissance de soi, communication, santé et intimité (adultes).', 0, false
where not exists (select 1 from products where slug = 'sexe');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Sexe', 'pack-sexe', 'roadmap', 'Une approche saine et bienveillante : connaissance de soi, communication, santé et intimité (adultes).', 0, false
where not exists (select 1 from products where slug = 'pack-sexe');
insert into products (name, slug, category, description, price_cents, published)
select 'Sport · Niveau 1', 'sport', 'roadmap', 'Construire une condition physique complète : mobilité, cardio, force et récupération.', 0, false
where not exists (select 1 from products where slug = 'sport');
insert into products (name, slug, category, description, price_cents, published)
select 'Pack Sport', 'pack-sport', 'roadmap', 'Construire une condition physique complète : mobilité, cardio, force et récupération.', 0, false
where not exists (select 1 from products where slug = 'pack-sport');
