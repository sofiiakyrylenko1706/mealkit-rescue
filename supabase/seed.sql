-- Sample data for the demo store. All people, emails and addresses are made up.

insert into public.products (slug, name, description, price_cents, image, calories, prep_minutes, tags) values
('miso-salmon-bowl','Miso salmon bowl','Glazed salmon, sushi rice, pickled cucumber and sesame greens.',1490,'/images/miso-salmon-bowl.jpg',640,25,'{fish,high-protein}'),
('green-curry','Thai green curry','Coconut green curry with tofu, aubergine and jasmine rice.',1290,'/images/green-curry.jpg',590,30,'{vegan,spicy}'),
('harissa-chicken','Harissa chicken traybake','Roast chicken thighs, chickpeas, peppers and lemon yoghurt.',1390,'/images/harissa-chicken.jpg',710,35,'{high-protein}'),
('mushroom-risotto','Wild mushroom risotto','Arborio, chestnut mushrooms, parmesan and thyme butter.',1190,'/images/mushroom-risotto.jpg',620,40,'{vegetarian}'),
('beef-tacos','Smoky beef tacos','Chipotle beef, charred corn salsa, lime crema and soft tortillas.',1450,'/images/beef-tacos.jpg',780,25,'{family}'),
('halloumi-salad','Halloumi grain salad','Grilled halloumi, freekeh, roast squash, pomegranate and mint.',1250,'/images/halloumi-salad.jpg',560,20,'{vegetarian,quick}'),
('prawn-noodles','Garlic prawn noodles','Udon, king prawns, pak choi and a chilli garlic sauce.',1550,'/images/prawn-noodles.jpg',610,15,'{fish,quick}'),
('lentil-dal','Red lentil dal','Coconut dal with spinach, crispy shallots and garlic flatbread.',990,'/images/lentil-dal.jpg',520,30,'{vegan,budget}');

-- Demo accounts (password for both: mealkit-demo). Test data only.
do $$
declare
  ana uuid := 'a1a1a1a1-0000-4000-8000-000000000001';
  ben uuid := 'b2b2b2b2-0000-4000-8000-000000000002';
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
  values
    ('00000000-0000-0000-0000-000000000000', ana, 'authenticated', 'authenticated', 'ana@mealkit.test', extensions.crypt('mealkit-demo', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ana Ortega"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', ben, 'authenticated', 'authenticated', 'ben@mealkit.test', extensions.crypt('mealkit-demo', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ben Walsh"}', now(), now(), '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values
    (gen_random_uuid(), ana, ana::text, jsonb_build_object('sub', ana::text, 'email', 'ana@mealkit.test', 'email_verified', true), 'email', now(), now(), now()),
    (gen_random_uuid(), ben, ben::text, jsonb_build_object('sub', ben::text, 'email', 'ben@mealkit.test', 'email_verified', true), 'email', now(), now(), now());

  update public.profiles set phone = '+44 7700 900111', address = '14 Elm Row, Leeds LS2 7AB' where id = ana;
  update public.profiles set phone = '+44 7700 900222', address = '3 Harbour Lane, Bristol BS1 4QA' where id = ben;

  insert into public.orders (user_id, email, full_name, phone, address, items, total_cents, status, created_at) values
    (ana, 'ana@mealkit.test', 'Ana Ortega', '+44 7700 900111', '14 Elm Row, Leeds LS2 7AB', '[{"slug":"miso-salmon-bowl","name":"Miso salmon bowl","qty":2,"price_cents":1490}]', 2980, 'delivered', now() - interval '9 days'),
    (ana, 'ana@mealkit.test', 'Ana Ortega', '+44 7700 900111', '14 Elm Row, Leeds LS2 7AB', '[{"slug":"lentil-dal","name":"Red lentil dal","qty":3,"price_cents":990}]', 2970, 'paid', now() - interval '1 day'),
    (ben, 'ben@mealkit.test', 'Ben Walsh', '+44 7700 900222', '3 Harbour Lane, Bristol BS1 4QA', '[{"slug":"beef-tacos","name":"Smoky beef tacos","qty":1,"price_cents":1450},{"slug":"green-curry","name":"Thai green curry","qty":1,"price_cents":1290}]', 2740, 'delivered', now() - interval '4 days');
end $$;

-- Staff account for /admin (added on day 2; is_admin can only be set here or in the dashboard).
do $$
declare sam uuid := 'c3c3c3c3-0000-4000-8000-000000000003';
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', sam, 'authenticated', 'authenticated', 'sam@mealkit.test', extensions.crypt('mealkit-demo', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sam Reid"}', now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), sam, sam::text, jsonb_build_object('sub', sam::text, 'email', 'sam@mealkit.test', 'email_verified', true), 'email', now(), now(), now());
  update public.profiles set is_admin = true where id = sam;
end $$;
