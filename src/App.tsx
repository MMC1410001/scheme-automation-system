import { useState } from 'react';
import { CheckCircle, Info, XCircle } from 'lucide-react';
import { SchemeProvider, useScheme } from './context/SchemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/layout/Header';
import LeftSidebar from './components/layout/LeftSidebar';
import RightSidebar from './components/layout/RightSidebar';
import DashboardView from './components/views/DashboardView';
import SchemeEditorView from './components/views/SchemeEditorView';
import ApprovalView from './components/views/ApprovalView';
import FinalizationView from './components/views/FinalizationView';
import MDView from './components/views/MDView';
import LoginPage from './components/auth/LoginPage';
import SplashScreen from './components/SplashScreen';
import { Toast } from './types';

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const icons = {
    success: <CheckCircle size={14} className="text-brand-green flex-shrink-0" />,
    error: <XCircle size={14} className="text-red-500 flex-shrink-0" />,
    info: <Info size={14} className="text-blue-500 flex-shrink-0" />,
  };
  const borders = {
    success: 'border-brand-green/20',
    error: 'border-red-200',
    info: 'border-blue-200',
  };

  return (
    <div className={`flex items-center gap-3 bg-white border ${borders[toast.type]} rounded-xl px-4 py-3 shadow-lg text-sm text-brand-black min-w-[260px] max-w-[380px] animate-slide-up`}>
      {icons[toast.type]}
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} className="text-brand-gray-4 hover:text-brand-black transition-colors ml-1 text-xs font-medium">
        ✕
      </button>
    </div>
  );
}

function ToastContainer() {
  const { toasts, removeToast } = useScheme();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end">
      {toasts.map(toast => <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />)}
    </div>
  );
}

function AppInner() {
  const { activeView } = useScheme();
  const { currentUser } = useAuth();

  if (currentUser?.role === 'md') {
    return (
      <div className="h-screen flex flex-col bg-white overflow-hidden font-sans">
        <Header />
        <MDView />
        <ToastContainer />
      </div>
    );
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView />;
      case 'editor': return <SchemeEditorView />;
      case 'approval': return <ApprovalView />;
      case 'finalization': return <FinalizationView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        {renderView()}
        {activeView === 'editor' && <RightSidebar />}
      </div>
      <ToastContainer />
    </div>
  );
}

function AuthGate() {
  const { session, loading } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  if (!splashDone) {
    return <SplashScreen onComplete={() => setSplashDone(true)} authReady={!loading} />;
  }

  if (!session) {
    return <LoginPage />;
  }

  return <AppInner />;
}

export default function App() {
  return (
    <AuthProvider>
      <SchemeProvider>
        <AuthGate />
      </SchemeProvider>
    </AuthProvider>
  );
}
