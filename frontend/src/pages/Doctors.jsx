import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import DoctorCard from '../components/DoctorCard';
import Spinner from '../components/Spinner';
import './Doctors.css';

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    name: searchParams.get('search') || '',
    specialization: searchParams.get('specialization') || '',
    city: '',
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  async function fetchDoctors() {
    try {
      const params = new URLSearchParams();
      if (filters.name) params.append('name', filters.name);
      if (filters.specialization) params.append('specialization', filters.specialization);
      if (filters.city) params.append('city', filters.city);
      const { data } = await API.get(`/api/doctors?${params}`);
      setDoctors(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    fetchDoctors();
  }

  return (
    <div className="doctors-page">
      <div className="doctors-header">
        <h1>Find Doctors</h1>
        <form className="doctors-filters" onSubmit={handleSearch}>
          <input placeholder="Doctor name"
            value={filters.name}
            onChange={e => setFilters({ ...filters, name: e.target.value })} />
          <input placeholder="Specialization"
            value={filters.specialization}
            onChange={e => setFilters({ ...filters, specialization: e.target.value })} />
          <input placeholder="City"
            value={filters.city}
            onChange={e => setFilters({ ...filters, city: e.target.value })} />
          <button type="submit">Search</button>
        </form>
      </div>

      {loading ? <Spinner /> : (
        <div className="doctors-grid">
          {doctors.length === 0 ? (
            <p className="no-results">No doctors found. Try different filters.</p>
          ) : (
            doctors.map(doc => <DoctorCard key={doc._id} doctor={doc} />)
          )}
        </div>
      )}
    </div>
  );
}
export default Doctors;