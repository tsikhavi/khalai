import {NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';

// No I, L, O, 0 or 1, so the number is easy to read out and type.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function makeInvoiceNumber() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `KS-${new Date().getFullYear()}-${code}`;
}

const str = (v: unknown, max: number) =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';

export async function POST(req: Request) {
  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({error: 'Invalid request.'}, {status: 400});
  }

  // Honeypot field: bots fill it, people never see it.
  if (str(raw.website_url, 200)) {
    return NextResponse.json({error: 'Invalid request.'}, {status: 400});
  }

  const budget = Number(raw.budget);
  const data = {
    name: str(raw.name, 120),
    email: str(raw.email, 200),
    organisation: str(raw.organisation, 160),
    phone: str(raw.phone, 40),
    title: str(raw.title, 160),
    state: str(raw.state, 60),
    engagement: str(raw.engagement, 60),
    description: str(raw.description, 4000),
    link: str(raw.link, 300),
    budget: Number.isFinite(budget) && budget > 0 ? budget : null,
    currency: raw.currency === 'USD' ? 'USD' : 'KES',
    deadline: str(raw.deadline, 10),
  };

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
  if (
    !data.name ||
    !data.title ||
    !data.description ||
    !emailOk ||
    raw.consent !== true
  ) {
    return NextResponse.json(
      {error: 'Please fill in the required fields.'},
      {status: 400}
    );
  }

  // Read at request time, never at import time, so the build does not need it.
  const apiUrl = process.env.API_URL;
  if (!apiUrl) {
    return NextResponse.json(
      {error: 'Submissions are not available right now.'},
      {status: 500}
    );
  }

  const invoiceNumber = makeInvoiceNumber();

  try {
    // Your backend must store the record and treat invoiceNumber as unique.
    const res = await fetch(`${apiUrl}/api/outsource/projects`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({...data, invoiceNumber}),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Backend responded ${res.status}`);
  } catch {
    // Never hand out an invoice number for a project that was not saved.
    return NextResponse.json(
      {
        error:
          'We could not save your project. Try again, or use the contact page.',
      },
      {status: 502}
    );
  }

  return NextResponse.json({invoiceNumber});
}
