import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Clients from './pages/Clients.jsx';
import NewClient from './pages/NewClient.jsx';
import Credits from './pages/Credits.jsx';
import NewCredit from './pages/NewCredit.jsx';
import CreditDetail from './pages/CreditDetail.jsx';
import NewPayment from './pages/NewPayment.jsx';
import Reports from './pages/Reports.jsx';
import NewAgent from './pages/NewAgent.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Shell({ children }) {
    return (
        <div className="app-shell">
            <Navbar />
            <main>{children}</main>
        </div>
    );
}

export default function App() {
    const { user } = useAuth();

    return (
        <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />

            <Route path="/" element={
                <ProtectedRoute><Shell><Home /></Shell></ProtectedRoute>
            } />
            <Route path="/clientes" element={
                <ProtectedRoute><Shell><Clients /></Shell></ProtectedRoute>
            } />
            <Route path="/clientes/nuevo" element={
                <ProtectedRoute><Shell><NewClient /></Shell></ProtectedRoute>
            } />
            <Route path="/creditos" element={
                <ProtectedRoute><Shell><Credits /></Shell></ProtectedRoute>
            } />
            <Route path="/creditos/nuevo" element={
                <ProtectedRoute><Shell><NewCredit /></Shell></ProtectedRoute>
            } />
            <Route path="/creditos/:id" element={
                <ProtectedRoute><Shell><CreditDetail /></Shell></ProtectedRoute>
            } />
            <Route path="/pagos/nuevo" element={
                <ProtectedRoute><Shell><NewPayment /></Shell></ProtectedRoute>
            } />
            <Route path="/informes" element={
                <ProtectedRoute role="prestamista"><Shell><Reports /></Shell></ProtectedRoute>
            } />
            <Route path="/agentes" element={
                <ProtectedRoute role="prestamista"><Shell><NewAgent /></Shell></ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
