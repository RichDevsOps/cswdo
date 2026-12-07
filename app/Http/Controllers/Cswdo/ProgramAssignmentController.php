<?php

namespace App\Http\Controllers\Cswdo;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\Household;
use App\Models\ProgramAssignment;
use App\Models\WelfareProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProgramAssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        $query = ProgramAssignment::with(['household.barangay', 'member', 'program', 'approvedByUser'])
            ->latest('assigned_at');

        if ($search = $request->input('search')) {
            $query->whereHas('household', function ($q) use ($search) {
                $q->where('household_code', 'like', "%{$search}%")
                    ->orWhere('head_first_name', 'like', "%{$search}%")
                    ->orWhere('head_last_name', 'like', "%{$search}%");
            })->orWhere('batch_reference', 'like', "%{$search}%");
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($programId = $request->input('welfare_program_id')) {
            $query->where('welfare_program_id', $programId);
        }

        if ($barangayId = $request->input('barangay_id')) {
            $query->whereHas('household', fn ($q) => $q->where('barangay_id', $barangayId));
        }

        $assignments = $query->paginate(15)->withQueryString();
        $programs = WelfareProgram::orderBy('name')->get(['id', 'name', 'code']);
        $barangays = Barangay::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('cswdo/programs/index', [
            'assignments' => $assignments,
            'programs' => $programs,
            'barangays' => $barangays,
            'filters' => $request->only(['search', 'status', 'welfare_program_id', 'barangay_id']),
        ]);
    }

    public function updateStatus(Request $request, ProgramAssignment $assignment): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(['Pending Review', 'Approved', 'Disbursed', 'Completed', 'Cancelled'])],
            'approval_notes' => ['nullable', 'string', 'max:500'],
            'grant_amount' => ['nullable', 'numeric', 'min:0'],
        ]);

        $updates = [
            'status' => $validated['status'],
        ];

        if (isset($validated['approval_notes'])) {
            $updates['approval_notes'] = $validated['approval_notes'];
        }
        if (isset($validated['grant_amount'])) {
            $updates['grant_amount'] = $validated['grant_amount'];
        }

        if ($validated['status'] === 'Completed') {
            $updates['completed_at'] = now();
        }

        if ($validated['status'] === 'Approved' && ! $assignment->approved_by) {
            $updates['approved_by'] = auth()->id();
            $updates['assigned_at'] = now();
        }

        $assignment->update($updates);

        // Synchronize household assistance status
        $household = $assignment->household;
        if ($household) {
            $programName = $assignment->program ? $assignment->program->name : 'Welfare Assistance';
            if ($validated['status'] === 'Completed') {
                $household->update(['assistance_status' => "Completed: {$programName}"]);
            } elseif ($validated['status'] === 'Disbursed') {
                $household->update(['assistance_status' => "Disbursed: {$programName}"]);
            } elseif ($validated['status'] === 'Approved') {
                $household->update(['assistance_status' => "Approved: {$programName}"]);
            }
        }

        return redirect()->back()->with('success', "Program assignment status updated to {$validated['status']}.");
    }
}
