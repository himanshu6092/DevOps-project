import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';
import './Dashboard.css';

function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileExists, setProfileExists] = useState(true);
  const [profile, setProfile] = useState({
    specialization: '', experience: '', fee: '', city: '', hospital: '', bio: ''
  });
  const [slots, setSlots] = useState([{ date: '', time: '' }]);
  const [tab, setTab] = useState('appointments');

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    try {
      const { data } = await API.get('/api/doctors/my/appointments');
      setAppointments(data);
    } catch (err) {
      if (err.response?.status === 404) setProfileExists(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleProfileSetup(e) {
    e.preventDefault();
    try {
      await API.post('/api/doctors/profile', profile);
      toast.success('Profile created!');
      setProfileExists(true);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  }

  async function handleAddSlots(e) {
    e.preventDefault();
    try {
      await API.post('/api/doctors/slots', { slots });
      toast.success('Slots added!');
      setSlots([{ date: '', time: '' }]);
    } catch (err) {
      toast.error('Failed to add slots');
    }
  }

  async function handleStatusUpdate(id, status) {
    try {
      await API.put(`/api/appointments/status/${id}`, { status });
      toast.success('Status updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  }

  if (loading) return <Spinner />;

  if (!profileExists) return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Setup Your Profile</h1>
        <p>Complete your profile to start accepting appointments</p>
      </div>
      <form className="profile-form" onSubmit={handleProfileSetup}>
        {['specialization', 'experience', 'fee', 'city', 'hospital'].map(field => (
          <div className="form-group" key={field}>
            <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input type={['experience', 'fee'].includes(field) ? 'number' : 'text'}
              placeholder={`Enter ${field}`}
              value={profile[field]}
              onChange={e => setProfile({ ...profile, [field]: e.target.value })}
              required={field !== 'hospital'} />
          </div>
        ))}
        <div className="form-group">
          <label>Bio</label>
          <textarea placeholder="Tell patients about yourself"
            value={profile.bio}
            onChange={e => setProfile({ ...profile, bio: e.target.value })} />
        </div>
        <button type="submit" className="auth-btn">Create Profile</button>
      </form>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Doctor Dashboard</h1>
        <p>Welcome, Dr. {user?.name}</p>
      </div>

      <div className="tabs">
        <button className={tab === 'appointments' ? 'tab active' : 'tab'}
          onClick={() => setTab('appointments')}>Appointments</button>
        <button className={tab === 'slots' ? 'tab active' : 'tab'}
          onClick={() => setTab('slots')}>Add Slots</button>
      </div>

      {tab === 'appointments' && (
        <div className="appointments-list">
          {appointments.length === 0 ? (
            <p className="empty-state">No appointments yet.</p>
          ) : appointments.map(apt => (
            <div key={apt._id} className="appointment-card">
              <div className="apt-info">
                <h3>{apt.patientId?.name}</h3>
                <p>📅 {apt.date} at {apt.time}</p>
                {apt.problem && <p>🩺 {apt.problem}</p>}
              </div>
              <div className="apt-actions">
                <span className="apt-status">{apt.status}</span>
                {apt.status === 'pending' && (
                  <button className="confirm-btn"
                    onClick={() => handleStatusUpdate(apt._id, 'confirmed')}>
                    Confirm
                  </button>
                )}
                {apt.status === 'confirmed' && (
                  <button className="complete-btn"
                    onClick={() => handleStatusUpdate(apt._id, 'completed')}>
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'slots' && (
        <form className="slots-form" onSubmit={handleAddSlots}>
          {slots.map((slot, i) => (
            <div key={i} className="slot-row">
              <input type="date" value={slot.date}
                onChange={e => {
                  const updated = [...slots];
                  updated[i].date = e.target.value;
                  setSlots(updated);
                }} required />
              <input type="text" placeholder="e.g. 10:00 AM"
                value={slot.time}
                onChange={e => {
                  const updated = [...slots];
                  updated[i].time = e.target.value;
                  setSlots(updated);
                }} required />
            </div>
          ))}
          <button type="button" className="add-slot-btn"
            onClick={() => setSlots([...slots, { date: '', time: '' }])}>
            + Add Another Slot
          </button>
          <button type="submit" className="auth-btn">Save Slots</button>
        </form>
      )}
    </div>
  );
}
export default DoctorDashboard;