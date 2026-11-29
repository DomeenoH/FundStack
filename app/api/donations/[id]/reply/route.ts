import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { getSession } from '@/lib/auth';

export async function POST(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { content } = await request.json();
        if (!content) {
            return NextResponse.json({ error: 'Content is required' }, { status: 400 });
        }

        const sql = neon(process.env.DATABASE_URL!);

        // Update donation with reply
        const data = await sql`
      UPDATE donations
      SET reply_content = ${content}, reply_at = NOW()
      WHERE id = ${params.id}
      RETURNING id, user_name, user_email, user_message, amount, reply_content, reply_at
    `;

        if (!data.length) {
            return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
        }

        const donation = data[0];

        // Send email notification
        if (donation.user_email) {
            const { sendDonationReply } = await import('@/lib/email');
            sendDonationReply(donation.user_email, {
                user_name: donation.user_name,
                reply_content: content,
                user_message: donation.user_message
            }).catch(console.error);
        }

        return NextResponse.json({
            donation: {
                id: donation.id,
                user_name: donation.user_name,
                user_message: donation.user_message,
                amount: Number(donation.amount || 0),
                reply_content: donation.reply_content,
                reply_at: donation.reply_at,
            }
        });
    } catch (error) {
        console.error('Reply error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
