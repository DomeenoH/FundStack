import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { getSession } from '@/lib/auth';
import { getDonations } from '@/lib/db';
import { mergeDonors, Donation } from '@/lib/donor-utils';
import { toPublicDonationDetail, toPublicDonorProfile } from '@/lib/public-donation';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Case 1: Numeric ID - fetch single donation
        if (/^\d+$/.test(id)) {
            const sql = neon(process.env.DATABASE_URL!);
            const data = await sql`
                SELECT id, user_name, user_email, user_url, user_message, amount,
                       payment_method, status, created_at, reply_content, reply_at
                FROM donations WHERE id = ${id}
            `;

            if (!data.length) {
                return NextResponse.json(
                    { success: false, error: 'Donation not found' },
                    { status: 404 }
                );
            }

            const isAdmin = Boolean(await getSession());
            const rawDonation = data[0];
            const donation: Donation = {
                id: rawDonation.id,
                user_name: rawDonation.user_name,
                user_email: rawDonation.user_email,
                user_url: rawDonation.user_url,
                user_message: rawDonation.user_message,
                amount: Number(rawDonation.amount || 0),
                payment_method: rawDonation.payment_method,
                status: rawDonation.status || 'pending',
                created_at: rawDonation.created_at,
                reply_content: rawDonation.reply_content,
                reply_at: rawDonation.reply_at,
            };

            return NextResponse.json({
                success: true,
                donation: toPublicDonationDetail(donation),
                is_admin: isAdmin
            });
        }

        // Case 2: String ID - fetch donor profile
        const rawDonations = await getDonations();
        const donations: Donation[] = rawDonations.map(d => ({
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

        const validDonations = donations.filter(d => d.status !== 'rejected');
        const mergedDonors = mergeDonors(validDonations);

        // Decode the ID for comparison
        const decodedId = decodeURIComponent(id);

        // Find donor by ID (merged-xxx) or by user_name
        const donor = mergedDonors.find(d =>
            d.id === decodedId ||
            d.user_name === decodedId ||
            d.user_name.toLowerCase() === decodedId.toLowerCase()
        );

        if (!donor) {
            console.error('[API] Donor not found. Searched for:', decodedId);
            console.error('[API] Available donors:', mergedDonors.map(d => d.id));
            return NextResponse.json(
                { success: false, error: 'Donor not found' },
                { status: 404 }
            );
        }

        const history = donor.donations.map(d => ({
            id: d.id,
            user_name: d.user_name,
            user_url: d.user_url,
            amount: d.amount,
            payment_method: d.payment_method,
            user_message: d.user_message,
            created_at:
                d.created_at instanceof Date
                    ? d.created_at.toISOString()
                    : d.created_at?.toString() || '',
            status: d.status,
            reply_content: d.reply_content,
            reply_at: d.reply_at
        }));

        return NextResponse.json({
            success: true,
            donor: toPublicDonorProfile(donor),
            history: history
        });

    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json(
            { success: false, error: 'Server error' },
            { status: 500 }
        );
    }
}
