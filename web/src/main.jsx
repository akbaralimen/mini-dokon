import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/golos-text';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './index.css';
import { AuthProvider } from './AuthContext';
import { CartProvider } from './CartContext';
import RequireAuth from './components/RequireAuth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import ProductForm from './pages/ProductForm';
import Cart from './pages/Cart';
import Stats from './pages/Stats';
import NotFound from './pages/NotFound';

// Ilovaning kirish nuqtasi: hamma sahifalar va ularning manzillari (marshrutlari) shu yerda.
// Tuzilishi (ichma-ich): Router → AuthProvider (kim kirgan) → CartProvider (savat) → sahifalar.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* /login — hamma uchun ochiq */}
            <Route path="login" element={<Login />} />
            {/* Quyidagi hamma sahifalar faqat kirgan foydalanuvchi uchun (kirmagan bo‘lsa /login ga yuboriladi) */}
            <Route element={<RequireAuth />}>
              <Route element={<Layout />}>
                <Route index element={<Catalog />} />
                {/* Mahsulot qo‘shish va tahrirlash — faqat admin uchun */}
                <Route element={<RequireAuth role="admin" />}>
                  <Route path="products/new" element={<ProductForm />} />
                  <Route path="products/:id/edit" element={<ProductForm />} />
                </Route>
                <Route path="products/:id" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="stats" element={<Stats />} />
                {/* Boshqa hamma manzillar — «Sahifa topilmadi» */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
