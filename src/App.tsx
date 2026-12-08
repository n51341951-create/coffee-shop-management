import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { InventoryPage } from './pages/InventoryPage';
import { MenuOrderingPage } from './pages/MenuOrderingPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReviewsPage } from './pages/ReviewsPage';
import { StaffOrdersPage } from './pages/StaffOrdersPage';

function ScreenRouter() {
  const { screen } = useStore();

  switch (screen) {
    case 'home':
      return <HomePage />;
    case 'menu':
      return <MenuOrderingPage />;
    case 'checkout':
      return <CheckoutPage />;
    case 'reviews':
      return <ReviewsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'staff':
      return <StaffOrdersPage />;
    case 'inventory':
      return <InventoryPage />;
    case 'owner':
      return <OwnerDashboardPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <ScreenRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
