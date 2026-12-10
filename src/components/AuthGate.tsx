import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { watchUser } from '../auth';
import StatusScreen from './StatusScreen';
import FirebaseLogin from './FirebaseLogin';

/** Shows the login screen until an admin is signed in, then renders the app for that user. */
export const AuthGate: React.FC<{ children: (user: User) => React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => watchUser(setUser), []);

  if (user === undefined) return <StatusScreen message="Memeriksa login..." />;
  if (!user) return <FirebaseLogin />;
  return <>{children(user)}</>;
};

export default AuthGate;
