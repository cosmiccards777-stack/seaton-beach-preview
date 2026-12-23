/**
 * Cloudflare Pages Function: /api/enquiry
 * Sends live Seaton Beach Developments Ltd website enquiries
 * via Resend API directly to mikew@seatonbeach.co.uk.
 *
 * Required Cloudflare Pages Secret:
 *   RESEND_API_KEY   (re_...)
 * Optional Cloudflare Pages Variables:
 *   RESEND_FROM      (defaults to "Seaton Beach Enquiries <enquiries@seatonbeach.uk>")
 *   LEAD_RECIPIENTS  (defaults to "mikew@seatonbeach.co.uk")
 */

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

export async function onRequestGet({ env }) {
  return new Response(
    JSON.stringify({
      ok: true,
      configured: Boolean((env.RESEND_API_KEY || '').trim()),
    }),
    { status: 200, headers: JSON_HEADERS }
  );
}

export async function onRequestPost({ request, env }) {
  const apiKey = (env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: 'RESEND_API_KEY is not configured in Cloudflare Pages Settings yet.',
        unconfigured: true,
      }),
      { status: 503, headers: JSON_HEADERS }
    );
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

  // Silent honeypot check for spam bots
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
    'next-scheme': 'Next Scheme — Seaton Seafront Early Interest',
    consultancy: 'Passivhaus Consultancy',
    'webco-house': 'Webco House (WR15 8ZJ) Early Interest',
    land: 'Beachfront Land / Development Site Opportunity',
    general: 'General / Press Enquiry',
  };
  const topicTitle = topicLabels[topic] || topic;

  const from = (env.RESEND_FROM || 'Seaton Beach Enquiries <enquiries@seatonbeach.uk>').trim();
  const recipients = (env.LEAD_RECIPIENTS || 'mikew@seatonbeach.co.uk')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const html = `
    <div style="font-family:Georgia,serif;color:#161614;max-width:620px;margin:0 auto;padding:24px;border:1px solid #E5E0D5;background:#FAF8F4;">
      <p style="font-family:monospace;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#8C6A3F;margin:0 0 8px;">Seaton Beach Developments Ltd · seatonbeach.uk</p>
      <h2 style="margin:0 0 18px;font-weight:400;font-size:26px;">New Enquiry: ${esc(topicTitle)}</h2>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:14px;">
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;width:140px;">Name</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;"><strong>${esc(name)}</strong></td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Email</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${esc(phone || 'Not provided')}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Postcode</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${esc(postcode || 'Not provided')}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Viewing / Open Day</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${openday ? 'Yes — requested' : 'No'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;color:#5C5952;">Page</td><td style="padding:8px 0;border-bottom:1px solid #E5E0D5;">${esc(pageUrl)}</td></tr>
      </table>
      <div style="margin-top:20px;padding:16px;background:#FFFFFF;border:1px solid #E5E0D5;font-family:sans-serif;font-size:14px;line-height:1.6;white-space:pre-wrap;">${esc(message)}</div>
    </div>
  `;

  try {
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
        subject: `[Seaton Beach] ${topicTitle} — ${name}`,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(JSON.stringify({ error: 'Email dispatch failed', detail: errText }), {
        status: 502,
        headers: JSON_HEADERS,
      });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Unexpected dispatch error', detail: String(err) }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
}
