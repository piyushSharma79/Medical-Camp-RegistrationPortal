export type MedicalCamp = {
  id: string;
  name: string;
  specialty: string;
  date_label: string;
  time_label: string;
  location: string;
  description: string;
  capacity: number;
  is_featured: boolean;
  created_at: string;
};

export type RegistrationStatus = 'confirmed' | 'waitlist' | 'cancelled';

export type CampRegistration = {
  id: string;
  camp_id: string;
  full_name: string;
  age: number;
  phone: string;
  email: string | null;
  notes: string | null;
  status: RegistrationStatus;
  created_at: string;
};
