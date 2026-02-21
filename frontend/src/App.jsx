import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Dashboard from '@/pages/Dashboard';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Events from '@/pages/Events';
import CreateEvent from '@/pages/CreateEvent';
import EditEvent from '@/pages/EditEvent';
import Registrations from '@/pages/Registrations';
import Attendees from '@/pages/Attendees';
import Menus from '@/pages/Menus';
import CreateMenu from '@/pages/CreateMenu';
import EditMenu from '@/pages/EditMenu';
import Payment from '@/pages/Payment';
import Settings from '@/pages/Settings';
import Categories from '@/pages/Categories';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const userInfoStr = localStorage.getItem('userInfo');
  try {
    const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
    return userInfo && userInfo.token ? children : <Navigate to="/login" />;
  } catch (e) {
    localStorage.removeItem('userInfo');
    return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout>
            <Dashboard />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/events" element={
        <ProtectedRoute>
          <Layout>
            <Events />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/events/create" element={
        <ProtectedRoute>
          <Layout>
            <CreateEvent />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/events/edit/:id" element={
        <ProtectedRoute>
          <Layout>
            <EditEvent />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/attendees" element={
        <ProtectedRoute>
          <Layout>
            <Attendees />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/registrations" element={
        <ProtectedRoute>
          <Layout>
            <Registrations />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/menus" element={
        <ProtectedRoute>
          <Layout>
            <Menus />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/menus/create" element={
        <ProtectedRoute>
          <Layout>
            <CreateMenu />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/menus/edit/:id" element={
        <ProtectedRoute>
          <Layout>
            <EditMenu />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/payment" element={
        <ProtectedRoute>
          <Layout>
            <Payment />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <Layout>
            <Settings />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/categories" element={
        <ProtectedRoute>
          <Layout>
            <Categories />
          </Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default App;
