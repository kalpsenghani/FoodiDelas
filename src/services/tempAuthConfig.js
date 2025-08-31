// Temporary authentication configuration for testing
// This simulates Firebase auth without requiring real Firebase setup

class TempAuth {
  constructor() {
    this.currentUser = null;
    this.listeners = [];
  }

  // Simulate sign in
  async signInWithEmailAndPassword(email, password) {
    // Basic validation
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    if (password.length < 6) {
      throw new Error('Password should be at least 6 characters');
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Create mock user
    this.currentUser = {
      uid: `temp_${Date.now()}`,
      email: email,
      displayName: email.split('@')[0],
      emailVerified: true
    };

    // Notify listeners
    this.listeners.forEach(callback => callback(this.currentUser));

    return { user: this.currentUser };
  }

  // Simulate registration
  async createUserWithEmailAndPassword(email, password) {
    // Basic validation
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    if (password.length < 6) {
      throw new Error('Password should be at least 6 characters');
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Create mock user
    this.currentUser = {
      uid: `temp_${Date.now()}`,
      email: email,
      displayName: email.split('@')[0],
      emailVerified: false
    };

    return { user: this.currentUser };
  }

  // Simulate password reset
  async sendPasswordResetEmail(email) {
    if (!email) {
      throw new Error('Email is required');
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log(`Password reset email sent to ${email} (simulated)`);
  }

  // Simulate sign out
  async signOut() {
    this.currentUser = null;
    this.listeners.forEach(callback => callback(null));
  }

  // Simulate auth state listener
  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    
    // Call immediately with current state
    callback(this.currentUser);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  // Simulate update profile
  async updateProfile(user, profile) {
    if (this.currentUser) {
      this.currentUser = { ...this.currentUser, ...profile };
    }
  }
}

export const tempAuth = new TempAuth();

// Export the same interface as Firebase
export const signInWithEmailAndPassword = (auth, email, password) => 
  tempAuth.signInWithEmailAndPassword(email, password);

export const createUserWithEmailAndPassword = (auth, email, password) => 
  tempAuth.createUserWithEmailAndPassword(email, password);

export const sendPasswordResetEmail = (auth, email) => 
  tempAuth.sendPasswordResetEmail(email);

export const signOut = (auth) => 
  tempAuth.signOut();

export const onAuthStateChanged = (auth, callback) => 
  tempAuth.onAuthStateChanged(callback);

export const updateProfile = (user, profile) => 
  tempAuth.updateProfile(user, profile);

