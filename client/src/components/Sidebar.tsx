import React from 'react';
import {
    LayoutGrid,
    Users,
    Settings,
    LogOut,
    Plus,
    UserPlus,
    Clock
} from 'lucide-react';

interface SidebarProps {
    activeView: string;
    onViewChange: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
    activeView, 
    onViewChange 
}) => {
    const navItems = [
        { id: 'dashboard', icon: LayoutGrid, label: 'Dashboard' },
        { id: 'patients', icon: Users, label: 'Patients' },
        { id: 'history', icon: Clock, label: 'History' },
        { id: 'new-session', icon: Plus, label: 'New Session' },
        { id: 'new-patient', icon: UserPlus, label: 'New Patient' },
    ];

    return (
        <aside className="w-24 h-screen fixed left-0 top-0 flex flex-col items-center py-8 bg-white/20 backdrop-blur-lg border-r border-white/40 z-50">
            {/* Logo */}
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-green-100 mb-12">
                <div className="w-6 h-6 border-2 border-emerald-400 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                </div>
            </div>

            {/* Main Nav */}
            <div className="flex-1 flex flex-col gap-4">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onViewChange(item.id)}
                        className={`nav-item flex flex-col items-center gap-1 ${activeView === item.id ? 'nav-item-active' : ''}`}
                        title={item.label}
                    >
                        <item.icon className="w-6 h-6" />
                        <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label.split(' ')[1] || item.label}</span>
                    </button>
                ))}
            </div>

            {/* Bottom Nav */}
            <div className="flex flex-col gap-4 pt-12">
                <button 
                    onClick={() => onViewChange('settings')}
                    className={`nav-item ${activeView === 'settings' ? 'nav-item-active' : ''}`}
                >
                    <Settings className="w-6 h-6" />
                </button>
                <button className="nav-item text-red-400 hover:text-red-600 hover:bg-red-50">
                    <LogOut className="w-6 h-6" />
                </button>
            </div>
        </aside>
    );
};
