/*
# Create the medical camp portal data model

1. New Tables
- `medical_camps`: Public camp listings shown in the portal.
  - `id`: UUID primary key.
  - `name`: Camp title.
  - `specialty`: Main care category.
  - `date_label`: Human-readable scheduled date.
  - `time_label`: Human-readable opening hours.
  - `location`: Venue and area.
  - `description`: Short public description.
  - `capacity`: Maximum participant count.
  - `is_featured`: Whether the camp is highlighted.
  - `created_at`: Creation timestamp.
- `camp_registrations`: Participant submissions connected to a camp.
  - `id`: UUID primary key.
  - `camp_id`: Related medical camp.
  - `full_name`: Participant name.
  - `age`: Participant age.
  - `phone`: Contact number.
  - `email`: Optional email address.
  - `notes`: Optional health or access notes.
  - `status`: Registration status.
  - `created_at`: Submission timestamp.

2. Security
- Row Level Security is enabled on both tables.
- This is an intentionally public, no-sign-in demonstration portal, so anon and authenticated users can read camp listings and create registrations.
- Registration records can be read, updated, and deleted by the shared portal for the included participant-management view.

3. Important Notes
- The seeded camp records provide useful content on first load.
- A foreign key keeps registrations attached to valid camps.
*/

CREATE TABLE IF NOT EXISTS medical_camps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  specialty text NOT NULL,
  date_label text NOT NULL,
  time_label text NOT NULL,
  location text NOT NULL,
  description text NOT NULL,
  capacity integer NOT NULL DEFAULT 100,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS camp_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  camp_id uuid NOT NULL REFERENCES medical_camps(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  age integer NOT NULL,
  phone text NOT NULL,
  email text,
  notes text,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE medical_camps ENABLE ROW LEVEL SECURITY;
ALTER TABLE camp_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view medical camps" ON medical_camps;
CREATE POLICY "Public can view medical camps" ON medical_camps FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can add medical camps" ON medical_camps;
CREATE POLICY "Public can add medical camps" ON medical_camps FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update medical camps" ON medical_camps;
CREATE POLICY "Public can update medical camps" ON medical_camps FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete medical camps" ON medical_camps;
CREATE POLICY "Public can delete medical camps" ON medical_camps FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can view registrations" ON camp_registrations;
CREATE POLICY "Public can view registrations" ON camp_registrations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can add registrations" ON camp_registrations;
CREATE POLICY "Public can add registrations" ON camp_registrations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update registrations" ON camp_registrations;
CREATE POLICY "Public can update registrations" ON camp_registrations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete registrations" ON camp_registrations;
CREATE POLICY "Public can delete registrations" ON camp_registrations FOR DELETE TO anon, authenticated USING (true);

INSERT INTO medical_camps (name, specialty, date_label, time_label, location, description, capacity, is_featured)
SELECT * FROM (VALUES
  ('Heart & Wellness Day', 'Cardiology', 'Saturday, 18 May 2025', '08:30 AM – 02:00 PM', 'Civic Community Hall · Downtown', 'Free blood pressure, heart-risk and lifestyle screenings with a specialist care team.', 180, true),
  ('Women’s Health Check', 'Women’s health', 'Sunday, 25 May 2025', '09:00 AM – 03:30 PM', 'Hope Medical Centre · Eastside', 'A supportive day for routine screenings, consultations and practical health education.', 120, true),
  ('Family Care Clinic', 'General medicine', 'Saturday, 07 June 2025', '08:00 AM – 01:00 PM', 'Riverside School · North District', 'Bring the whole family for friendly check-ups, referrals and preventive care guidance.', 150, false)
) AS seeded(name, specialty, date_label, time_label, location, description, capacity, is_featured)
WHERE NOT EXISTS (SELECT 1 FROM medical_camps);

CREATE INDEX IF NOT EXISTS camp_registrations_camp_id_idx ON camp_registrations(camp_id);
CREATE INDEX IF NOT EXISTS camp_registrations_created_at_idx ON camp_registrations(created_at DESC);