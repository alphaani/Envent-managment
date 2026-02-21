import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Edit, Trash2 } from "lucide-react";

export function DataTable({ columns, data, onEdit, onDelete, isLoading }) {
    if (isLoading) {
        return <div className="p-4 text-center text-muted-foreground">Loading data...</div>;
    }

    if (!data || data.length === 0) {
        return <div className="p-4 text-center text-muted-foreground">No records found.</div>;
    }

    return (
        <div className="rounded-md border border-white/10 overflow-hidden glass-card">
            <Table>
                <TableHeader className="bg-secondary/50">
                    <TableRow className="hover:bg-transparent border-white/5">
                        {columns.map((col, idx) => (
                            <TableHead key={idx} className="text-muted-foreground font-semibold">
                                {col.header}
                            </TableHead>
                        ))}
                        {(onEdit || onDelete) && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((row, rowIndex) => (
                        <TableRow key={rowIndex} className="border-white/5 hover:bg-secondary/30 transition-colors">
                            {columns.map((col, colIndex) => (
                                <TableCell key={colIndex} className="font-medium">
                                    {col.cell ? col.cell(row) : row[col.accessor]}
                                </TableCell>
                            ))}
                            {(onEdit || onDelete) && (
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        {onEdit && (
                                            <Button variant="ghost" size="icon" onClick={() => onEdit(row)} className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10">
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                        )}
                                        {onDelete && (
                                            <Button variant="ghost" size="icon" onClick={() => onDelete(row)} className="text-red-400 hover:text-red-300 hover:bg-red-400/10">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
