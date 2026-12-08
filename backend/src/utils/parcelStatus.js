const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function nextParcelStatus(status) {
  const currentIndex = STATUS_FLOW.indexOf(status);
  return currentIndex >= 0 ? STATUS_FLOW[currentIndex + 1] || null : null;
}

module.exports = { STATUS_FLOW, nextParcelStatus };
