-- ==============================================================================
-- CampusLost — Deterministic Repeatable Demo Seed Script
-- File: 20241027_seed_demo_data.sql
-- Description: Inserts realistic demonstration records for student, staff,
--              and administrator workflows into Supabase.
-- Safety: Non-destructive. Uses ON CONFLICT DO NOTHING. Never overwrites or
--         deletes existing production or user records.
-- ==============================================================================

-- 1. Ensure unique constraint on ref_code for items (if not already present)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'items_ref_code_key'
  ) THEN
    ALTER TABLE public.items ADD CONSTRAINT items_ref_code_key UNIQUE (ref_code);
  END IF;
END $$;

-- 2. Ensure unique constraint on ticket_code for claims (if not already present)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'claims_ticket_code_key'
  ) THEN
    ALTER TABLE public.claims ADD CONSTRAINT claims_ticket_code_key UNIQUE (ticket_code);
  END IF;
END $$;

-- 3. Deterministic Demo Items Seed
INSERT INTO public.items (
  ref_code,
  title,
  category,
  type,
  brand,
  facility,
  specific_location,
  incident_date,
  time_window,
  description,
  secret_proof,
  custody_status,
  locker_number,
  reporter_id,
  image_url
) VALUES
  (
    'EEC-LST-4412',
    'Casio fx-991CW Scientific Calculator',
    'Scientific Calculators & Electronics',
    'lost',
    'Casio',
    'Mechanical Engineering Block',
    'Audi 2, Row F, Seat 14',
    '2024-09-28',
    'Morning (08:30 AM - 11:00 AM)',
    'Black chassis with silver bezel, standard slide-on case. Lost during Heat Transfer lecture.',
    'Small blue vinyl robotics sticker inside battery compartment lid + solar strip scratch.',
    'potential_match',
    NULL,
    'usr-student-01',
    'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-LST-2201',
    'Dell USB-C 65W Laptop Charger',
    'Scientific Calculators & Electronics',
    'lost',
    'Dell',
    'Central Computing Facility (CCF)',
    'CAD/CAM Lab 3, Terminal 18',
    '2024-09-29',
    'Afternoon Practical (01:30 PM - 03:30 PM)',
    'Original black Dell 65W Type-C adapter with Indian 3-pin cable.',
    'Green electrical tape wrapped around the strain relief.',
    'claim_pending',
    NULL,
    'usr-student-01',
    'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-LST-3391',
    'Blue HydroFlask Insulated Bottle',
    'Bags, Umbrellas & Bottles',
    'lost',
    'Hydro Flask',
    'Main Sports Ground & Canteen',
    'Spectator Stand, Section B',
    '2024-09-27',
    'Evening Extracurricular (03:30 PM - 05:30 PM)',
    '750ml cobalt blue insulated water bottle with EEC Rover Scouts badge sticker.',
    'Dent on stainless steel rim cap and marker initials in strap.',
    'reported',
    NULL,
    'usr-student-03',
    'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-FND-8841',
    'Casio fx-991CW Calculator (Found Mech Block)',
    'Scientific Calculators & Electronics',
    'found',
    'Casio',
    'Mechanical Engineering Block',
    'Staircase between Ground and 1st Floor',
    '2024-09-28',
    'Morning (08:30 AM - 11:00 AM)',
    'Found on staircase handrail ledge. Clean condition with cover.',
    'Blue sticker inside battery compartment with robotics team emblem.',
    'ready_for_pickup',
    'Locker #14B',
    'usr-student-02',
    'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-FND-8110',
    'Casio fx-991EX ClassWiz Calculator',
    'Scientific Calculators & Electronics',
    'found',
    'Casio',
    'Central Library & Research Hall',
    '2nd Floor Reading Hall, Desk #42',
    '2024-09-29',
    'Morning (08:30 AM - 11:00 AM)',
    'Found on Desk #42 near journals rack. Hard plastic cover attached.',
    'Roll number starting with 310621 etched near top edge.',
    'in_custody',
    'Locker #08A',
    'usr-staff-01',
    'https://images.unsplash.com/photo-1611125832047-1d7ad1e8e48f?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-FND-7204',
    'Easwari Student ID Card & Maroon Lanyard',
    'College ID Cards & Wallets',
    'found',
    'EEC Official',
    'Central Computing Facility (CCF)',
    'Lab 4 Terminal 22',
    '2024-09-29',
    'Afternoon Practical (01:30 PM - 03:30 PM)',
    'Student ID card in clear pouch with Department of EEE maroon lanyard.',
    'Student photo and full register number 310623105044 visible on card.',
    'ready_for_pickup',
    'Bin #04C',
    'usr-student-04',
    'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-FND-6512',
    'Boat Airdopes 141 TWS Earbuds (White Case)',
    'Audio Gear & Earbuds',
    'found',
    'Boat',
    'Auditorium 1 & 2',
    'Audi 1 Main Foyer, Left Couch',
    '2024-09-28',
    'Mid-Day Lecture (11:00 AM - 01:30 PM)',
    'White magnetic charging case with both wireless earbuds inside.',
    'Small yellow smiley sticker on bottom of case next to Type-C port.',
    'in_custody',
    'Locker #19A',
    'usr-staff-01',
    'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-FND-4389',
    'Honda Two-Wheeler Key with Leather Fob',
    'Keys & Vehicle Access',
    'found',
    'Honda',
    'Campus Bus Bay & Parking',
    'Two-Wheeler Parking Lot 2 near Gate 3',
    '2024-09-29',
    'Morning (08:30 AM - 11:00 AM)',
    'Single ignition key on braided black leather keychain.',
    'Distinctive brass mini carabiner clip attached alongside.',
    'awaiting_intake',
    NULL,
    'usr-student-04',
    'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80'
  ),
  (
    'EEC-FND-3190',
    'Fastrack Reflex Beat Smartwatch',
    'Watches & Jewelry',
    'found',
    'Fastrack',
    'Main Sports Ground & Canteen',
    'Badminton Court Bench',
    '2024-09-25',
    'Evening Extracurricular (03:30 PM - 05:30 PM)',
    'Black silicone strap fitness tracker with rectangular display.',
    'Custom neon green buckle strap pin replacement.',
    'returned',
    'Locker #03A',
    'usr-staff-01',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'
  )
