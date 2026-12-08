const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS for ${trackingId} to ${customerEmail} (${destinationCity})`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | Notification sent for ${trackingId}`
    );
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});
