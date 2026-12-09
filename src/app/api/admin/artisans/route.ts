import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { products as staticProducts } from '@/data/products';

export async function GET() {
  // Authoritative merge from Supabase: approved artisan_applications + verified artisan_profiles + products
  try {
    const [{ data: approvedApps }, { data: verifiedProfiles }, { data: dbProducts }] = await Promise.all([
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
      supabaseAdmin
        .from('products')
        .select('id, name, category, price_in_rupees, stock, artisan_email, total_sales, image_url')
        .is('deleted_at', null),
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

    // Build unified product list (DB products + static catalog)
    const allProductsMap = new Map<string, any>();
    for (const p of staticProducts) {
      allProductsMap.set(p.id, {
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        stock: p.stock ?? 10,
        artisanId: p.artisanId || 'gopal-chandra-dey',
        artisanName: p.artisanName || 'Gopal Chandra D',
        artisan_email: p.artisanId === 'gopal-chandra-dey' ? 'team.anga9@gmail.com' : '',
        totalSales: 0,
        image: p.images?.[0] || '/images/category-sarees.png',
      });
    }
    for (const p of dbProducts || []) {
      const existing = allProductsMap.get(p.id);
      allProductsMap.set(p.id, {
        id: p.id,
        name: p.name || existing?.name,
        category: p.category || existing?.category,
        price: p.price_in_rupees ?? existing?.price ?? 0,
        stock: p.stock ?? existing?.stock ?? 0,
        artisanId: existing?.artisanId || '',
        artisanName: existing?.artisanName || '',
        artisan_email: (p.artisan_email || existing?.artisan_email || '').toLowerCase().trim(),
        totalSales: p.total_sales ?? existing?.totalSales ?? 0,
        image: p.image_url || existing?.image || '/images/category-sarees.png',
      });
    }
    const unifiedProducts = Array.from(allProductsMap.values());

    // Attribute products & compute counts per verified artisan
    const artisans = Array.from(byEmail.values()).map((art) => {
      const artEmail = (art.email || '').toLowerCase().trim();
      const artNo = (art.artisanNo || '').toLowerCase().trim();
      const artAppId = (art.applicationId || '').toLowerCase().trim();
      const isMaster = artEmail === 'team.anga9@gmail.com' || artNo === 'hg-84192' || artAppId === 'hg-art-260501';

      const owned = unifiedProducts.filter((p) => {
        const pEmail = (p.artisan_email || '').toLowerCase().trim();
        const pId = (p.artisanId || '').toLowerCase().trim();
        if (isMaster) {
          return (
            pEmail === 'team.anga9@gmail.com' ||
            pId === 'gopal-chandra-dey' ||
            pId === 'hg-84192' ||
            (!pEmail && !pId)
          );
        }
        return (artEmail && pEmail === artEmail) || (artNo && pId === artNo) || (artAppId && pId === artAppId);
      });

      const totalSales = owned.reduce((sum, p) => sum + (Number(p.totalSales) || 0), 0);
      return {
        ...art,
        totalRegisteredProducts: owned.length,
        totalSales,
        products: owned,
      };
    });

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
