import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';
import './Dashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    try {
      const [statsRes, doctorsRes, aptsRes] = await Promise.all([
        API.get('/api/admin/stats'),
        API.get('/api/admin/doctors'),
        API.get('/api/admin/appointments'),
      ]);
      setStats(statsRes.data);
      setDoctors(doctorsRes.data);
      setAppointments(aptsRes.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id, approve) {
    try {
      await API.put(`/api/admin/doctors/${id}/approve`, { isApproved: approve });
      toast.success(approve ? 'Doctor approved' : 'Doctor rejected');
      fetchData();
    } catch (err) {
      toast.error('Failed');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
      </div>

      <div className="tabs">
        {['stats', 'doctors', 'appointments'].map(t => (
          <button key={t} className={tab === t ? 'tab active' : 'tab'}
            onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'stats' && stats && (
        <div className="stats-grid">
          {[
            { label: 'Total Patients', value: stats.totalPatients, color: '#2563eb' },
            { label: 'Active Doctors', value: stats.totalDoctors, color: '#10b981' },
            { label: 'Total Appointments', value: stats.totalAppointments, color: '#f59e0b' },
            { label: 'Pending Approvals', value: stats.pendingDoctors, color: '#ef4444' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ borderTop: `4px solid ${s.color}` }}>
              <h2 style={{ color: s.color }}>{s.value}</h2>
              <p>{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'doctors' && (
        <div className="appointments-list">
          {doctors.map(doc => (
            <div key={doc._id} className="appointment-card">
              <div className="apt-info">
                <h3>{doc.userId?.name}</h3>
                <p>{doc.specialization} | {doc.city}</p>
                <p>{doc.userId?.email}</p>
              </div>
              <div className="apt-actions">
                <span className={`apt-status ${doc.isApproved ? 'approved' : 'pending'}`}>
                  {doc.isApproved ? '✓ Approved' : '⏳ Pending'}
                </span>
                {!doc.isApproved && (
                  <button className="confirm-btn"
                    onClick={() => handleApprove(doc._id, true)}>
                    Approve
                  </button>
                )}
                {doc.isApproved && (
                  <button className="cancel-btn"
                    onClick={() => handleApprove(doc._id, false)}>
                    Revoke
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'appointments' && (
        <div className="appointments-list">
          {appointments.map(apt => (
            <div key={apt._id} className="appointment-card">
              <div className="apt-info">
                <h3>{apt.patientId?.name} → Dr. {apt.doctorId?.userId?.name}</h3>
                <p>📅 {apt.date} at {apt.time}</p>
                <p>Status: {apt.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default AdminDashboard;