import { Bell, Search, Sun, Moon, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/context/ThemeContext';

export function Header({ onMenuToggle }) {
    const { theme, setTheme } = useTheme();
    let userInfo = {};
    try {
        userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    } catch (e) {
        userInfo = {};
    }

    // Get initials from name
    const getInitials = (name) => {
        if (!name) return '??';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    const roleColors = {
        admin: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
        organizer: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        user: 'bg-gray-500/10 text-gray-500 border-gray-500/20'
    };

    return (
        <header className="fixed top-0 right-0 left-0 md:left-64 h-16 bg-background/50 backdrop-blur-md border-b border-white/5 z-10 px-4 md:px-8 flex items-center justify-between">
            <div className="flex items-center gap-4 w-1/3">
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={onMenuToggle}
                >
                    <Menu className="w-6 h-6" />
                </Button>
                <div className="relative w-full max-w-md hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search events, attendees..."
                        className="pl-10 bg-secondary/50 border-transparent focus:bg-background transition-all rounded-full"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end mr-2">
                    <span className="text-sm font-semibold">{userInfo.name}</span>
                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${roleColors[userInfo.role] || roleColors.user}`}>
                        {userInfo.role}
                    </span>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                    {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>

                <Button variant="ghost" size="icon" className="rounded-full relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                </Button>

                <Link to="/settings" className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 p-[2px] cursor-pointer hover:scale-105 transition-transform">
                    <div className="w-full h-full rounded-full bg-card flex items-center justify-center font-bold text-sm">
                        {getInitials(userInfo.name)}
                    </div>
                </Link>
            </div>
        </header>
    );
}
