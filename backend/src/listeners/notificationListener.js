const parcelEvents = require('../events/parcelEvents');

function registerNotificationListener() {
  parcelEvents.on('parcel-booked', (parcel) => {
    setTimeout(() => {
      console.log(`[NOTIFY] SMS sent for trackingId=${parcel.trackingId} to ${parcel.destinationCity}`);
    }, 2000);
  });
}

module.exports = registerNotificationListener;
