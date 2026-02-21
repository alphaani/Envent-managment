import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft } from 'lucide-react';

export default function EditMenu() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        route: '',
        icon: '',
        rolesAllowed: []
    });

    useEffect(() => {
        if (location.state?.menu) {
            setFormData(location.state.menu);
        } else {
            const fetchMenu = async () => {
                try {
                    const { data } = await api.get('/menus');
                    const menu = data.find(m => m._id === id);
                    if (menu) {
                        setFormData(menu);
                    } else {
                        alert('Menu not found');
                        navigate('/menus');
                    }
                } catch (error) {
                    console.error(error);
                    navigate('/menus');
                }
            };
            fetchMenu();
        }
    }, [id, location.state, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRoleChange = (role) => {
        setFormData(prev => {
            const roles = prev.rolesAllowed.includes(role)
                ? prev.rolesAllowed.filter(r => r !== role)
                : [...prev.rolesAllowed, role];
            return { ...prev, rolesAllowed: roles };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (formData.rolesAllowed.length === 0) {
                alert('Please select at least one allowed role');
                setLoading(false);
                return;
            }
            await api.put(`/menus/${id}`, formData);
            alert('Menu updated successfully');
            navigate('/menus');
        } catch (error) {
            console.error(error);
            alert('Failed to update menu');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <Button variant="ghost" onClick={() => navigate('/menus')} className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Back to Menus
            </Button>

            <Card className="glass-card">
                <CardHeader>
                    <CardTitle>Edit Menu Item</CardTitle>
                    <CardDescription>Update navigation link details.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Menu Name</label>
                            <Input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Route Path</label>
                            <Input
                                name="route"
                                value={formData.route}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Icon Name (Lucide)</label>
                            <Input
                                name="icon"
                                value={formData.icon}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Roles Allowed</label>
                            <div className="flex gap-4 p-3 bg-secondary/30 rounded-lg">
                                {['admin', 'organizer', 'user'].map(role => (
                                    <label key={role} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.rolesAllowed.includes(role)}
                                            onChange={() => handleRoleChange(role)}
                                            className="w-4 h-4 accent-primary"
                                        />
                                        <span className="capitalize text-sm">{role}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button
                                type="submit"
                                className="w-full bg-primary hover:bg-primary/90"
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                Update Menu
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
