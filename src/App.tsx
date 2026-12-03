import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartModal } from './components/Cart/CartModal';

// Páginas
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { About } from './pages/About';
import { Blog } from './pages/Blog';
import { Contact } from './pages/Contact';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Admin } from './pages/Admin';
import { ProductManagement } from './pages/ProductManagement';
import { OrderManagement } from './pages/OrderManagement';
import { UserManagement } from './pages/UserManagement';

// Componente para volver arriba al cambiar de ruta
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// 🔒 Componente de Ruta Protegida (Rúbrica DuocUC IE3.3.3)
interface RutaProtegidaProps {
  children: React.ReactElement;
  rolRequerido?: 'ADMIN' | 'CLIENTE';
}

const RutaProtegida: React.FC<RutaProtegidaProps> = ({ children, rolRequerido }) => {
  const { currentUser } = useApp();

  // 1. Si el usuario no ha iniciado sesión, redirigir a /login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si la ruta exige rol ADMIN, verificar si tiene ROLE_ADMIN o Administrador
  if (rolRequerido === 'ADMIN') {
    const esAdmin = currentUser.role === 'Administrador' || currentUser.roles?.includes('ROLE_ADMIN');
    if (!esAdmin) {
      // Un cliente común intentando entrar al panel admin es devuelto a la portada
      return <Navigate to="/" replace />;
    }
  }

  // 3. Usuario autenticado y con permisos válidos
  return children;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="d-flex flex-column min-vh-100">
          {/* Navbar persistente y reactivo */}
          <Navbar />

          {/* Modal reactivo del Carrito */}
          <CartModal />

          {/* Contenido principal dinámico según la ruta */}
          <main className="flex-grow-1">
            <Routes>
              {/* Rutas Públicas */}
              <Route path="/" element={<Home />} />
              <Route path="/productos" element={<Products />} />
              <Route path="/producto/:id" element={<ProductDetail />} />
              <Route path="/nosotros" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/contactos" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Register />} />

              {/* Rutas Protegidas de Administración (Exigen rol ADMIN) */}
              <Route
                path="/admin"
                element={
                  <RutaProtegida rolRequerido="ADMIN">
                    <Admin />
                  </RutaProtegida>
                }
              />
              <Route
                path="/gestion-productos"
                element={
                  <RutaProtegida rolRequerido="ADMIN">
                    <ProductManagement />
                  </RutaProtegida>
                }
              />
              <Route
                path="/gestion-ordenes"
                element={
                  <RutaProtegida rolRequerido="ADMIN">
                    <OrderManagement />
                  </RutaProtegida>
                }
              />
              <Route
                path="/gestion-usuarios"
                element={
                  <RutaProtegida rolRequerido="ADMIN">
                    <UserManagement />
                  </RutaProtegida>
                }
              />

              {/* Ruta por defecto */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>

          {/* Footer persistente */}
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;