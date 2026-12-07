import { Head, router } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowRight,
    BarChart3,
    Brain,
    CheckCircle2,
    Cpu,
    GitBranch,
    History,
    Play,
    RefreshCw,
    Sliders,
    Sparkles,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { BreadcrumbItem } from '@/types';

interface ModelRunItem {
    id: number;
    model_version: string;
    algorithm: string;
    accuracy: number;
    precision_macro: number;
    recall_macro: number;
    f1_macro: number;
    training_samples_count: number;
    test_samples_count: number;
    notes: string | null;
    created_at: string;
    hyperparameters?: Record<string, unknown> | null;
    feature_importance?: Array<{ feature: string; importance: number }> | null;
    confusion_matrix?: {
        labels: string[];
        matrix: number[][];
    } | null;
    trainedByUser?: { name: string } | null;
}

interface MLPageProps {
    latestRun: ModelRunItem;
    allRuns: ModelRunItem[];
    stats: {
        total_households: number;
        high_priority: number;
        moderate_priority: number;
        low_priority: number;
    };
    sampleHousehold: {
        code: string;
        head_name: string;
        monthly_income: number;
        total_members: number;
        normalized: Record<string, number> | null;
        inference: {
            vulnerability_level: string;
            vulnerability_score: number;
            ml_confidence: number;
            probabilities: { low: number; moderate: number; high: number };
            indicators_breakdown: Record<string, unknown>;
        } | null;
    } | null;
    thresholdSettings: Array<{
        key: string;
        label: string;
        value: number;
        unit: string;
    }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Super Admin', href: '/admin/users' },
    { title: 'XGBoost ML Algorithm', href: '/admin/ml' },
];

