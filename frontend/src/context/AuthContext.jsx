import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const t = localStorage.getItem('swiftparcel_token');
    const c = localStorage.getItem('swiftparcel_customer');
    return t && c ? t : null;
  });

  const [customer, setCustomer] = useState(() => {
    const t = localStorage.getItem('swiftparcel_token');
    const c = localStorage.getItem('swiftparcel_customer');
    return t && c ? JSON.parse(c) : null;
  });

  const role = customer ? customer.role : null;

  const login = (customerData, authToken) => {
    setCustomer(customerData);
    setToken(authToken);
    localStorage.setItem('swiftparcel_token', authToken);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(customerData));
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_customer');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