ON CONFLICT (ref_code) DO NOTHING;


-- 4. Deterministic Demo Claims Seed Covering All States
INSERT INTO public.claims (
  ticket_code,
  item_id,
  item_title,
  claimant_id,
  claimant_name,
  submitted_proof,
  contact_email,
  contact_phone,
  student_id_number,
  verification_token,
  officer_notes,
  status
) VALUES
  -- State: approved (Ready for pickup with token)
  (
    'EEC-CLM-7729',
    'EEC-FND-8841',
    'Casio fx-991CW Calculator (Found Mech Block)',
    'usr-student-01',
    'Aditya R.',
    'Small blue vinyl robotics sticker inside battery compartment lid + solar strip scratch.',
    'aditya.r@easwari.ac.in',
    '+91 98402 12345',
    '310622104018',
    '7729-AUTH',
    'Secret identifying proof matches physical custody item #14B. Sticker verified by Custody Officer.',
    'approved'
  ),
  -- State: under_review (Staff actively inspecting)
  (
    'EEC-CLM-8240',
    'EEC-LST-2201',
    'Dell USB-C 65W Laptop Charger',
    'usr-student-01',
    'Aditya R.',
    'Green electrical tape wrapped near the USB-C connector strain relief.',
    'aditya.r@easwari.ac.in',
    '+91 98402 12345',
    '310622104018',
    NULL,
    'Officer P. Sundaram checking security intake bay for matching charger.',
    'under_review'
  ),
  -- State: submitted / pending (Initial student filing)
  (
    'EEC-CLM-8987',
    'EEC-LST-3391',
    'Blue HydroFlask Insulated Bottle',
    'usr-student-03',
    'Pooja M.',
    'Permanent marker initials inside handle strap + base dent.',
    'pooja.m@easwari.ac.in',
    '+91 98401 98765',
    '310623106015',
    NULL,
    NULL,
    'submitted'
  ),
  -- State: evidence_requested (Staff requests specific identifying proof)
  (
    'EEC-CLM-7912',
    'EEC-FND-4389',
    'Honda Two-Wheeler Key with Leather Fob',
    'usr-student-02',
    'Karthik V.',
    'Black leather fob keychain.',
    'karthik.v@easwari.ac.in',
    '+91 98402 54321',
    '310622104042',
    NULL,
    'Please state the vehicle registration number digits or what additional mini-clip is attached.',
    'evidence_requested'
  ),
  -- State: rejected (Anti-fraud verification mismatch)
  (
    'EEC-CLM-6401',
    'EEC-FND-7204',
    'Easwari Student ID Card & Maroon Lanyard',
    'usr-student-04',
    'Deepak S.',
    'Department ECE lanyard instead of EEE.',
    'deepak.s@easwari.ac.in',
    '+91 98403 45678',
    '310623105044',
    NULL,
    'ID card in custody belongs to Department of EEE; claimant submitted ECE details.',
    'rejected'
  ),
  -- State: returned (Completed return with voucher)
  (
    'EEC-CLM-5102',
    'EEC-FND-3190',
    'Fastrack Reflex Beat Smartwatch',
    'usr-student-01',
    'Aditya R.',
    'Custom neon green buckle strap pin replacement.',
    'aditya.r@easwari.ac.in',
    '+91 98402 12345',
    '310622104018',
    '5102-AUTH',
    'Physical handover completed at Admin Block Rm 104. Student RFID verified.',
    'returned'
  )
ON CONFLICT (ticket_code) DO NOTHING;
