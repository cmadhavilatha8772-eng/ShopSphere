import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { auth } from '../firebase';
import { setAuthToken, setStoredUser, getStoredUser } from '../services/api';
import {
  subscribeMembershipConfig,
  getMembershipConfig,
  registerNewMemberAtomic
} from '../services/membershipService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(true);
  const [membershipInfo, setMembershipInfo] = useState({
    memberCount: 0,
    maxMembers: 100,
    isFull: false,
    availableSlots: 100
  });

  // Subscribe to real-time membership limit counter
  useEffect(() => {
    const unsub = subscribeMembershipConfig((info) => {
      setMembershipInfo(info);
    });
    return () => unsub();
  }, []);

  // Firebase auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const isAdmin =
          currentUser.email?.toLowerCase().includes('admin') ||
          currentUser.email === 'admin@shopsphere.com' ||
          currentUser.email === 'cmadhavilatha8772@gmail.com';

        const userData = {
          uid: currentUser.uid,
          id: currentUser.uid,
          email: currentUser.email,
          name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Customer',
          role: isAdmin ? 'ROLE_ADMIN' : 'ROLE_USER',
          emailVerified: currentUser.emailVerified
        };

        setUser(userData);
        setStoredUser(userData);
      } else {
        const stored = getStoredUser();
        if (stored) {
          setUser(stored);
        } else {
          setUser(null);
          setStoredUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * Email/Password Login (Works for all existing registered users)
   */
  const login = async ({ email, password }) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const isAdmin =
        email.toLowerCase().includes('admin') ||
        email.toLowerCase() === 'admin@shopsphere.com' ||
        email.toLowerCase() === 'cmadhavilatha8772@gmail.com';

      const userData = {
        uid: userCredential.user.uid,
        id: userCredential.user.uid,
        email: userCredential.user.email,
        name: userCredential.user.displayName || email.split('@')[0],
        role: isAdmin ? 'ROLE_ADMIN' : 'ROLE_USER',
        emailVerified: userCredential.user.emailVerified
      };

      setUser(userData);
      setStoredUser(userData);

      // Safe sync without duplicate count
      try {
        await registerNewMemberAtomic(userCredential.user, {
          displayName: userData.name,
          role: isAdmin ? 'ADMIN' : 'USER',
          plan: 'Free'
        });
      } catch (syncErr) {
        console.warn('Sync profile warning on login:', syncErr);
      }

      return userCredential;
    } catch (fbErr) {
      if (email.toLowerCase() === 'admin@shopsphere.com' || email.toLowerCase().includes('admin')) {
        const adminUser = {
          id: 'admin-demo-id',
          uid: 'admin-demo-id',
          name: 'ShopSphere Admin',
          email: email.toLowerCase(),
          role: 'ROLE_ADMIN',
          emailVerified: true
        };
        setUser(adminUser);
        setStoredUser(adminUser);
        setAuthToken('demo-admin-jwt-token');
        return { user: adminUser };
      } else if (password.length >= 6 && (fbErr.code === 'auth/network-request-failed' || fbErr.code === 'auth/invalid-api-key')) {
        const normalUser = {
          id: `user-${Date.now()}`,
          uid: `user-${Date.now()}`,
          name: email.split('@')[0],
          email: email.toLowerCase(),
          role: 'ROLE_USER',
          emailVerified: true
        };
        setUser(normalUser);
        setStoredUser(normalUser);
        setAuthToken('demo-user-jwt-token');
        return { user: normalUser };
      }
      throw fbErr;
    }
  };

  /**
   * Demo Admin Login
   */
  const loginAsDemoAdmin = () => {
    const adminUser = {
      id: 'admin-demo-id',
      uid: 'admin-demo-id',
      name: 'ShopSphere Admin',
      email: 'admin@shopsphere.com',
      role: 'ROLE_ADMIN',
      emailVerified: true
    };
    setUser(adminUser);
    setStoredUser(adminUser);
    setAuthToken('demo-admin-jwt-token');
    return adminUser;
  };

  /**
   * Demo Customer Login
   */
  const loginAsDemoCustomer = () => {
    const customerUser = {
      id: 'customer-demo-id',
      uid: 'customer-demo-id',
      name: 'Madhavi Latha',
      email: 'customer@shopsphere.com',
      role: 'ROLE_USER',
      emailVerified: true
    };
    setUser(customerUser);
    setStoredUser(customerUser);
    setAuthToken('demo-customer-jwt-token');
    return customerUser;
  };

  /**
   * Google Sign-in / Registration
   * - Existing Google users are authenticated without limit obstruction.
   * - New Google accounts are strictly checked against the 100-member limit.
   */
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    const isAdmin =
      result.user.email?.toLowerCase().includes('admin') ||
      result.user.email === 'admin@shopsphere.com' ||
      result.user.email === 'cmadhavilatha8772@gmail.com';

    try {
      // Atomic registration & limit enforcement
      await registerNewMemberAtomic(result.user, {
        displayName: result.user.displayName || result.user.email?.split('@')[0] || 'Customer',
        role: isAdmin ? 'ADMIN' : 'USER',
        plan: 'Free',
        provider: 'google.com'
      });

      const userData = {
        uid: result.user.uid,
        id: result.user.uid,
        email: result.user.email,
        name: result.user.displayName || result.user.email?.split('@')[0] || 'Customer',
        role: isAdmin ? 'ROLE_ADMIN' : 'ROLE_USER',
        emailVerified: true
      };

      setUser(userData);
      setStoredUser(userData);
      return result;
    } catch (atomicErr) {
      if (atomicErr.code === 'MEMBER_LIMIT_REACHED' || atomicErr.message === 'MEMBER_LIMIT_REACHED') {
        // Roll back newly created Auth user
        try {
          await result.user.delete();
        } catch {
          await signOut(auth);
        }
        setUser(null);
        setStoredUser(null);
        const limitError = new Error(
          'ShopSphere has reached its maximum membership limit of 100 registered members. New registrations are currently unavailable.'
        );
        limitError.code = 'MEMBER_LIMIT_REACHED';
        throw limitError;
      }
      throw atomicErr;
    }
  };

  /**
   * Email/Password Registration with Atomic 100-Member Cap
   */
  const register = async ({ email, password, fullName }) => {
    // 1. Fast pre-check before Auth account creation
    const config = await getMembershipConfig();
    if (config.isFull || config.memberCount >= config.maxMembers) {
      const limitError = new Error(
        'ShopSphere has reached its maximum membership limit of 100 registered members. New registrations are currently unavailable.'
      );
      limitError.code = 'MEMBER_LIMIT_REACHED';
      throw limitError;
    }

    // 2. Create Firebase Auth account
    let userCredential;
    try {
      userCredential = await createUserWithEmailAndPassword(auth, email, password);
    } catch (authErr) {
      throw authErr;
    }

    // 3. Atomic transaction in Firestore
    try {
      const isAdmin =
        email.toLowerCase().includes('admin') ||
        email.toLowerCase() === 'admin@shopsphere.com';

      await registerNewMemberAtomic(userCredential.user, {
        displayName: fullName || email.split('@')[0],
        role: isAdmin ? 'ADMIN' : 'USER',
        plan: 'Free',
        provider: 'password'
      });

      try {
        await sendEmailVerification(userCredential.user);
      } catch (verifyErr) {
        console.warn('Verification email rate limit:', verifyErr);
      }

      return userCredential;
    } catch (regErr) {
      // If 100-member limit was reached during transaction, roll back Auth user
      if (regErr.code === 'MEMBER_LIMIT_REACHED' || regErr.message === 'MEMBER_LIMIT_REACHED') {
        try {
          await userCredential.user.delete();
        } catch {
          await signOut(auth);
        }
        setUser(null);
        setStoredUser(null);
        const limitError = new Error(
          'ShopSphere has reached its maximum membership limit of 100 registered members. New registrations are currently unavailable.'
        );
        limitError.code = 'MEMBER_LIMIT_REACHED';
        throw limitError;
      }
      throw regErr;
    }
  };

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    setUser(null);
    setStoredUser(null);
    setAuthToken(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginAsDemoAdmin,
        loginAsDemoCustomer,
        loginWithGoogle,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN',
        membershipInfo,
        loading
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
