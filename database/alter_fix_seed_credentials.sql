USE smart_food_ordering;

UPDATE users
SET password_hash = '$2a$10$IHvD1DjHTwW45ZSMeP.mB.TGxse1mEEBGDRWxGvfaLsjcy/8FDt1i'
WHERE email IN ('admin@smartbite.com', 'user@smartbite.com');
