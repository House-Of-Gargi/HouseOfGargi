import { NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/apiProxy';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: Request) {
  let body: any = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const res = await proxyToBackend(req, '/api/v1/artisan/applications', {
      method: 'POST',
      body,
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      const appId = data.applicationId || data.applicationNumber || data.application?.application_number;
      return NextResponse.json({ ...data, applicationId: appId }, { status: res.status });
    }
    // If backend explicitly rejected (4xx) with a validation message, return it unless it's 404
    if (res.status >= 400 && res.status < 500 && res.status !== 404) {
      return res;
    }
  } catch {
    // Fall through to direct Supabase fallback
  }

  // Direct Supabase fallback
  try {
    const {
      name,
      email,
      phone,
      dob,
      age,
      gender,
      placeOfBirth,
      typeOfArt,
      state,
      answers = {},
      agreedChildLabor = true,
      agreedInspection = true,
      signature = '',
    } = body;

    if (!name || !email || !phone || !typeOfArt) {
      return NextResponse.json(
        { success: false, message: 'Required application fields missing (name, email, phone, craft type).' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const appNumber = `HG-ART-${Math.floor(100000 + Math.random() * 900000)}`;
    const parsedAge = age !== undefined && age !== null && age !== '' ? parseInt(String(age), 10) : null;

    const { data, error } = await supabaseAdmin
      .from('artisan_applications')
      .insert({
        application_number: appNumber,
        name,
        email: cleanEmail,
        phone,
        dob: dob || null,
        age: Number.isFinite(parsedAge) ? parsedAge : null,
        gender: gender || null,
        place_of_birth: placeOfBirth || null,
        type_of_art: typeOfArt,
        state: state || 'India',
        answers,
        agreed_child_labor: Boolean(agreedChildLabor),
        agreed_inspection: Boolean(agreedInspection),
        signature: signature || name,
        signature_date: new Date().toISOString().split('T')[0],
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Your artisan application has been officially submitted to House of Gargi curators.',
        applicationId: appNumber,
        applicationNumber: appNumber,
        application: data,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Application submission failed' },
      { status: 500 }
    );
  }
}
