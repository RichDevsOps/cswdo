<?php

namespace App\Http\Controllers\Barangay;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\ProgramAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssistanceTrackingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $barangayId = $user->barangay_id ?: Barangay::value('id');
        $barangay = Barangay::findOrFail($barangayId);

        $query = ProgramAssignment::with(['household', 'member', 'program', 'approvedByUser'])
            ->whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))
            ->latest('assigned_at');

        if ($search = $request->input('search')) {
            $query->whereHas('household', function ($q) use ($search) {
                $q->where('household_code', 'like', "%{$search}%")
                    ->orWhere('head_first_name', 'like', "%{$search}%")
                    ->orWhere('head_last_name', 'like', "%{$search}%");
            });
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $assignments = $query->paginate(15)->withQueryString();

        $stats = [
            'total' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->count(),
            'pending' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Pending Review')->count(),
            'approved' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Approved')->count(),
            'disbursed' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Disbursed')->count(),
            'completed' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Completed')->count(),
        ];

        return Inertia::render('barangay/tracking/index', [
            'assignments' => $assignments,
            'barangay' => $barangay,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status']),
        ]);
    }
}
