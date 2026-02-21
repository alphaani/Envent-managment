import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export default function Layout({ children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background text-foreground flex transition-colors duration-300 overflow-hidden">
            {/* Sidebar with mobile state */}
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <div className="flex-1 flex flex-col md:ml-64 relative">
                {/* Header with toggle */}
                <Header onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} />

                <main className="flex-1 overflow-y-auto p-8 pt-24 space-y-8 scroll-smooth">
                    {children}
                </main>

                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[15] md:hidden transition-all duration-300"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}
            </div>
        </div>
    );
}
