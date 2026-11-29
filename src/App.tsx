import { BrowserRouter } from 'react-router';
import { RoleProvider } from '@/auth/RoleContext';
import { AppRoutes } from '@/routes';

export default function App() {
  return (
    <RoleProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </RoleProvider>
  );
}
