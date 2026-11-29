import { NextResponse } from 'next/server';
import { getDonations } from '@/lib/db';
import { buildAnalyticsFromDonations, normalizeAnalyticsRange } from '@/lib/analytics';
import type { Donation } from '@/lib/donor-utils';

export { buildAnalyticsFromDonations, normalizeAnalyticsRange } from '@/lib/analytics';

export async function GET(request: Request) {
  try {
    const rawDonations = await getDonations();
    const searchParams = new URL(request.url).searchParams;
    const range = normalizeAnalyticsRange(searchParams.get('range'));

    const normalizedDonations: Donation[] = rawDonations.map((donation: any) => ({
      id: donation.id,
      user_name: donation.user_name,
      user_email: donation.user_email,
      user_url: donation.user_url,
      user_message: donation.user_message,
      payment_method: donation.payment_method,
      status: donation.status,
      created_at: donation.created_at,
      amount: Number(donation.amount || 0),
    }));

    return NextResponse.json({
      success: true,
      analytics: buildAnalyticsFromDonations(normalizedDonations, { range }),
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 },
    );
  }
}
