import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok && data.hubs) {
          setHubs(data.hubs);
          const operationalHub = data.hubs.find((h) => h.isOperational);
          if (operationalHub) {
            setOriginHubId(operationalHub._id);
          }
        }
      } catch (err) {
        console.error('Failed to load hubs:', err);
      }
    };
    fetchHubs();
  }, []);

  // Derived value during render (not stored in separate state)
  const numericWeight = parseFloat(weightKg) || 0;
  const estimatedCharge = Math.round(
    (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>Book a Parcel</h2>
        {error && <p className="error-text">{error}</p>}
        {bookedTrackingId && (
          <p className="success-text">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label>Origin Hub</label>
          <select
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
          >
            <option value="">-- Select Hub --</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} ({hub.city}) {!hub.isOperational ? '[Non-Operational]' : ''}
              </option>
            ))}
          </select>

          <label>Destination City</label>
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Mumbai"
            required
          />

          <label>Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />

          <label>Service Type</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x)</option>
          </select>

          <div className="estimate-box">
            Estimated charge: <strong>₹{estimatedCharge}</strong>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
