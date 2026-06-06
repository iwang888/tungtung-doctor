/**
 * Shared Type Definitions for mydoctor Medical Platform
 */

export interface UserProfile {
  id: string;
  nationalId: string;       // Thai National ID (masked/secure)
  fullName: string;
  phone: string;
  address: string;          // User address for location calculations
  province: string;
  latitude: number;         // Decimal coordinate for proximity
  longitude: number;        // Decimal coordinate for proximity
  verifiedFace: boolean;    // Flag indicating verified with biometric facial scan
  weight?: number;          // kg
  height?: number;          // cm
  bmi?: number;             // BMI value
  bmiCategory?: string;     // BMI Classification
  updatedAt: string;
}

export interface MedicalDepartment {
  id: string;
  nameTh: string;
  nameEn: string;
  descriptionTh: string;
  icon: string;             // Lucide icon key
  doctorsCount: number;
}

export interface Doctor {
  id: string;
  nameTh: string;
  nameEn: string;
  title: string;
  departmentId: string;
  availability: string;
  image: string;
  phone: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  departmentId: string;
  doctorId: string;
  appointmentDate: string;  // 'YYYY-MM-DD'
  appointmentTime: string;  // 'HH:MM'
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Medicine {
  id: string;
  nameTh: string;
  nameEn: string;
  genericName: string;
  category: string;
  pricePerUnit: number;
  unit: string;
  instructions: string;
  description: string;
}

export interface PrescriptionMedicine {
  medicineId: string;
  nameTh: string;
  nameEn: string;
  dosage: string;           // e.g. "1 เม็ด"
  frequency: string;        // e.g. "หลังอาหาร เช้า-เย็น"
  quantity: number;         // e.g. 10
  pricePerUnit: number;
  totalPrice: number;
}

export interface Prescription {
  id: string;
  appointmentId?: string;
  patientId: string;
  doctorName: string;
  departmentTh: string;
  diagnosedDate: string;    // 'YYYY-MM-DD HH:mm'
  symptoms: string;
  diagnosisText: string;
  status: 'pending' | 'ordered' | 'completed'; // pending = checked by patient, ordered = patient clicked buy, completed = delivered
  medicines: PrescriptionMedicine[];
  totalAmount: number;
  shippingAddress?: string;
  orderedAt?: string;
}

export interface HomeCareRequest {
  id: string;
  patientId: string;
  patientName: string;
  serviceType: 'ambulance' | 'homecare_nurse' | 'bedridden_care';
  phone: string;
  address: string;
  symptoms: string;
  status: 'pending' | 'dispatched' | 'arrived' | 'completed';
  requestedAt: string;
}

export interface HospitalPartner {
  id: string;
  nameTh: string;
  nameEn: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  distanceKm?: number;      // Calculated distance
  isMainBranch: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  sources?: Array<{
    title: string;
    url: string;
  }>;
}
