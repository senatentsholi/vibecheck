const { createDocument, getDocument, listDocuments } = require('../services/firebaseService');
const { createError } = require('../middleware/errorMiddleware');

async function createTicket(req, res) {
  const { eventId, tierName, price } = req.body;
  if (!eventId) throw createError(400, 'Event id is required', 'TICKET_EVENT_REQUIRED');

  const event = await getDocument('events', eventId);
  if (!event) throw createError(404, 'Event not found', 'EVENT_NOT_FOUND');

  const eventTier = event.tiers?.find((tier) => tier.name === tierName) || event.tiers?.[0] || { name: 'GENERAL', price: 0 };
  const finalTierName = eventTier.name || tierName || 'GENERAL';
  const finalPrice = Number(eventTier.price ?? price ?? 0);

  const ticket = await createDocument('tickets', {
    eventId,
    tierName: finalTierName,
    price: finalPrice,
    userId: req.user.id,
    userName: req.user.name,
    eventTitle: event.title,
    eventDate: event.date,
    eventVenue: event.venue,
    code: `VC-${eventId.slice(0, 4).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
    status: 'confirmed',
  });

  await createDocument('notifications', {
    userId: req.user.id,
    title: 'Ticket confirmed',
    body: `${event.title} ${finalTierName} ticket is ready in your wallet.`,
    read: false,
    type: 'ticket-confirmed',
    ticketId: ticket.id,
  });

  res.status(201).json({ ticket });
}

async function getUserTickets(req, res) {
  if (req.params.id !== req.user.id) {
    throw createError(403, 'You can only view your own tickets', 'TICKET_USER_FORBIDDEN');
  }

  const tickets = await listDocuments('tickets', (query) => query.where('userId', '==', req.params.id));
  tickets.sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0));
  res.json({ tickets });
}

async function downloadTicket(req, res) {
  const ticket = await getDocument('tickets', req.params.id);
  if (!ticket) throw createError(404, 'Ticket not found', 'TICKET_NOT_FOUND');
  if (ticket.userId !== req.user.id) {
    throw createError(403, 'You can only download your own tickets', 'TICKET_USER_FORBIDDEN');
  }

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>VibeCheck Ticket ${ticket.code}</title>
  <style>
    body { margin: 0; background: #0F172A; color: white; font-family: Arial, sans-serif; }
    .ticket { max-width: 520px; margin: 32px auto; border: 1px solid #334155; border-radius: 24px; padding: 28px; background: #1E293B; }
    .badge { color: #22C55E; font-weight: 800; text-transform: uppercase; }
    h1 { margin: 12px 0; }
    .tier { display: inline-block; margin: 8px 0 14px; padding: 8px 12px; border-radius: 999px; background: #334155; font-weight: 900; }
    .code { margin-top: 20px; padding: 18px; border-radius: 16px; background: white; color: #0F172A; font-weight: 900; letter-spacing: 2px; text-align: center; }
    .meta { color: #94A3B8; line-height: 1.6; }
  </style>
</head>
<body>
  <main class="ticket">
    <div class="badge">Confirmed digital ticket</div>
    <h1>${ticket.eventTitle || 'VibeCheck Event'}</h1>
    <div class="tier">${ticket.tierName || 'GENERAL'} - M${Number(ticket.price || 0).toFixed(0)}</div>
    <p class="meta">${ticket.eventDate || ''}<br />${ticket.eventVenue || ''}<br />Guest: ${ticket.userName || 'Guest'}</p>
    <div class="code">${ticket.code}</div>
  </main>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Disposition', `attachment; filename="vibecheck-${ticket.code}.html"`);
  res.send(html);
}

module.exports = { createTicket, getUserTickets, downloadTicket };
