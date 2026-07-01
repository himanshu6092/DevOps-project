import { useNavigate } from 'react-router-dom';
import './DoctorCard.css';

function DoctorCard({ doctor }) {
  const navigate = useNavigate();
  const user = doctor.userId;

  return (
    <div className="doctor-card" onClick={() => navigate(`/doctors/${doctor._id}`)}>
      <div className="doctor-avatar">
        {user?.name?.charAt(0).toUpperCase()}
      </div>
      <div className="doctor-info">
        <h3>Dr. {user?.name}</h3>
        <p className="doctor-spec">{doctor.specialization}</p>
        <p className="doctor-city">📍 {doctor.city}</p>
        {doctor.hospital && <p className="doctor-hospital">🏥 {doctor.hospital}</p>}
        <div className="doctor-meta">
          <span>⭐ {doctor.rating || 'New'}</span>
          <span>{doctor.experience} yrs exp</span>
          <span className="doctor-fee">₹{doctor.fee}</span>
        </div>
      </div>
    </div>
  );
}
export default DoctorCard;