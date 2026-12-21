import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase.ts';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  DEFAULT_SCHOOL_CONFIG,
} from './constants.ts';
import {
  emailToInviteKey,
  formatIndonesianDateLong,
  formatLocalDateISO,
  formatLocalTimeHHMM,
  generateRegNumber,
  generateVisitorId,
  validateVisitorForm,
} from './validation.ts';
import type {
  SchoolConfig,
  StaffInvite,
  StaffMember,
  StaffRole,
  VisitConfirmation,
  VisitorFormInput,
  VisitorMediaRecord,
  VisitorRecord,
} from '../types.ts';

const SETTINGS_COLLECTION = 'settings';
const PUBLIC_CONFIG_ID = 'public_config';
const VISITORS_COLLECTION = 'visitors';
const MEDIA_COLLECTION = 'visitor_media';
const STAFF_COLLECTION = 'staff';
const INVITES_COLLECTION = 'staff_invites';

export async function fetchPublicConfig(): Promise<SchoolConfig> {
  const path = `${SETTINGS_COLLECTION}/${PUBLIC_CONFIG_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, PUBLIC_CONFIG_ID));
    if (!snap.exists()) {
      return DEFAULT_SCHOOL_CONFIG;
    }
    const data = snap.data() as Partial<SchoolConfig>;
    return {
      ...DEFAULT_SCHOOL_CONFIG,
      ...data,
      categories:
        Array.isArray(data.categories) && data.categories.length > 0
          ? data.categories
          : DEFAULT_SCHOOL_CONFIG.categories,
      purposes:
        Array.isArray(data.purposes) && data.purposes.length > 0
          ? data.purposes
          : DEFAULT_SCHOOL_CONFIG.purposes,
      units:
        Array.isArray(data.units) && data.units.length > 0
          ? data.units
          : DEFAULT_SCHOOL_CONFIG.units,
    };
  } catch (error) {
    console.warn('Menggunakan konfigurasi sekolah bawaan:', error);
    return DEFAULT_SCHOOL_CONFIG;
  }
}

export async function savePublicConfig(config: SchoolConfig): Promise<void> {
  const path = `${SETTINGS_COLLECTION}/${PUBLIC_CONFIG_ID}`;
  try {
    await setDoc(doc(db, SETTINGS_COLLECTION, PUBLIC_CONFIG_ID), {
      schoolName: config.schoolName.trim(),
      shortName: config.shortName.trim(),
      appName: config.appName.trim(),
      tagline: config.tagline.trim(),
      greetingText: config.greetingText.trim(),
      address: config.address.trim(),
      phone: config.phone.trim(),
      email: config.email.trim(),
      headmasterName: config.headmasterName.trim(),
      headmasterTitle: config.headmasterTitle.trim(),
      defaultReceptionistName: config.defaultReceptionistName.trim(),
      logoData: config.logoData || '',
      heroImageData: config.heroImageData || '',
      categories: config.categories.map((s) => s.trim()).filter(Boolean).slice(0, 30),
      purposes: config.purposes.map((s) => s.trim()).filter(Boolean).slice(0, 30),
      units: config.units.map((s) => s.trim()).filter(Boolean).slice(0, 30),
      defaultReportPeriod: config.defaultReportPeriod,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitVisitorEntry(input: VisitorFormInput): Promise<VisitConfirmation> {
  const validationError = validateVisitorForm(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const now = new Date();
  const visitorId = generateVisitorId();
  const regNumber = generateRegNumber(now);
  const visitDate = formatLocalDateISO(now);
  const visitMonth = visitDate.slice(0, 7);
  const visitYear = visitDate.slice(0, 4);
  const checkInTimeText = formatLocalTimeHHMM(now);
  const hasPhoto = Boolean(input.photoData);
  const hasSignature = Boolean(input.signatureData);

  const batch = writeBatch(db);
  const visitorRef = doc(db, VISITORS_COLLECTION, visitorId);
  batch.set(visitorRef, {
    regNumber,
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    institution: input.institution.trim(),
    address: input.address.trim(),
    gender: input.gender,
    category: input.category.trim(),
    purpose: input.purpose.trim(),
    meetingWith: input.meetingWith.trim(),
    unit: input.unit.trim(),
    guestCount: input.guestCount,
    notes: input.notes.trim(),
    visitDate,
    visitMonth,
    visitYear,
    checkInTimeText,
    checkOutTimeText: null,
    checkInAt: serverTimestamp(),
    checkOutAt: null,
    durationMinutes: null,
    status: 'CHECK-IN',
    checkedOutBy: null,
    hasPhoto,
    hasSignature,
    updatedAt: serverTimestamp(),
  });

  if (hasPhoto || hasSignature) {
    const mediaRef = doc(db, MEDIA_COLLECTION, visitorId);
    batch.set(mediaRef, {
      regNumber,
      photoData: input.photoData || '',
      signatureData: input.signatureData || '',
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${VISITORS_COLLECTION}/${visitorId}`);
  }

  return {
    visitorId,
    regNumber,
    fullName: input.fullName.trim(),
    institution: input.institution.trim(),
    category: input.category.trim(),
    purpose: input.purpose.trim(),
    meetingWith: input.meetingWith.trim(),
    unit: input.unit.trim(),
    guestCount: input.guestCount,
    visitDateText: formatIndonesianDateLong(now),
    checkInTimeText,
    hasPhoto,
    hasSignature,
  };
}

