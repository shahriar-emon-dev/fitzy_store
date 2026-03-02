import { StoreHeader } from '@/components/layout/StoreHeader';
import { Footer } from '@/components/layout/Footer';
import { StoreProvider } from '@/hooks/useStore';
import { AuthProvider } from '@/hooks/useAuth';
import { ToastContainer } from '@/components/ui/Toast';
import { CartDrawer } from '@/components/ui/CartDrawer';
import { MobileMenu } from '@/components/ui/MobileMenu';
import { SearchOverlay } from '@/components/ui/SearchOverlay';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <StoreHeader />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawer />
          <MobileMenu />
          <SearchOverlay />
          <ToastContainer />
        </div>
      </AuthProvider>
    </StoreProvider>
  );
}
