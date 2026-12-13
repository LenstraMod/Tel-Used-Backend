INSERT INTO "Category" ("name") VALUES
  ('Elektronik & Gadget'),
  ('Peralatan Praktikum & Akademik'),
  ('Aksesori Multimedia'),
  ('Keperluan Kos'),
  ('Fashion & Aksesori'),
  ('Olahraga & Hobi')
ON CONFLICT ("name") DO NOTHING;
