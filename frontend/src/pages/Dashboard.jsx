import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Users, Calendar, DollarSign, TrendingUp, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

const COLORS = ['#8b5cf6', '#d946ef', '#06b6d4', '#10b981'];

const StatCard = ({ icon: Icon, label, value, trend, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: delay * 0.1 }}
    >
        <Card className="glass-card border-none bg-card/40 hover:bg-card/60 transition-colors">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
                        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
                    </div>
                </div>
                <div className="mt-4">
                    <p className="text-sm text-muted-foreground font-medium">{label}</p>
                    <h3 className="text-3xl font-bold mt-1 tracking-tight">{value}</h3>
                </div>
            </CardContent>
        </Card>
    </motion.div>
);

export default function Dashboard() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalAttendees: 0,
        activeEvents: 0,
        totalRevenue: 0,
        totalRegistrations: 0,
        conversionRate: 0
    });
    const [salesData, setSalesData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);

    // Role handling
    let userInfo = {};
    try {
        userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    } catch (e) {
        userInfo = {};
    }
    const isUser = userInfo.role === 'user';

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Determine correct endpoint based on role or let backend handle different stats
                const { data } = await api.get('/dashboard/stats');
                setStats(data.stats);
                setSalesData(data.charts.salesData);
                setCategoryData(data.charts.categoryData);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="h-full w-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
                    <p className="text-muted-foreground mt-1">Welcome back, here's what's happening today.</p>
                </div>
                {!isUser && (
                    <Button
                        onClick={() => navigate('/events/create')}
                        className="bg-primary hover:bg-primary/90 shadow-lg shadow-violet-500/25 rounded-full px-6"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Event
                    </Button>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {!isUser && (
                    <StatCard icon={Users} label="Total Attendees" value={stats.totalAttendees} color="text-violet-500 bg-violet-500" delay={1} />
                )}
                <StatCard icon={Calendar} label={isUser ? "Available Events" : "Active Events"} value={stats.activeEvents} color="text-fuchsia-500 bg-fuchsia-500" delay={2} />

                {!isUser && (
                    <StatCard icon={DollarSign} label="Total Revenue" value={`$${stats.totalRevenue}`} color="text-cyan-500 bg-cyan-500" delay={3} />
                )}

                {isUser && (
                    <StatCard icon={TrendingUp} label="My Registrations" value={stats.totalAttendees} color="text-emerald-500 bg-emerald-500" delay={4} />
                )}
                {!isUser && (
                    <StatCard icon={TrendingUp} label="Registrations" value={stats.totalRegistrations} color="text-emerald-500 bg-emerald-500" delay={4} />
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
                {/* Revenue Chart - Hidden for Users */}
                {!isUser && (
                    <Card className="lg:col-span-4 glass-card border-none shadow-none bg-card/40">
                        <CardHeader>
                            <CardTitle>Revenue Analytics</CardTitle>
                            <CardDescription>Income trends over the last 6 months</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={salesData.length > 0 ? salesData : [{ name: 'No Data', sales: 0 }]}>
                                        <defs>
                                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'gray' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'gray' }} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px', color: '#fff' }}
                                        />
                                        <Area type="monotone" dataKey="sales" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Categories Chart - Full width for users if revenue is hidden, otherwise side */}
                <Card className={`${isUser ? 'lg:col-span-7' : 'lg:col-span-3'} glass-card border-none shadow-none bg-card/40`}>
                    <CardHeader>
                        <CardTitle>Events by Category</CardTitle>
                        <CardDescription>Distribution of active events</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full flex items-center justify-center">
                            {categoryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-muted-foreground">No category data available</div>
                            )}
                        </div>
                        {categoryData.length > 0 && (
                            <div className="flex justify-center flex-wrap gap-4 mt-4">
                                {categoryData.map((entry, index) => (
                                    <div key={entry.name} className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                        {entry.name}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
            {/* Recent Registrations for Admin/Organizer */}
            {!isUser && (
                <Card className="glass-card border-none bg-card/40">
                    <CardHeader>
                        <CardTitle>Recent Registrations</CardTitle>
                        <CardDescription>Latest users who signed up for events</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs uppercase bg-secondary/50">
                                    <tr>
                                        <th className="px-4 py-3">User</th>
                                        <th className="px-4 py-3">Event</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Mocking recent data or we could fetch it, for now we let them click Registrations link */}
                                    <tr className="border-b border-white/5">
                                        <td className="px-4 py-4 text-muted-foreground" colSpan="4">
                                            Go to the <a href="/registrations" className="text-primary hover:underline font-bold">Registrations Page</a> to see all participant details.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
