import {
  BrowserRouter as Router,
  Route,
  Routes
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Anasayfa from "./pages/Anasayfa";
import ProductDetail from "./pages/ProductDetail";
import AddProduct from "./pages/AddProduct";
import Checkout from "./pages/Checkout";
import UpdateProduct from "./pages/UpdateProduct";
import Orders from "./pages/Orders";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import AdminUsers from "./pages/AdminUsers";

// 6.GÜN - Kullanıcının favori ürünlerini gösteren sayfayı projeye ekler.
import Favorites from "./pages/Favorites";

import Cart from "./components/Cart";

import AdminRoute from "./routes/AdminRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* Giriş sayfası */}
        <Route
          path="/"
          element={<Login />}
        />

        {/* Kayıt sayfası */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* Kullanıcı ana sayfası */}
        <Route
          path="/anasayfa"
          element={<Anasayfa />}
        />

        {/* Ürün detay sayfası */}
        <Route
          path="/product/:id"
          element={<ProductDetail />}
        />

        {/* Sepet sayfası */}
        <Route
          path="/cart"
          element={<Cart />}
        />

        {/* Ödeme sayfası */}
        <Route
          path="/checkout"
          element={<Checkout />}
        />

        {/* Kullanıcının siparişleri */}
        <Route
          path="/orders"
          element={<Orders />}
        />

        {/* 6.GÜN - Kullanıcının favori ürünlerini görebilmesi için yeni sayfa adresi ekler. */}
        <Route
          path="/favorites"
          element={<Favorites />}
        />

        {/* 5.GÜN - Admin paneli yalnızca admin yetkisine sahip kullanıcılar için korumalı hâle getirildi. */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* 5.GÜN - Admin ürün yönetimi sayfası için yeni adres eklendi. */}
        <Route
          path="/admin/products"
          element={
            <AdminRoute>
              <AdminProducts />
            </AdminRoute>
          }
        />

        {/* 5.GÜN - Admin sipariş yönetimi sayfası için yeni adres eklendi. */}
        <Route
          path="/admin/orders"
          element={
            <AdminRoute>
              <AdminOrders />
            </AdminRoute>
          }
        />

        {/* 5.GÜN - Admin kullanıcı listesi sayfası için yeni adres eklendi. */}
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />

        {/* Ürün ekleme sayfası */}
        <Route
          path="/add-product"
          element={
            <AdminRoute>
              <AddProduct />
            </AdminRoute>
          }
        />

        {/* Ürün güncelleme sayfası */}
        <Route
          path="/update-product/:id"
          element={
            <AdminRoute>
              <UpdateProduct />
            </AdminRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;