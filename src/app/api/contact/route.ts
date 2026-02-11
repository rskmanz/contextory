import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { purpose, name, email, company, message } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    if (purpose === 'contact' && !name) {
      return NextResponse.json(
        { error: 'Name is required for contact messages' },
        { status: 400 }
      );
    }

    const recipientEmail = process.env.CONTACT_EMAIL || 'r.ogata@bayond.tech';

    let subject = '';
    let htmlContent = '';

    if (purpose === 'waitlist') {
      subject = 'New Waitlist Signup - Contextory';
      htmlContent = `
        <h2>New Waitlist Signup</h2>
        <p><strong>Email:</strong> ${email}</p>
        ${name ? `<p><strong>Name:</strong> ${name}</p>` : ''}
        ${company ? `<p><strong>Company:</strong> ${company}</p>` : ''}
        <hr />
        <p style="color: #666; font-size: 12px;">Submitted from Contextory website</p>
      `;
    } else {
      subject = 'New Contact Message - Contextory';
      htmlContent = `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${company ? `<p><strong>Company:</strong> ${company}</p>` : ''}
        <hr />
        <p><strong>Message:</strong></p>
        <p>${message?.replace(/\n/g, '<br>')}</p>
        <hr />
        <p style="color: #666; font-size: 12px;">Submitted from Contextory website</p>
      `;
    }

    if (!process.env.RESEND_API_KEY) {
      console.log('Contact form submission (Resend not configured):', { purpose, name, email, company, message });
      return NextResponse.json(
        { success: true, message: 'Form submitted successfully' },
        { status: 200 }
      );
    }

    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);

    const data = await resend.emails.send({
      from: 'Contextory <onboarding@resend.dev>',
      to: [recipientEmail],
      subject,
      html: htmlContent,
    });

    return NextResponse.json(
      { success: true, data },
      { status: 200 }
    );
  } catch (error) {
    console.error('Email sending error:', error);
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    );
  }
}
