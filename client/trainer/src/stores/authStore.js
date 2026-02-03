import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authService } from '@commonClient/api/authApi';

const useAuthStore = create(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      isInitialized: false, // Whether authentication was checked on first load

      login: (userData) => {
        set({
          isAuthenticated: true,
          user: userData,
          isInitialized: true,
        });
        console.log('[AuthStore] User logged in', userData);
      },

      logout: async () => {
        try {
          // Call server to clear cookie
          await authService.logout();
        } catch (error) {
          console.error('[AuthStore] Logout error:', error);
        } finally {
          // Clear local state
          set({
            isAuthenticated: false,
            user: null,
            isInitialized: true,
          });

           // Clear persisted data as well
           localStorage.removeItem('auth-storage');
          console.log('[AuthStore] User logged out');
        }
      },

      // Check authentication on app load
      checkAuth: async () => {
        try {
          const response = await authService.checkAuth();
          if (response.success && response.user) {
            set({
              isAuthenticated: true,
              user: response.user,
              isInitialized: true,
            });
            return true;
          } else {
            set({
              isAuthenticated: false,
              user: null,
              isInitialized: true,
            });
            return false;
          }
        } catch (error) {
          set({
            isAuthenticated: false,
            user: null,
            isInitialized: true,
          });
          return false;
        }
      },

      // Update user profile
      updateProfile: async (profileData) => {
        try {
          const response = await authService.updateProfile(profileData);
          if (response.success && response.user) {
            set((state) => ({
              user: state.user ? { ...state.user, ...response.user } : response.user,
            }));
            return true;
          }
          return false;
        } catch (error) {
          console.error('[AuthStore] Update profile error:', error);
          throw error;
        }
      },

      // Update local user data (without API call)
      updateUser: (newUserData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...newUserData } : newUserData,
        }));
      },
    }),
    {
      name: 'auth-storage', // Store user data (no token)
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        user: state.user,
        // Do not store isAuthenticated or isInitialized - always check with server
      }),
    }
  )
);

export default useAuthStore; 