import { NextRequest, NextResponse } from 'next/server';
import { getDonations } from '@/lib/db';
import { mergeDonors, Donation } from '@/lib/donor-utils';
import { toPublicDonation, toPublicMergedDonor } from '@/lib/public-donation';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const shouldMerge = searchParams.get('merge') === 'true';

    const rawDonations = await getDonations();

    // Convert DB result to Donation interface
    const donations: Donation[] = rawDonations.map((d: any) => ({
      id: d.id,
      user_name: d.user_name,
      user_email: d.user_email,
      user_url: d.user_url,
      user_message: d.user_message,
      amount: Number(d.amount || 0),
      payment_method: d.payment_method,
      status: d.status || 'pending',
      created_at: d.created_at,
      reply_content: d.reply_content,
      reply_at: d.reply_at
    }));

    // Filter confirmed/pending for public list (usually we show all non-rejected)
    const validDonations = donations.filter(d => d.status !== 'rejected');

    if (shouldMerge) {
      // Merge donors
      const mergedDonors = mergeDonors(validDonations);

      const publicDonations = mergedDonors.map(toPublicMergedDonor);

      return NextResponse.json({
        success: true,
        donations: publicDonations
      });
    } else {
      // Return raw donations
      const publicDonations = validDonations.map(toPublicDonation);

      return NextResponse.json({
        success: true,
        donations: publicDonations
      });
    }
  } catch (error) {
    console.error('List fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}