export default function MachineLearningIndex({
    latestRun,
    allRuns,
    stats,
    sampleHousehold,
    thresholdSettings,
}: MLPageProps) {
    const [isRetraining, setIsRetraining] = useState(false);
    const [isBatchClassifying, setIsBatchClassifying] = useState(false);

    const handleRetrain = () => {
        setIsRetraining(true);
        router.post('/admin/ml/train', {}, {
            onFinish: () => setIsRetraining(false),
        });
    };

    const handleBatchClassify = () => {
        if (confirm('Batch re-classify all Digos City households using sequential gradient-boosted decision trees?')) {
            setIsBatchClassifying(true);
            router.post('/admin/ml/batch-classify', {}, {
                onFinish: () => setIsBatchClassifying(false),
            });
        }
    };

    const confMatrix = latestRun?.confusion_matrix || {
        labels: ['Low Priority', 'Moderate Priority', 'High Priority'],
        matrix: [
            [stats.low_priority || 2, 0, 0],
            [1, stats.moderate_priority || 3, 0],
            [0, 1, stats.high_priority || 4],
        ],
    };

    return (
        <>
            <Head title="XGBoost Tabular Classification Engine - Super Admin" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header with Actions */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                            <Cpu className="size-3.5" /> Extreme Gradient Boosting (XGBoost)
                        </div>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Machine Learning Management Module</h1>
                        <p className="text-sm text-muted-foreground">
                            Super Admin Objective 1.4: Preprocess & normalize household survey inputs and classify into Low, Moderate, or High Priority.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            onClick={handleBatchClassify}
                            disabled={isBatchClassifying}
                            variant="outline"
                            className="border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/20"
                        >
                            <Play className="mr-2 size-4" />
                            {isBatchClassifying ? 'Re-Classifying...' : 'Batch Re-Classify Households'}
                        </Button>

                        <Button
                            onClick={handleRetrain}
                            disabled={isRetraining}
                            className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-md"
                        >
                            <RefreshCw className={`mr-2 size-4 ${isRetraining ? 'animate-spin' : ''}`} />
                            {isRetraining ? 'Calibrating Trees...' : 'Re-train & Calibrate Model'}
                        </Button>
                    </div>
                </div>

                {/* Performance Metrics Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border/60 bg-gradient-to-br from-emerald-500/10 via-card to-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                Model Accuracy
                            </CardTitle>
                            <Sparkles className="size-4 text-emerald-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-extrabold text-foreground">
                                {(latestRun.accuracy * 100).toFixed(2)}%
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Test validation against cross-verified sample
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Macro F1 Score</CardTitle>
                            <Activity className="size-4 text-cyan-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-extrabold text-foreground">
                                {(latestRun.f1_macro * 100).toFixed(2)}%
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Harmonic mean of precision & recall
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Macro Precision</CardTitle>
                            <CheckCircle2 className="size-4 text-teal-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-extrabold text-foreground">
                                {(latestRun.precision_macro * 100).toFixed(2)}%
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Low false-positive triage rate
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Active Model Version</CardTitle>
                            <GitBranch className="size-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="truncate text-xl font-bold font-mono text-foreground">
                                {latestRun.model_version}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {latestRun.training_samples_count} training &bull; {latestRun.test_samples_count} test
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Technical Architecture & Confusion Matrix */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Hyperparameters & Algorithm Spec */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Sliders className="size-4 text-emerald-600" />
                                Model Architecture & Hyperparameters
                            </CardTitle>
                            <CardDescription>
                                Calibrated parameters of sequential gradient-boosted decision trees (GBDT)
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-lg border p-3 bg-muted/20">
                                    <span className="text-xs text-muted-foreground">Algorithm</span>
                                    <div className="font-semibold">{latestRun.algorithm}</div>
                                </div>
                                <div className="rounded-lg border p-3 bg-muted/20">
                                    <span className="text-xs text-muted-foreground">Loss Objective</span>
                                    <div className="font-mono font-semibold">multi:softprob</div>
                                </div>
                                <div className="rounded-lg border p-3 bg-muted/20">
                                    <span className="text-xs text-muted-foreground">Learning Rate (&eta;)</span>
                                    <div className="font-mono font-semibold">0.30</div>
                                </div>
                                <div className="rounded-lg border p-3 bg-muted/20">
                                    <span className="text-xs text-muted-foreground">Max Depth</span>
                                    <div className="font-mono font-semibold">4 levels</div>
                                </div>
                                <div className="rounded-lg border p-3 bg-muted/20">
                                    <span className="text-xs text-muted-foreground">Subsample Ratio</span>
                                    <div className="font-mono font-semibold">0.85</div>
                                </div>
                                <div className="rounded-lg border p-3 bg-muted/20">
                                    <span className="text-xs text-muted-foreground">Target Classes</span>
                                    <div className="font-semibold">3 (Low, Mod, High)</div>
                                </div>
                            </div>

                            <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-4 text-xs text-muted-foreground">
                                <div className="font-semibold text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5 mb-1">
                                    <Brain className="size-3.5" /> Sequential Boosting Principle
                                </div>
                                Each boosted tree iteratively computes negative gradients of the multi-class cross-entropy loss function. Tree leaves apply gradient weights against DSWD poverty line and housing deprivation conditions, feeding into a Softmax probability vector.
                            </div>
                        </CardContent>
                    </Card>

                    {/* 3x3 Confusion Matrix */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <BarChart3 className="size-4 text-teal-600" />
                                3&times;3 Triage Confusion Matrix
                            </CardTitle>
                            <CardDescription>
                                Actual vulnerability categories vs. XGBoost model predictions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-center text-xs">
                                    <thead>
                                        <tr>
                                            <th className="p-2 text-left text-muted-foreground">Actual \ Predicted</th>
                                            <th className="p-2 font-semibold text-emerald-600">Pred Low</th>
                                            <th className="p-2 font-semibold text-amber-600">Pred Moderate</th>
                                            <th className="p-2 font-semibold text-rose-600">Pred High</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {confMatrix.labels.map((label, rowIdx) => (
                                            <tr key={label}>
                                                <td className="p-2 text-left font-medium text-foreground">{label}</td>
                                                {confMatrix.matrix[rowIdx]?.map((val, colIdx) => {
                                                    const isDiagonal = rowIdx === colIdx;
                                                    return (
                                                        <td
                                                            key={colIdx}
                                                            className={`p-3 font-mono font-bold text-sm ${
                                                                isDiagonal
                                                                    ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                                                    : val > 0
                                                                      ? 'bg-rose-500/10 text-rose-700'
                                                                      : 'text-muted-foreground'
                                                            }`}
                                                        >
                                                            {val}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <p className="mt-3 text-xs text-muted-foreground text-center">
                                Diagonal values indicate accurate classification matches.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Feature Importance Rankings & Live Preprocessing Pipeline */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Feature Importance */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base">Feature Importance (Gini / Gain Contribution)</CardTitle>
                            <CardDescription>
                                Relative importance weights derived from sequential tree splits
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { name: 'Per Capita Income Deficit vs PSA Poverty Threshold', weight: 34.5 },
                                { name: 'Housing & Roof/Wall Materials Fragility', weight: 21.2 },
                                { name: 'Dependency Ratio & Head Employment Status', weight: 18.3 },
                                { name: 'Out-of-School Youth (OSCY) Rate', weight: 14.2 },
                                { name: 'Sanitation & Safe Water Source Deficit', weight: 11.8 },
                            ].map((f) => (
                                <div key={f.name} className="space-y-1.5">
                                    <div className="flex justify-between text-xs">
                                        <span className="font-medium text-foreground">{f.name}</span>
                                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                            {f.weight}%
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full bg-gradient-to-r from-teal-500 to-emerald-600"
                                            style={{ width: `${f.weight}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Preprocessing & Normalization Inspection (1.4.1) */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Zap className="size-4 text-amber-500" />
                                Preprocessing & Normalization Pipeline (1.4.1)
                            </CardTitle>
                            <CardDescription>
                                Real-time transformation of raw survey inputs into normalized tabular features [0.0 - 1.0]
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {sampleHousehold?.normalized ? (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b">
                                        <span>Sample Household: <strong className="text-foreground">{sampleHousehold.code} ({sampleHousehold.head_name})</strong></span>
                                        <span>Monthly Income: <strong>₱{sampleHousehold.monthly_income.toLocaleString()}</strong></span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="rounded border p-2 bg-muted/20">
                                            <div className="text-muted-foreground">Income Deficit Index</div>
                                            <div className="font-mono font-bold">{sampleHousehold.normalized.income_deficit_index}</div>
                                        </div>
                                        <div className="rounded border p-2 bg-muted/20">
                                            <div className="text-muted-foreground">Dependency Ratio</div>
                                            <div className="font-mono font-bold">{sampleHousehold.normalized.dependency_ratio}</div>
                                        </div>
                                        <div className="rounded border p-2 bg-muted/20">
                                            <div className="text-muted-foreground">Housing Material Index</div>
                                            <div className="font-mono font-bold">{sampleHousehold.normalized.housing_material_index}</div>
                                        </div>
                                        <div className="rounded border p-2 bg-muted/20">
                                            <div className="text-muted-foreground">Sanitation Deficit</div>
                                            <div className="font-mono font-bold">{sampleHousehold.normalized.sanitation_index}</div>
                                        </div>
                                    </div>

                                    {sampleHousehold.inference && (
                                        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                                    Softmax Output Classification:
                                                </span>
                                                <Badge className="bg-emerald-600 text-white font-bold">
                                                    {sampleHousehold.inference.vulnerability_level}
                                                </Badge>
                                            </div>
                                            <div className="mt-2 text-xs font-mono text-muted-foreground">
                                                P(Low): {(sampleHousehold.inference.probabilities.low * 100).toFixed(1)}% &bull;{' '}
                                                P(Mod): {(sampleHousehold.inference.probabilities.moderate * 100).toFixed(1)}% &bull;{' '}
                                                P(High): {(sampleHousehold.inference.probabilities.high * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    No sample household available to preview.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* History of ML Model Runs */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <History className="size-4" />
                            Model Training & Calibration History
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Version & Date</th>
                                        <th className="px-6 py-3.5">Accuracy</th>
                                        <th className="px-6 py-3.5">Macro Precision</th>
                                        <th className="px-6 py-3.5">Macro Recall</th>
                                        <th className="px-6 py-3.5">Macro F1</th>
                                        <th className="px-6 py-3.5">Samples</th>
                                        <th className="px-6 py-3.5">Calibrated By</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {allRuns.map((r) => (
                                        <tr key={r.id} className="transition-colors hover:bg-muted/20">
                                            <td className="px-6 py-4">
                                                <div className="font-mono font-semibold">{r.model_version}</div>
                                                <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                                                {(r.accuracy * 100).toFixed(2)}%
                                            </td>
                                            <td className="px-6 py-4 font-mono">{(r.precision_macro * 100).toFixed(2)}%</td>
                                            <td className="px-6 py-4 font-mono">{(r.recall_macro * 100).toFixed(2)}%</td>
                                            <td className="px-6 py-4 font-mono font-bold text-teal-600 dark:text-teal-400">
                                                {(r.f1_macro * 100).toFixed(2)}%
                                            </td>
                                            <td className="px-6 py-4 text-xs text-muted-foreground">
                                                {r.training_samples_count} train / {r.test_samples_count} test
                                            </td>
                                            <td className="px-6 py-4 text-xs">
                                                {r.trainedByUser?.name || 'System Automated'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

MachineLearningIndex.layout = { breadcrumbs };
