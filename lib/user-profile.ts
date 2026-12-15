import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from './firebase'

/**
 * LocalePak-style users collection.
 *
 * Every account gets a users/{uid} profile doc with role 'member' at
 * signup. Admin is granted by setting role to 'admin' on that doc
 * (Firebase Console, or by an existing admin) — firestore.rules
 * isAdmin() checks the role, plus the hardcoded owner UID as a
 * recovery path. A user can never set their own role to 'admin':
 * rules force role == 'member' on create and block role changes by
 * the owner on update.
 */
export const ADMIN_UID = '0LM7RVOwGIMVK4rwVD6muuzPYij1'

/** Create the users/{uid} profile (role 'member') if it does not exist. */
export async function ensureUserProfile(
  user: User,
  extra: { name?: string; phone?: string } = {}
): Promise<void> {
  try {
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (snap.exists()) return
    await setDoc(ref, {
      email: (user.email || '').toLowerCase(),
      name: extra.name || user.displayName || '',
      ...(extra.phone ? { phone: extra.phone } : {}),
      role: 'member',
      createdAt: serverTimestamp(),
    })
  } catch (err) {
    // Profile creation must never block signup/login; the doc can be
    // created on a later sign-in. Rules still protect the collection.
    console.warn('ensureUserProfile failed:', (err as any)?.message)
  }
}

/**
 * Admin check mirroring firestore.rules isAdmin():
 * hardcoded owner UID OR users/{uid} role == 'admin'.
 */
export async function isAdminUser(user: User | null | undefined): Promise<boolean> {
  if (!user) return false
  if (user.uid === ADMIN_UID) return true
  try {
    const snap = await getDoc(doc(db, 'users', user.uid))
    return snap.exists() && snap.data()?.role === 'admin'
  } catch {
    return false
  }
}
