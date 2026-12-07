import { Head, useForm } from '@inertiajs/react';
import {
    Edit3,
    HelpCircle,
    Info,
    PhilippinePeso,
    Scale,
    Sliders,
    Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BreadcrumbItem } from '@/types';

interface SettingItem {
    id: number;
    key: string;
    label: string;
    value: number;
    unit: string;
    category: string;
    description: string | null;
}

interface ThresholdsPageProps {
    settings: SettingItem[];
    categories: Record<string, SettingItem[]>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Super Admin', href: '/admin/users' },
    { title: 'DSWD & PSA Poverty Thresholds', href: '/admin/thresholds' },
];

export default function ThresholdsIndex({ settings, categories }: ThresholdsPageProps) {
    const [editingSetting, setEditingSetting] = useState<SettingItem | null>(null);

    const form = useForm({
        value: 0,
        description: '',
    });

    const openEdit = (s: SettingItem) => {
        setEditingSetting(s);
        form.setData({
            value: s.value,
            description: s.description || '',
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSetting) return;

        form.put(`/admin/thresholds/${editingSetting.id}`, {
            onSuccess: () => {
                setEditingSetting(null);
                form.reset();
            },
        });
    };

    return (
        <>
            <Head title="DSWD & PSA Poverty Thresholds - Super Admin" />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">DSWD & PSA Poverty Threshold Parameters</h1>
                    <p className="text-sm text-muted-foreground">
                        Super Admin Objectives 1.2 & 1.3: Official Philippine Statistics Authority (PSA) poverty benchmarks, youth age brackets, and XGBoost cut-off scores.
                    </p>
                </div>

                <div className="grid gap-6">
                    {Object.entries(categories).map(([category, items]) => (
                        <Card key={category} className="border-border/60">
                            <CardHeader className="bg-muted/20 pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <Scale className="size-4 text-emerald-600" />
                                    {category}
                                </CardTitle>
                                <CardDescription>
                                    Reference parameters utilized by the XGBoost preprocessing and youth classification pipelines
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="divide-y divide-border/60 p-0">
                                {items.map((s) => (
                                    <div key={s.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center transition-colors hover:bg-muted/10">
                                        <div className="space-y-1 max-w-2xl">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-foreground text-sm">{s.label}</span>
                                                <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                                    {s.key}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {s.description || 'No detailed note specified.'}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <div className="text-lg font-bold text-foreground">
                                                    {s.unit.includes('PHP') ? (
                                                        <span>₱{Number(s.value).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                                    ) : (
                                                        <span>{s.value}</span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-muted-foreground">{s.unit}</div>
                                            </div>

                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => openEdit(s)}
                                                className="border-border hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/20"
                                            >
                                                <Edit3 className="mr-1.5 size-3.5" /> Adjust
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Edit Modal */}
            <Dialog open={!!editingSetting} onOpenChange={(o) => !o && setEditingSetting(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Adjust Parameter: {editingSetting?.label}</DialogTitle>
                        <DialogDescription>
                            Updating this benchmark affects household preprocessing and XGBoost vulnerability scoring across Digos City.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="val">
                                Numerical Value ({editingSetting?.unit}) *
                            </Label>
                            <Input
                                id="val"
                                type="number"
                                step="any"
                                required
                                value={form.data.value}
                                onChange={(e) => form.setData('value', Number(e.target.value))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="desc">Official Reference Source / Note</Label>
                            <Textarea
                                id="desc"
                                rows={3}
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="e.g. PSA 2024 Davao del Sur official food subsistence threshold table..."
                            />
                        </div>

                        <DialogFooter className="pt-3">
                            <Button type="button" variant="outline" onClick={() => setEditingSetting(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Save Threshold
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

ThresholdsIndex.layout = { breadcrumbs };
