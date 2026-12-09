import { NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/apiProxy';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(req: Request) {
  try {
    const res = await proxyToBackend(req, '/api/v1/admin/artisans');
    const data = await res.json().catch(() => ({}));
    if (res.ok && Array.isArray(data.artisans) && data.artisans.length > 0) {
      const normalized = data.artisans.map((a: any) => ({
        applicationId: a.applicationId || a.application_number || a.id,
        id: a.id || a.user_email,
        artisanNo: a.artisanNo || a.artisan_no || (a.user_email === 'team.anga9@gmail.com' ? 'HG-84192' : ''),
        name: a.name || a.full_name || 'Artisan',
        email: a.email || a.user_email || '',
        phone: a.phone || '',
        state: a.state || a.region || 'India',
        typeOfArt: a.typeOfArt || a.craft_specialty || 'Handloom Heritage',
        totalRegisteredProducts: a.totalRegisteredProducts || 0,
        totalSales: a.totalSales || 0,
        products: Array.isArray(a.products) ? a.products : [],
      }));
      return NextResponse.json({ success: true, count: normalized.length, artisans: normalized });
    }
  } catch {
    // Fall through to direct Supabase fallback
  }

  // Direct Supabase fallback: merge approved artisan_applications and verified artisan_profiles
  try {
    const [{ data: approvedApps }, { data: verifiedProfiles }] = await Promise.all([
      supabaseAdmin
        .from('artisan_applications')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('artisan_profiles')
        .select('*')
        .eq('is_verified', true)
        .order('created_at', { ascending: false }),
    ]);

    const byEmail = new Map<string, any>();

    for (const app of approvedApps || []) {
      const email = (app.email || '').toLowerCase().trim();
      const key = email || app.application_number || app.id;
      byEmail.set(key, {
        applicationId: app.application_number || app.id,
        id: app.id,
        artisanNo: app.artisan_no || (email === 'team.anga9@gmail.com' ? 'HG-84192' : app.application_number || ''),
        name: app.name,
        email: app.email || '',
        phone: app.phone || '',
        state: app.state || 'India',
        typeOfArt: app.type_of_art || 'Handloom Heritage',
        totalRegisteredProducts: 0,
        totalSales: 0,
        products: [],
      });
    }

    for (const prof of verifiedProfiles || []) {
      const email = (prof.user_email || '').toLowerCase().trim();
      const existing = byEmail.get(email);
      if (existing) {
        existing.name = prof.full_name || existing.name;
        existing.phone = prof.phone || existing.phone;
        existing.state = prof.region || existing.state;
        existing.typeOfArt = prof.craft_specialty || existing.typeOfArt;
        existing.artisanNo = prof.artisan_no || existing.artisanNo;
      } else {
        byEmail.set(email || prof.id, {
          applicationId: email === 'team.anga9@gmail.com' ? 'HG-ART-260501' : prof.id,
          id: prof.id,
          artisanNo: prof.artisan_no || (email === 'team.anga9@gmail.com' ? 'HG-84192' : ''),
          name: prof.full_name || 'Artisan',
          email: prof.user_email || '',
          phone: prof.phone || '',
          state: prof.region || 'India',
          typeOfArt: prof.craft_specialty || 'Handloom Heritage',
          totalRegisteredProducts: 0,
          totalSales: 0,
          products: [],
        });
      }
    }

    const artisans = Array.from(byEmail.values());
    return NextResponse.json({
      success: true,
      count: artisans.length,
      artisans,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Error fetching artisans' },
      { status: 500 }
    );
  }
}
