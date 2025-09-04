import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        // Mock admin user for development if no user is stored
        const mockAdmin = {
            nickname: 'AdminGod',
            email: 'admin@arenaeternal.com',
            avatarUrl: null,
            role: 'admin',
            team: null,
        };
        // Comment out the next two lines to not default to admin
        // localStorage.setItem('user', JSON.stringify(mockAdmin));
        // setUser(mockAdmin);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (userData) => {
    const defaultUser = {
      role: 'user', // Default role
      team: null,   // Default no team
    }
    const fullUserData = { ...defaultUser, ...userData };
    
    // Quick check for admin keyword for dev purposes
    if(userData.nickname.toLowerCase().includes('admin')){
        fullUserData.role = 'admin';
    }

    localStorage.setItem('user', JSON.stringify(fullUserData));
    setUser(fullUserData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const register = (userData) => {
    console.log("Registering user:", userData);
    login(userData);
  }

  const updateUser = (updatedData) => {
    setUser(prevUser => {
      const newUser = { ...prevUser, ...updatedData };
      localStorage.setItem('user', JSON.stringify(newUser));
      return newUser;
    });
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};