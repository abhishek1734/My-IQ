import { NextResponse, type NextRequest } from 'next/server';
import { supabase } from '../../../lib/supabase';
import { brand } from '../../../lib/brand';

export async function GET(request: NextRequest) {
  const client = await supabase();
  const token_hash = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const base = brand.siteUrl ?? request.nextUrl.origin;
  if (client && token_hash && (type === 'email' || type === 'recovery')) {
    const { error } = await client.auth.verifyOtp({ token_hash, type });
    if (!error) return NextResponse.redirect(new URL(type === 'recovery' ? '/reset-password' : '/settings', base));
  }
  return NextResponse.redirect(new URL('/sign-in?link=invalid', base));
}
