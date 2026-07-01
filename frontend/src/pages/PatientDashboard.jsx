import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';
import './Dashboard.css';

function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAppointments(); }, []);

  async function fetchAppointments() {
    try {
      const { data } = await API.get('/api/appointments/my');
      setAppointments(data);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id) {
    try {
      await API.put(`/api/appointments/cancel/${id}`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  }

  const statusColor = {
    pending: '#f59e0b',
    confirmed: '#10b981',
    completed: '#6b7280',
    cancelled: '#ef4444',
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Appointments</h1>
        <p>Welcome back, {user?.name}</p>
      </div>

      {loading ? <Spinner /> : (
        <div className="appointments-list">
          {appointments.length === 0 ? (
            <div className="empty-state">
              <p>No appointments yet.</p>
              <a href="/doctors">Find a Doctor →</a>
            </div>
          ) : (
            appointments.map(apt => (
              <div key={apt._id} className="appointment-card">
                <div className="apt-info">
                  <h3>Dr. {apt.doctorId?.userId?.name}</h3>
                  <p>{apt.doctorId?.specialization}</p>
                  <p>📅 {apt.date} at {apt.time}</p>
                  {apt.problem && <p>🩺 {apt.problem}</p>}
                  <p>💰 ₹{apt.fee}</p>
                </div>
                <div className="apt-actions">
                  <span className="apt-status"
                    style={{ color: statusColor[apt.status] }}>
                    ● {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                  </span>
                  {apt.status === 'pending' && (
                    <button className="cancel-btn"
                      onClick={() => handleCancel(apt._id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
export default PatientDashboard;