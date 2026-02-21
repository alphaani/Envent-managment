import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Menus() {
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchMenus();
    }, []);

    const fetchMenus = async () => {
        try {
            const { data } = await api.get('/menus');
            setMenus(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (row) => {
        if (confirm(`Are you sure you want to delete the "${row.name}" menu?`)) {
            try {
                await api.delete(`/menus/${row._id}`);
                fetchMenus();
            } catch (error) {
                console.error(error);
                alert('Failed to delete menu');
            }
        }
    };

    const columns = [
        { header: "Name", accessor: "name" },
        { header: "Route", accessor: "route" },
        { header: "Icon", accessor: "icon" },
        {
            header: "Roles Allowed",
            accessor: "rolesAllowed",
            cell: (row) => (
                <div className="flex gap-1">
                    {row.rolesAllowed.map(role => (
                        <span key={role} className="bg-secondary px-2 py-0.5 rounded text-xs">{role}</span>
                    ))}
                </div>
            )
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Menu Management</h1>
                    <p className="text-muted-foreground mt-1">Configure dynamic sidebar menus.</p>
                </div>
                <Button onClick={() => navigate('/menus/create')} className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Menu
                </Button>
            </div>

            <DataTable
                columns={columns}
                data={menus}
                isLoading={loading}
                onDelete={handleDelete}
                onEdit={(row) => navigate(`/menus/edit/${row._id}`, { state: { menu: row } })}
            />
        </div>
    );
}
