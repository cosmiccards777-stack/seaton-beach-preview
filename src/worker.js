/**
 * Cloudflare Worker: Seaton Beach Developments Ltd
 * - Canonical 301 redirects (.com, www.seatonbeach.uk, www.seatonbeach.com, .co.uk -> https://seatonbeach.uk)
 * - /api/enquiry live dispatch via Cloudflare native Email Sending (env.EMAIL) with Resend fallback
 * - Static site assets served via env.ASSETS
 */

const CANONICAL_HOST = 'seatonbeach.uk';
const REDIRECT_HOSTS = new Set([
  'www.seatonbeach.uk',
  'seatonbeach.com',
  'www.seatonbeach.com',
  'seatonbeach.co.uk',
  'www.seatonbeach.co.uk',
]);

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function esc(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function handleEnquiry(request, env) {
  if (request.method === 'GET') {
    const hasCloudflareEmail = Boolean(env.EMAIL && typeof env.EMAIL.send === 'function');
    const hasResend = Boolean((env.RESEND_API_KEY || '').trim());
    return new Response(
      JSON.stringify({
        ok: true,
        configured: hasCloudflareEmail || hasResend,
        provider: hasCloudflareEmail ? 'cloudflare-email' : (hasResend ? 'resend' : 'none'),
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (body?.website_hp) {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  }

  const name = String(body?.name || '').trim().slice(0, 120);
  const email = String(body?.email || '').trim().slice(0, 140);
  const phone = String(body?.phone || '').trim().slice(0, 40);
  const postcode = String(body?.postcode || '').trim().toUpperCase().slice(0, 20);
  const topic = String(body?.topic || 'general').trim().slice(0, 60);
  const openday = Boolean(body?.openday);
  const message = String(body?.message || '').trim().slice(0, 3000);
  const pageUrl = String(body?.pageUrl || 'https://seatonbeach.uk/').trim().slice(0, 240);

  if (!name || !email || !message) {
    return new Response(JSON.stringify({ error: 'Name, email, and message are required.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const topicLabels = {
    'old-stables': '9 The Old Stables (£375,000)',
    'next-scheme': 'Next Scheme: Seaton Seafront Early Interest',
    consultancy: 'Passivhaus Consultancy',
    'webco-house': 'Webco House (WR15 8ZJ) Early Interest',
    land: 'Beachfront Land / Development Site Opportunity',
    general: 'General / Press Enquiry',
  };
  const topicTitle = topicLabels[topic] || topic;

  const recipients = (env.LEAD_RECIPIENTS || 'MikeW@seatonbeach.uk')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const subject = `[Seaton Beach] ${topicTitle}: ${name}`;

  const html = `
    <div style="font-family:Georgia,serif;color:#161614;max-width:620px;margin:0 auto;padding:24px;border:1px solid #E5E0D5;background:#FAF8F4;">
      <p style="font-family:monospace;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#8C6A3F;margin:0 0 8px;">Seaton Beach Developments Ltd · seatonbeach.uk</p>
      <h2 style="margin:0 0 18px;font-weight:400;font-size:26px;">New Enquiry: ${esc(topicTitle)}</h2>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:14px;">
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;width:140px;">Name</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;"><strong>${esc(name)}</strong></td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Email</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${esc(phone || 'Not provided')}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Postcode</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${esc(postcode || 'Not provided')}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Viewing / Open Day</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${openday ? 'Yes, requested' : 'No'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Page</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${esc(pageUrl)}</td></tr>
      </table>
      <div style="margin-top:20px;padding:16px;background:#FFFFFF;border:1px solid #E5E0D5;font-family:sans-serif;font-size:14px;line-height:1.6;white-space:pre-wrap;">${esc(message)}</div>
    </div>
  `;

  const text = [
    `Seaton Beach Developments Ltd (seatonbeach.uk)`,
    `New Enquiry: ${topicTitle}`,
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || 'Not provided'}`,
    `Postcode: ${postcode || 'Not provided'}`,
    `Viewing / Open Day: ${openday ? 'Yes, requested' : 'No'}`,
    `Page: ${pageUrl}`,
    '',
    'Message:',
    message,
  ].join('\n');

  // 1. Primary: Cloudflare native Email Sending binding (free plan)
  if (env.EMAIL && typeof env.EMAIL.send === 'function') {
    try {
      const result = await env.EMAIL.send({
        from: { email: 'enquiries@seatonbeach.uk', name: 'Seaton Beach Enquiries' },
        to: recipients.length === 1 ? recipients[0] : recipients,
        replyTo: { email, name },
        subject,
        html,
        text,
      });
      console.log(JSON.stringify({ event: 'enquiry_sent', provider: 'cloudflare-email', topic, messageId: result?.messageId || null }));
      return new Response(JSON.stringify({ ok: true, provider: 'cloudflare-email' }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    } catch (err) {
      console.error(JSON.stringify({ event: 'enquiry_error', provider: 'cloudflare-email', error: String(err) }));
      // Fall through to Resend if configured; otherwise return 502
      if (!(env.RESEND_API_KEY || '').trim()) {
        return new Response(JSON.stringify({ error: 'Email dispatch failed', detail: String(err) }), {
          status: 502,
          headers: JSON_HEADERS,
        });
      }
    }
  }

  // 2. Fallback: Resend API if RESEND_API_KEY is configured
  const apiKey = (env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'Email dispatch is not configured yet.', unconfigured: true }),
      { status: 503, headers: JSON_HEADERS }
    );
  }

  try {
    const from = (env.RESEND_FROM || 'Seaton Beach Enquiries <enquiries@seatonbeach.uk>').trim();
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        reply_to: email,
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(JSON.stringify({ event: 'enquiry_error', provider: 'resend', status: res.status, detail: errText }));
      return new Response(JSON.stringify({ error: 'Email dispatch failed', detail: errText }), {
        status: 502,
        headers: JSON_HEADERS,
      });
    }

    console.log(JSON.stringify({ event: 'enquiry_sent', provider: 'resend', topic }));
    return new Response(JSON.stringify({ ok: true, provider: 'resend' }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch (err) {
    console.error(JSON.stringify({ event: 'enquiry_error', provider: 'resend', error: String(err) }));
    return new Response(JSON.stringify({ error: 'Unexpected dispatch error', detail: String(err) }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    if (host !== CANONICAL_HOST && REDIRECT_HOSTS.has(host)) {
      return Response.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
    }

    if (url.pathname === '/api/enquiry') {
      return handleEnquiry(request, env);
    }

    const assetRes = await env.ASSETS.fetch(request);
    const out = new Response(assetRes.body, assetRes);
    out.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    out.headers.set('Content-Security-Policy', "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; img-src 'self' https: data: blob:; font-src 'self' https: data:; connect-src 'self' https: wss:; frame-src 'self' https:; media-src 'self' https: blob: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'");
    out.headers.set('X-Content-Type-Options', 'nosniff');
    out.headers.set('X-Frame-Options', 'SAMEORIGIN');
    out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    out.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    out.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    return out;
  },
};