export function subscribeVisitors(
  onData: (rows: VisitorRecord[]) => void,
  onError: (err: Error) => void,
  maxRows = 500,
): Unsubscribe {
  const q = query(
    collection(db, VISITORS_COLLECTION),
    where('status', 'in', ['CHECK-IN', 'CHECK-OUT']),
    limit(maxRows),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: VisitorRecord[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          regNumber: String(raw.regNumber || ''),
          fullName: String(raw.fullName || ''),
          phone: String(raw.phone || ''),
          institution: String(raw.institution || ''),
          address: String(raw.address || ''),
          gender: raw.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
          category: String(raw.category || ''),
          purpose: String(raw.purpose || ''),
          meetingWith: String(raw.meetingWith || ''),
          unit: String(raw.unit || ''),
          guestCount: typeof raw.guestCount === 'number' ? raw.guestCount : 1,
          notes: String(raw.notes || ''),
          visitDate: String(raw.visitDate || ''),
          visitMonth: String(raw.visitMonth || ''),
          visitYear: String(raw.visitYear || ''),
          checkInTimeText: String(raw.checkInTimeText || ''),
          checkOutTimeText: raw.checkOutTimeText ? String(raw.checkOutTimeText) : null,
          checkInAt: (raw.checkInAt as Timestamp) || null,
          checkOutAt: (raw.checkOutAt as Timestamp) || null,
          durationMinutes: typeof raw.durationMinutes === 'number' ? raw.durationMinutes : null,
          status: raw.status === 'CHECK-OUT' ? 'CHECK-OUT' : 'CHECK-IN',
          checkedOutBy: raw.checkedOutBy ? String(raw.checkedOutBy) : null,
          hasPhoto: Boolean(raw.hasPhoto),
          hasSignature: Boolean(raw.hasSignature),
          updatedAt: (raw.updatedAt as Timestamp) || null,
        };
      });
      items.sort((a, b) => {
        const ta = a.checkInAt?.toMillis ? a.checkInAt.toMillis() : 0;
        const tb = b.checkInAt?.toMillis ? b.checkInAt.toMillis() : 0;
        return tb - ta;
      });
      onData(items);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.LIST, VISITORS_COLLECTION);
    },
  );
}

