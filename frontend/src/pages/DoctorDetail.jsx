import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';
import './DoctorDetail.css';

function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [problem, setProblem] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    Promise.all([
      API.get(`/api/doctors/${id}`),
      API.get(`/api/reviews/${id}`)
    ]).then(([docRes, revRes]) => {
      setDoctor(docRes.data);
      setReviews(revRes.data);
    }).finally(() => setLoading(false));
  }, [id]);

  async function handleBooking() {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    if (!selectedSlot) { toast.error('Please select a slot'); return; }
    setBooking(true);
    try {
      await API.post('/api/appointments/book', {
        doctorId: id,
        date: selectedSlot.date,
        time: selectedSlot.time,
        problem,
      });
      toast.success('Appointment booked successfully!');
      navigate('/patient-dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  }

  if (loading) return <Spinner />;
  if (!doctor) return <p>Doctor not found</p>;

  const availableSlots = doctor.slots?.filter(s => !s.isBooked) || [];

  return (
    <div className="doctor-detail">
      <div className="detail-card">
        <div className="detail-avatar">
          {doctor.userId?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="detail-info">
          <h1>Dr. {doctor.userId?.name}</h1>
          <p className="detail-spec">{doctor.specialization}</p>
          <p>📍 {doctor.city} {doctor.hospital && `| 🏥 ${doctor.hospital}`}</p>
          <p>🎓 {doctor.experience} years experience</p>
          <p>💰 Consultation fee: <strong>₹{doctor.fee}</strong></p>
          <p>⭐ {doctor.rating || 'No ratings yet'} ({doctor.totalReviews} reviews)</p>
          {doctor.bio && <p className="detail-bio">{doctor.bio}</p>}
        </div>
      </div>

      {/* Book Appointment */}
      {user?.role === 'patient' && (
        <div className="booking-section">
          <h2>Book Appointment</h2>
          {availableSlots.length === 0 ? (
            <p className="no-slots">No available slots at the moment.</p>
          ) : (
            <>
              <div className="slots-grid">
                {availableSlots.map((slot, i) => (
                  <div key={i}
                    className={`slot ${selectedSlot === slot ? 'selected' : ''}`}
                    onClick={() => setSelectedSlot(slot)}>
                    <p>{slot.date}</p>
                    <p>{slot.time}</p>
                  </div>
                ))}
              </div>
              <textarea
                placeholder="Describe your problem (optional)"
                value={problem}
                onChange={e => setProblem(e.target.value)}
                className="problem-input"
              />
              <button className="book-btn" onClick={handleBooking} disabled={booking}>
                {booking ? 'Booking...' : `Book for ₹${doctor.fee}`}
              </button>
            </>
          )}
        </div>
      )}

      {/* Reviews */}
      <div className="reviews-section">
        <h2>Patient Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          reviews.map(r => (
            <div key={r._id} className="review-card">
              <div className="review-header">
                <span className="review-name">{r.patientId?.name}</span>
                <span className="review-rating">{'⭐'.repeat(r.rating)}</span>
              </div>
              <p>{r.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
export default DoctorDetail;