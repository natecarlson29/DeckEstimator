import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

interface RequestBody {
  tenantSlug: string
  contact: { name: string; email: string; phone: string }
  address: { formatted: string; coordinates: [number, number] }
  polygon: object
  measurements: {
    edges: { midpoint: [number, number]; lengthFt: number }[]
    areaSqFt: number
  }
  options: { material: string; railing: string; deckHeight: string }
}

// Tenant email mapping (loaded from config in production)
const tenantEmails: Record<string, string> = {
  'acme-decks': 'quotes@acmedecks.com',
}

export default async function handler(req: { body: RequestBody }) {
  try {
    const body = req.body as RequestBody

    const toEmail = tenantEmails[body.tenantSlug]
    if (!toEmail) {
      return { status: 400, body: JSON.stringify({ error: 'Unknown tenant' }) }
    }

    const edgeList = body.measurements.edges
      .map((e, i) => `Side ${i + 1}: ${e.lengthFt} ft`)
      .join('\n')

    const [lng, lat] = body.address.coordinates

    const htmlBody = `
      <h2>New Deck Estimate Request</h2>
      <h3>Contact Information</h3>
      <ul>
        <li><strong>Name:</strong> ${body.contact.name}</li>
        <li><strong>Email:</strong> ${body.contact.email}</li>
        ${body.contact.phone ? `<li><strong>Phone:</strong> ${body.contact.phone}</li>` : ''}
      </ul>
      <h3>Property</h3>
      <p>${body.address.formatted}</p>
      <h3>Deck Dimensions</h3>
      <p><strong>Total Area:</strong> ${body.measurements.areaSqFt.toLocaleString()} sq ft</p>
      <pre>${edgeList}</pre>
      <h3>Specifications</h3>
      <ul>
        <li><strong>Material:</strong> ${body.options.material}</li>
        <li><strong>Railing:</strong> ${body.options.railing}</li>
        <li><strong>Deck Height:</strong> ${body.options.deckHeight}</li>
      </ul>
      <h3>Location</h3>
      <p>
        <a href="https://www.google.com/maps?q=${lat},${lng}">View on Google Maps</a>
      </p>
    `

    await resend.emails.send({
      from: 'Deck Estimator <noreply@deckestimator.com>',
      to: toEmail,
      subject: `New Deck Estimate from ${body.contact.name}`,
      html: htmlBody,
    })

    return { status: 200, body: JSON.stringify({ success: true }) }
  } catch (error) {
    console.error('Submit error:', error)
    return { status: 500, body: JSON.stringify({ error: 'Failed to send email' }) }
  }
}
