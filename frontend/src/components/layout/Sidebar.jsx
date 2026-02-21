import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, Settings, LogOut, Ticket, Menu, X, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/', roles: ['admin', 'organizer', 'user'] },
    { icon: Calendar, label: 'Events', path: '/events', roles: ['admin', 'organizer', 'user'] },
    { icon: Users, label: 'Attendees', path: '/attendees', roles: ['admin', 'organizer'] },
    { icon: Ticket, label: 'Registrations', path: '/registrations', roles: ['admin', 'organizer', 'user'] },
    { icon: LayoutGrid, label: 'Categories', path: '/categories', roles: ['admin'] },
    { icon: Menu, label: 'Menus', path: '/menus', roles: ['admin'] },
    { icon: Settings, label: 'Settings', path: '/settings', roles: ['admin', 'organizer', 'user'] },
];

export function Sidebar({ isOpen, setIsOpen }) {
    const location = useLocation();
    let userInfo = {};
    try {
        userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    } catch (e) {
        userInfo = {};
    }
    const userRole = userInfo.role || 'user';

    const filteredItems = sidebarItems.filter(item => item.roles.includes(userRole));

    return (
        <aside className={cn(
            "fixed left-0 top-0 h-full w-64 bg-card/50 backdrop-blur-xl border-r border-white/10 flex flex-col z-[20] transition-all duration-300",
            isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}>
            <div className="p-8 flex items-center justify-between">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                    EventFlow
                </h1>
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setIsOpen(false)}
                >
                    <X className="w-5 h-5 text-muted-foreground" />
                </Button>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {filteredItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "bg-primary/10 text-primary shadow-sm"
                                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive && "text-primary")} />
                            <span className="font-medium">{item.label}</span>
                            {isActive && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(124,58,237,0.5)]" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-white/5">
                <button
                    onClick={() => {
                        localStorage.removeItem('userInfo');
                        window.location.href = '/login';
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-xl transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
}
