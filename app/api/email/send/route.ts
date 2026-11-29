import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { getConfig } from '@/lib/config';
import { isEmailTemplateName, renderEmailTemplate } from '@/lib/email-template';
import { getSession } from '@/lib/auth';
import { z } from 'zod';

const emailRequestSchema = z.object({
  to: z.string().email(),
  template: z.string(),
  data: z.record(z.unknown()).default({}),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = emailRequestSchema.safeParse(await request.json());
    if (!parsed.success || !isEmailTemplateName(parsed.data.template)) {
      return NextResponse.json({ success: false, error: 'Invalid email request' }, { status: 400 });
    }

    const config = await getConfig();
    const rendered = renderEmailTemplate(config, parsed.data.template, parsed.data.data);
    if (!rendered) {
      return NextResponse.json({ success: false, error: 'Email disabled or template disabled' }, { status: 400 });
    }

    const emailSent = await sendEmail(parsed.data.to, rendered.subject, rendered.html, config);
    return NextResponse.json({
      success: emailSent,
      email_sent: emailSent,
      ...(emailSent ? {} : { error: 'Email delivery failed' }),
    }, { status: emailSent ? 200 : 502 });
  } catch (error) {
    console.error('Email send error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 },
    );
  }
}
