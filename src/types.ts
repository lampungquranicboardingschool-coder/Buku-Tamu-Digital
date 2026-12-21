import type { Timestamp } from 'firebase/firestore';

export type Gender = 'Laki-laki' | 'Perempuan';
export type VisitStatus = 'CHECK-IN' | 'CHECK-OUT';
export type StaffRole = 'admin' | 'petugas';
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface VisitorRecord {
  id: string;
  regNumber: string;
  fullName: string;
  phone: string;
  institution: string;
  address: string;
  gender: Gender;
  category: string;
  purpose: string;
  meetingWith: string;
  unit: string;
  guestCount: number;
  notes: string;
  visitDate: string; // YYYY-MM-DD
  visitMonth: string; // YYYY-MM
  visitYear: string; // YYYY
  checkInTimeText: string; // HH:MM
  checkOutTimeText: string | null;
  checkInAt: Timestamp | null;
  checkOutAt: Timestamp | null;
  durationMinutes: number | null;
  status: VisitStatus;
  checkedOutBy: string | null;
  hasPhoto: boolean;
  hasSignature: boolean;
  updatedAt: Timestamp | null;
}

export interface VisitorMediaRecord {
  regNumber: string;
  photoData: string;
  signatureData: string;
  createdAt: Timestamp | null;
}

export interface VisitorFormInput {
  fullName: string;
  phone: string;
  institution: string;
  address: string;
  gender: Gender;
  category: string;
  purpose: string;
  meetingWith: string;
  unit: string;
  guestCount: number;
  notes: string;
  photoData: string;
  signatureData: string;
}

export interface VisitConfirmation {
  visitorId: string;
  regNumber: string;
  fullName: string;
  institution: string;
  category: string;
  purpose: string;
  meetingWith: string;
  unit: string;
  guestCount: number;
  visitDateText: string;
  checkInTimeText: string;
  hasPhoto: boolean;
  hasSignature: boolean;
}

export interface SchoolConfig {
  schoolName: string;
  shortName: string;
  appName: string;
  tagline: string;
  greetingText: string;
  address: string;
  phone: string;
  email: string;
  headmasterName: string;
  headmasterTitle: string;
  defaultReceptionistName: string;
  logoData: string;
  heroImageData: string;
  categories: string[];
  purposes: string[];
  units: string[];
  defaultReportPeriod: ReportPeriod;
  updatedAt?: Timestamp | null;
}

export interface StaffMember {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StaffInvite {
  id: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  createdBy: string;
  createdAt: Timestamp | null;
}

export type AppView = 'welcome' | 'form' | 'confirmation' | 'admin-login' | 'admin';
export type AdminTab = 'dashboard' | 'visitors' | 'qr' | 'reports' | 'settings';
