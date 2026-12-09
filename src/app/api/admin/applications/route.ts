import { NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/apiProxy';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get('status');

  try {
    const res = await proxyToBackend(req, '/api/v1/admin/applications');
    const data = await res.json().catch(() => ({}));

    if (res.ok && Array.isArray(data.applications)) {
      let list = data.applications.map((d: any) => ({
        ...d,
        applicationId: d.application_number || d.id || d.applicationId,
        submittedAt: d.created_at || d.submittedAt,
        typeOfArt: d.type_of_art || d.typeOfArt,
        reviewNotes: d.review_notes || d.reviewNotes,
      }));

      if (statusFilter && statusFilter !== 'all') {
        list = list.filter((a: any) => a.status === statusFilter);
      }

      return NextResponse.json({
        success: true,
        count: list.length,
        applications: list,
      });
    }
  } catch {
    // Fall through to direct Supabase fallback
  }

  // Direct Supabase fallback if backend proxy fails or returns 401/404/502
  try {
    let query = supabaseAdmin
      .from('artisan_applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data: rows, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const list = (rows || []).map((d: any) => ({
      ...d,
      applicationId: d.application_number || d.id,
      submittedAt: d.created_at,
      typeOfArt: d.type_of_art,
      placeOfBirth: d.place_of_birth,
      agreedChildLabor: d.agreed_child_labor,
      agreedInspection: d.agreed_inspection,
      signatureDate: d.signature_date,
      reviewedBy: d.reviewed_by,
      reviewNotes: d.review_notes,
      updatedAt: d.updated_at,
    }));

    return NextResponse.json({
      success: true,
      count: list.length,
      applications: list,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Error fetching applications' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = body.applicationId || body.id;
    const status =
      body.status ||
      (body.action === 'approve' ? 'approved' : body.action === 'reject' ? 'rejected' : 'pending');

    if (!id) {
      return NextResponse.json({ success: false, message: 'Application ID required' }, { status: 400 });
    }

    try {
      const res = await proxyToBackend(req, `/api/v1/admin/applications/${id}/status`, {
        method: 'PATCH',
        body: {
          status,
          reviewNotes: body.reviewNotes,
          adminEmail: body.adminEmail,
        },
      });
      if (res.ok) {
        return res;
      }
    } catch {
      // Fall through to direct Supabase fallback
    }

    const { data, error } = await supabaseAdmin
      .from('artisan_applications')
      .update({
        status,
        review_notes: body.reviewNotes || null,
        reviewed_by: body.adminEmail || 'admin@gargisaha.com',
        updated_at: new Date().toISOString(),
      })
      .or(`application_number.eq.${id},id.eq.${id}`)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    // If approved, promote user to artisan in user_roles (unless already admin/super_admin) and create/activate artisan_profiles
    if (status === 'approved' && data?.email) {
      const adminEmail = body.adminEmail || 'admin@gargisaha.com';
      const cleanArtisanEmail = data.email.toLowerCase().trim();
      const { data: existingRole } = await supabaseAdmin
        .from('user_roles')
        .select('role')
        .eq('user_email', cleanArtisanEmail)
        .maybeSingle();

      if (!existingRole || (existingRole.role !== 'admin' && existingRole.role !== 'super_admin')) {
        await supabaseAdmin.from('user_roles').upsert(
          {
            user_email: cleanArtisanEmail,
            role: 'artisan',
            assigned_by: adminEmail,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_email' }
        );
      }

      await supabaseAdmin.from('artisan_profiles').upsert(
        {
          user_email: cleanArtisanEmail,
          full_name: data.name,
          phone: data.phone,
          craft_specialty: data.type_of_art || 'Handloom Heritage',
          region: data.state || 'India',
          is_verified: true,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_email' }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Application ${id} updated to ${status}`,
      application: data,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Error processing application status' },
      { status: 400 }
    );
  }
}