export async function fetchVisitorMedia(visitorId: string): Promise<VisitorMediaRecord | null> {
  const path = `${MEDIA_COLLECTION}/${visitorId}`;
  try {
    const snap = await getDoc(doc(db, MEDIA_COLLECTION, visitorId));
    if (!snap.exists()) return null;
    const raw = snap.data();
    return {
      regNumber: String(raw.regNumber || ''),
      photoData: String(raw.photoData || ''),
      signatureData: String(raw.signatureData || ''),
      createdAt: (raw.createdAt as Timestamp) || null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkOutVisitor(visitor: VisitorRecord, actorLabel: string): Promise<void> {
  const path = `${VISITORS_COLLECTION}/${visitor.id}`;
  const now = new Date();
  const checkInDate = visitor.checkInAt?.toDate ? visitor.checkInAt.toDate() : now;
  const durationMinutes = Math.max(0, Math.min(525600, Math.round((now.getTime() - checkInDate.getTime()) / 60000)));
  const checkOutTimeText = formatLocalTimeHHMM(now);

  try {
    await updateDoc(doc(db, VISITORS_COLLECTION, visitor.id), {
      status: 'CHECK-OUT',
      checkOutAt: serverTimestamp(),
      checkOutTimeText,
      durationMinutes,
      checkedOutBy: actorLabel.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateVisitorByAdmin(
  visitorId: string,
  payload: {
    fullName: string;
    phone: string;
    institution: string;
    address: string;
    gender: 'Laki-laki' | 'Perempuan';
    category: string;
    purpose: string;
    meetingWith: string;
    unit: string;
    guestCount: number;
    notes: string;
    status: 'CHECK-IN' | 'CHECK-OUT';
  },
  existing: VisitorRecord,
): Promise<void> {
  const path = `${VISITORS_COLLECTION}/${visitorId}`;
  try {
    const updateBody: Record<string, unknown> = {
      fullName: payload.fullName.trim(),
      phone: payload.phone.trim(),
      institution: payload.institution.trim(),
      address: payload.address.trim(),
      gender: payload.gender,
      category: payload.category.trim(),
      purpose: payload.purpose.trim(),
      meetingWith: payload.meetingWith.trim(),
      unit: payload.unit.trim(),
      guestCount: Math.max(1, Math.min(500, Math.round(payload.guestCount))),
      notes: payload.notes.trim(),
      status: payload.status,
      updatedAt: serverTimestamp(),
    };

    if (payload.status === 'CHECK-OUT' && !existing.checkOutAt) {
      const now = new Date();
      const checkInDate = existing.checkInAt?.toDate ? existing.checkInAt.toDate() : now;
      updateBody.checkOutAt = serverTimestamp();
      updateBody.checkOutTimeText = formatLocalTimeHHMM(now);
      updateBody.durationMinutes = Math.max(
        0,
        Math.min(525600, Math.round((now.getTime() - checkInDate.getTime()) / 60000)),
      );
      updateBody.checkedOutBy = (auth.currentUser?.email || 'Admin').slice(0, 120);
    } else if (payload.status === 'CHECK-IN') {
      updateBody.checkOutAt = null;
      updateBody.checkOutTimeText = null;
      updateBody.durationMinutes = null;
      updateBody.checkedOutBy = null;
    }

    await updateDoc(doc(db, VISITORS_COLLECTION, visitorId), updateBody);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVisitorWithMedia(visitor: VisitorRecord): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, VISITORS_COLLECTION, visitor.id));
  if (visitor.hasPhoto || visitor.hasSignature) {
    batch.delete(doc(db, MEDIA_COLLECTION, visitor.id));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${VISITORS_COLLECTION}/${visitor.id}`);
  }
}

export async function resolveAuthenticatedStaff(): Promise<StaffMember | null> {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) {
    return null;
  }

  const emailLower = user.email.toLowerCase();
  const isBootstrap = emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
  const staffRef = doc(db, STAFF_COLLECTION, user.uid);

  try {
    const existingSnap = await getDoc(staffRef);
    if (existingSnap.exists()) {
      const raw = existingSnap.data();
      if (!raw.active && !isBootstrap) return null;
      return {
        uid: user.uid,
        email: String(raw.email || user.email),
        displayName: String(raw.displayName || user.displayName || user.email),
        role: isBootstrap ? 'admin' : raw.role === 'admin' ? 'admin' : 'petugas',
        active: isBootstrap ? true : Boolean(raw.active),
        createdAt: (raw.createdAt as Timestamp) || null,
        updatedAt: (raw.updatedAt as Timestamp) || null,
      };
    }

    if (isBootstrap) {
      const newProfile = {
        uid: user.uid,
        email: user.email,
        displayName: (user.displayName || 'Administrator LQBS').slice(0, 120),
        role: 'admin' as StaffRole,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(staffRef, newProfile);
      return {
        uid: user.uid,
        email: user.email,
        displayName: newProfile.displayName,
        role: 'admin',
        active: true,
        createdAt: null,
        updatedAt: null,
      };
    }

    const inviteKey = emailToInviteKey(emailLower);
    const inviteSnap = await getDoc(doc(db, INVITES_COLLECTION, inviteKey));
    if (!inviteSnap.exists()) {
      return null;
    }
    const invite = inviteSnap.data();
    if (!invite.active) {
      return null;
    }
    const role: StaffRole = invite.role === 'admin' ? 'admin' : 'petugas';
    const displayName = String(invite.displayName || user.displayName || user.email).slice(0, 120);
    await setDoc(staffRef, {
      uid: user.uid,
      email: user.email,
      displayName,
      role,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid: user.uid,
      email: user.email,
      displayName,
      role,
      active: true,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    console.error('Gagal memverifikasi akses petugas:', error);
    return null;
  }
}

export async function fetchAllStaff(): Promise<StaffMember[]> {
  try {
    const q = query(
      collection(db, STAFF_COLLECTION),
      where('role', 'in', ['admin', 'petugas']),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data();
      return {
        uid: d.id,
        email: String(raw.email || ''),
        displayName: String(raw.displayName || ''),
        role: raw.role === 'admin' ? 'admin' : 'petugas',
        active: Boolean(raw.active),
        createdAt: (raw.createdAt as Timestamp) || null,
        updatedAt: (raw.updatedAt as Timestamp) || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, STAFF_COLLECTION);
  }
}

export async function fetchAllStaffInvites(): Promise<StaffInvite[]> {
  try {
    const q = query(
      collection(db, INVITES_COLLECTION),
      where('role', 'in', ['admin', 'petugas']),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        email: String(raw.email || ''),
        displayName: String(raw.displayName || ''),
        role: raw.role === 'admin' ? 'admin' : 'petugas',
        active: Boolean(raw.active),
        createdBy: String(raw.createdBy || ''),
        createdAt: (raw.createdAt as Timestamp) || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, INVITES_COLLECTION);
  }
}

export async function createStaffInvite(
  email: string,
  displayName: string,
  role: StaffRole,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sesi admin tidak ditemukan.');
  const normalized = email.trim().toLowerCase();
  const key = emailToInviteKey(normalized);
  try {
    await setDoc(doc(db, INVITES_COLLECTION, key), {
      email: normalized,
      displayName: displayName.trim().slice(0, 120),
      role,
      active: true,
      createdBy: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${INVITES_COLLECTION}/${key}`);
  }
}

export async function updateStaffMemberRole(
  member: StaffMember,
  role: StaffRole,
  active: boolean,
): Promise<void> {
  try {
    await updateDoc(doc(db, STAFF_COLLECTION, member.uid), {
      role,
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STAFF_COLLECTION}/${member.uid}`);
  }
}

export async function deleteStaffInvite(inviteId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, INVITES_COLLECTION, inviteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${INVITES_COLLECTION}/${inviteId}`);
  }
}
