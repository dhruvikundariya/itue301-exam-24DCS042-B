import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client.js';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { logout } = useAuth();
  const location = useLocation();
  const [parcels, setParcels] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/parcels/my');
      setParcels(data.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      if (requestError.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => { loadParcels(); }, [loadParcels]);

  const filteredParcels = useMemo(
    () => filter === 'all' ? parcels : parcels.filter((parcel) => parcel.status === filter),
    [filter, parcels]
  );

  async function cancelParcel(parcelId) {
    setError('');
    try {
      const { data } = await api.patch(`/parcels/${parcelId}/cancel`);
      setParcels((current) => current.map((parcel) => parcel._id === parcelId ? data.data : parcel));
      setNotice('Parcel cancelled.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading page-heading-row">
        <div>
          <span className="eyebrow">YOUR DELIVERIES</span>
          <h1>My parcels</h1>
          <p>Every parcel, with its latest status in one place.</p>
        </div>
        <Link className="button button-primary" to="/book">Book a parcel <span aria-hidden="true">→</span></Link>
      </div>
      {notice && <p className="success-banner" role="status">{notice}<button type="button" aria-label="Dismiss" onClick={() => setNotice('')}>×</button></p>}
      <div className="toolbar">
        <label className="filter-label">Filter by status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            {FILTERS.map((status) => <option key={status} value={status}>{status === 'all' ? 'All statuses' : status.replaceAll('-', ' ')}</option>)}
          </select>
        </label>
        <span className="muted">{filteredParcels.length} {filteredParcels.length === 1 ? 'parcel' : 'parcels'}</span>
      </div>
      {error && <div className="error-banner" role="alert"><span>{error}</span><button className="text-button" onClick={loadParcels}>Try again</button></div>}
      {loading ? <div className="state-card"><span className="spinner" />Loading your parcels…</div>
        : filteredParcels.length ? (
          <div className="parcel-grid">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={parcel.status === 'booked' ? () => cancelParcel(parcel._id) : undefined}
              />
            ))}
          </div>
        ) : <div className="state-card"><span className="empty-icon">↗</span><strong>{filter === 'all' ? 'No parcels yet' : `No ${filter.replaceAll('-', ' ')} parcels`}</strong><span>{filter === 'all' ? 'Your bookings will appear here.' : 'Try another status filter.'}</span></div>}
    </main>
  );
}
