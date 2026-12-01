import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  appointmentApi,
  billApi,
  doctorApi,
  patientApi,
} from '../api/hmsApi';
import StatusAlert from '../components/StatusAlert';

export default function Dashboard() {
  const [counts, setCounts] = useState({
    patients: 0,
    doctors: 0,
    appointments: 0,
    bills: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [recentBills, setRecentBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      try {
        const [patients, doctors, appointments, bills] = await Promise.all([
          patientApi.getAll(),
          doctorApi.getAll(),
          appointmentApi.getAll(),
          billApi.getAll(),
        ]);

        if (!active) return;

        setCounts({
          patients: patients.length,
          doctors: doctors.length,
          appointments: appointments.length,
          bills: bills.length,
        });
        setRecentAppointments(appointments.slice(-5).reverse());
        setRecentBills(bills.slice(-5).reverse());
      } catch (err) {
        if (!active) return;
        setAlert({
          type: 'error',
          message:
            err?.message ||
            'Unable to reach backend at http://localhost:8081. Make sure Spring Boot is running.',
        });
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const summaryCards = [
    {
      label: 'Total Patients',
      value: counts.patients,
      to: '/patients',
      linkText: 'Manage Patients',
      icon: 'P',
      colorClass: 'teal',
    },
    {
      label: 'Total Doctors',
      value: counts.doctors,
      to: '/doctors',
      linkText: 'Manage Doctors',
      icon: 'D',
      colorClass: 'blue',
    },
    {
      label: 'Appointments',
      value: counts.appointments,
      to: '/appointments',
      linkText: 'View Appointments',
      icon: 'A',
      colorClass: 'amber',
    },
    {
      label: 'Total Bills',
      value: counts.bills,
      to: '/bills',
      linkText: 'Manage Bills',
      icon: '$',
      colorClass: 'green',
    },
  ];

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hospital Dashboard</h1>
          <p className="page-subtitle">
            Overview of patients, doctors, scheduled appointments, and billing
            records
          </p>
        </div>
      </div>

      <StatusAlert alert={alert} onClose={() => setAlert(null)} />

      <div className="stats-grid">
        {summaryCards.map((card) => (
          <div className="stat-card" key={card.label}>
            <div className="stat-top">
              <span className="stat-label">{card.label}</span>
              <span className={`stat-icon ${card.colorClass}`}>{card.icon}</span>
            </div>
            <div className="stat-value">
              {loading ? '...' : card.value}
            </div>
            <Link to={card.to} className="stat-link">
              {card.linkText} &rarr;
            </Link>
          </div>
        ))}
      </div>

      <div className="dashboard-panels">
        <div className="card">
          <div className="card-title">
            <span>Recent Appointments</span>
            <Link to="/appointments" className="stat-link">
              See all
            </Link>
          </div>
          {loading ? (
            <p className="empty-state">Loading appointments...</p>
          ) : recentAppointments.length === 0 ? (
            <p className="empty-state">No appointments scheduled yet.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>{appt.patiant?.name || 'N/A'}</td>
                      <td>{appt.doctor?.name || 'N/A'}</td>
                      <td>
                        {appt.date ? String(appt.date).slice(0, 10) : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-title">
            <span>Recent Bills</span>
            <Link to="/bills" className="stat-link">
              See all
            </Link>
          </div>
          {loading ? (
            <p className="empty-state">Loading bills...</p>
          ) : recentBills.length === 0 ? (
            <p className="empty-state">No bills recorded yet.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBills.map((bill) => (
                    <tr key={bill.id}>
                      <td>{bill.patiant?.name || 'N/A'}</td>
                      <td>{Number(bill.amount ?? 0).toFixed(2)}</td>
                      <td>
                        <span
                          className={`badge ${
                            bill.status?.toLowerCase() === 'paid'
                              ? 'badge-paid'
                              : bill.status?.toLowerCase() === 'pending'
                                ? 'badge-pending'
                                : bill.status?.toLowerCase() === 'cancelled'
                                  ? 'badge-cancelled'
                                  : 'badge-default'
                          }`}
                        >
                          {bill.status || 'Unknown'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
