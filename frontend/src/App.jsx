import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';

const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

function LoadingPanel() {
  return <main className="page-shell"><div className="state-card"><span className="spinner" />Loading agent tools…</div></main>;
}

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route element={<ProtectedRoute roles={['customer', 'agent']} />}>
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['agent']} />}>
          <Route path="/agent" element={<Suspense fallback={<LoadingPanel />}><AgentPanel /></Suspense>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer"><span>SwiftParcel</span><span>Every delivery, on its way.</span></footer>
    </>
  );
}
