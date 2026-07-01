import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  const specializations = [
    { icon: '🫀', name: 'Cardiologist' },
    { icon: '🧠', name: 'Neurologist' },
    { icon: '🦷', name: 'Dentist' },
    { icon: '👁️', name: 'Ophthalmologist' },
    { icon: '🦴', name: 'Orthopedic' },
    { icon: '🧒', name: 'Pediatrician' },
    { icon: '🩺', name: 'General Physician' },
    { icon: '🧬', name: 'Dermatologist' },
  ];

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Book Doctor Appointments <span>Instantly</span></h1>
          <p>Connect with verified doctors across specializations. Book appointments in minutes, not hours.</p>
          <div className="hero-search">
            <input type="text" placeholder="Search by doctor name or specialization..." id="search-input" />
            <button onClick={() => {
              const q = document.getElementById('search-input').value;
              navigate(`/doctors?search=${q}`);
            }}>Search</button>
          </div>
        </div>
        <div className="hero-image">🏥</div>
      </section>

      {/* Specializations */}
      <section className="specializations">
        <h2>Browse by Specialization</h2>
        <div className="spec-grid">
          {specializations.map(s => (
            <div key={s.name} className="spec-card"
              onClick={() => navigate(`/doctors?specialization=${s.name}`)}>
              <span className="spec-icon">{s.icon}</span>
              <span>{s.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works">
        <h2>How MediBook Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Search Doctors</h3>
            <p>Find doctors by specialization, city, or name</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Book a Slot</h3>
            <p>Choose a convenient date and time slot</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Get Consultation</h3>
            <p>Visit the doctor and get the care you need</p>
          </div>
        </div>
      </section>
    </div>
  );
}
export default Home;