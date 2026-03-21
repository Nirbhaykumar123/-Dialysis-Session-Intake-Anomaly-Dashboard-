import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardHome } from './components/DashboardHome';
import { PatientList } from './components/PatientList';
import { SessionForm } from './components/SessionForm';
import { PatientForm } from './components/PatientForm';
import { HistoryView } from './components/HistoryView';
import { Toaster } from 'react-hot-toast';

function App() {
    const [activeView, setActiveView] = useState('dashboard');
    const [refreshKey, setRefreshKey] = useState(0);

    const handleSuccess = () => {
        setRefreshKey((prev: number) => prev + 1);
        setActiveView('dashboard');
    };

    const renderView = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardHome key={refreshKey} onViewChange={setActiveView} />;
            case 'patients':
                return (
                    <div className="ml-24 p-8 min-h-screen">
                        <div className="glass-card p-10 min-h-[calc(100vh-4rem)]">
                            <h2 className="text-4xl font-black text-gray-900 mb-8 tracking-tight">Patient Management</h2>
                            <PatientList key={refreshKey} />
                        </div>
                    </div>
                );
            case 'history':
                return <HistoryView />;
            case 'new-session':
                return (
                    <div className="ml-24 p-8 min-h-screen">
                        <div className="glass-card p-10 min-h-[calc(100vh-4rem)] relative">
                             <SessionForm
                                inline={true}
                                onClose={() => setActiveView('dashboard')}
                                onSuccess={handleSuccess}
                            />
                        </div>
                    </div>
                );
            case 'new-patient':
                return (
                    <div className="ml-24 p-8 min-h-screen">
                        <div className="glass-card p-10 min-h-[calc(100vh-4rem)] relative">
                            <PatientForm
                                inline={true}
                                onClose={() => setActiveView('dashboard')}
                                onSuccess={handleSuccess}
                            />
                        </div>
                    </div>
                );
            case 'settings':
                return (
                    <div className="ml-24 p-24 text-center">
                        <h2 className="text-4xl font-black text-gray-900 mb-4">Settings</h2>
                        <p className="text-gray-500 text-lg">Configuration options coming soon...</p>
                    </div>
                );
            default:
                return (
                    <div className="ml-24 p-24 text-center">
                        <h2 className="text-2xl font-bold text-gray-400">View coming soon...</h2>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen">
            <Toaster 
                position="top-right" 
                toastOptions={{
                    className: 'glass-card !rounded-2xl !bg-white/80 !backdrop-blur-xl border border-white/50 shadow-2xl font-bold',
                }}
            />

            <Sidebar 
                activeView={activeView}
                onViewChange={setActiveView}
            />

            <main className="transition-all duration-300">
                {renderView()}
            </main>
        </div>
    );
}

export default App;