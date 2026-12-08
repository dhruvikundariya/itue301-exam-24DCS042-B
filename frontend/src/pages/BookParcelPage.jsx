import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client.js';

export default function BookParcelPage() {
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard'
  });
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const estimatedCharge = useMemo(() => {
    const weight = Number(form.weightKg);
    if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) return null;
    const base = 50 + 20 * weight;
    return Math.round(form.serviceType === 'express' ? base * 1.5 : base);
  }, [form.weightKg, form.serviceType]);

  useEffect(() => {
    let active = true;
    api.get('/hubs')
      .then(({ data }) => { if (active) setHubs(data.data.filter((hub) => hub.isOperational)); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoadingHubs(false); });
    return () => { active = false; };
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/parcels', { ...form, weightKg: Number(form.weightKg) });
      navigate('/my-parcels', { state: { notice: 'Your parcel has been booked.' } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell narrow-shell">
      <div className="page-heading">
        <span className="eyebrow">SHIP SOMETHING</span>
        <h1>Book a parcel</h1>
        <p>Tell us where it’s going. We’ll take care of the rest.</p>
      </div>
      <form className="panel form-stack booking-form" onSubmit={handleSubmit}>
        <label>Origin hub
          <select name="originHubId" value={form.originHubId} onChange={updateField} required disabled={loadingHubs}>
            <option value="">{loadingHubs ? 'Loading hubs…' : 'Select an operational hub'}</option>
            {hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}
          </select>
        </label>
        {!loadingHubs && hubs.length === 0 && <p className="inline-note">No operational hubs are available right now.</p>}
        <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={updateField} placeholder="e.g. Ahmedabad" required /></label>
        <div className="form-row">
          <label>Weight (kg)<input name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={updateField} placeholder="0.1–30 kg" required /></label>
          <label>Service type
            <select name="serviceType" value={form.serviceType} onChange={updateField}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>
        </div>
        <div className="estimate-box">
          <div><span className="eyebrow">ESTIMATED CHARGE</span><strong>{estimatedCharge === null ? '—' : `₹${estimatedCharge}`}</strong></div>
          <span>Calculated from your parcel details</span>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary button-wide" disabled={busy || loadingHubs || hubs.length === 0}>
          {busy ? 'Booking parcel…' : 'Confirm booking'}
        </button>
      </form>
    </main>
  );
}
