const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'gray'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="eyebrow">TRACKING ID</span>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-pill status-${STATUS_COLORS[status] || 'gray'}`}>
          {status.replaceAll('-', ' ')}
        </span>
      </div>
      <div className="parcel-details">
        <div><span>Destination</span><strong>{destinationCity}</strong></div>
        <div><span>Weight</span><strong>{weightKg} kg</strong></div>
        <div><span>Service</span><strong>{serviceType === 'express' ? 'EXPRESS' : 'Standard'}</strong></div>
        <div><span>Charge</span><strong>₹{charge}</strong></div>
      </div>
      {status === 'booked' && onCancel && (
        <button className="button button-outline button-small" type="button" onClick={onCancel}>
          Cancel parcel
        </button>
      )}
    </article>
  );
}
