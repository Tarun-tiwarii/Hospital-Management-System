import { useEffect, useState } from 'react';
import { appointmentApi, doctorApi, patientApi } from '../api/hmsApi';
import StatusAlert from '../components/StatusAlert';

const INITIAL_FORM = {
  patiantId: '',
  doctorId: '',
  date: '',
};

function formatDateValue(rawDate) {
  if (!rawDate) return '';
  return String(rawDate).slice(0, 10);
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function fetchAllData(showLoader = true) {
    if (showLoader) setLoading(true);
    try {
      const [apptsData, patientsData, doctorsData] = await Promise.all([
        appointmentApi.getAll(),
        patientApi.getAll(),
        doctorApi.getAll(),
      ]);
      setAppointments(apptsData);
      setPatients(patientsData);
      setDoctors(doctorsData);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to load appointments data.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      appointmentApi.getAll(),
      patientApi.getAll(),
      doctorApi.getAll(),
    ])
      .then(([apptsData, patientsData, doctorsData]) => {
        if (!active) return;
        setAppointments(apptsData);
        setPatients(patientsData);
        setDoctors(doctorsData);
      })
      .catch((err) => {
        if (active) {
          setAlert({
            type: 'error',
            message: err?.message || 'Failed to load appointments data.',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);

    const payload = {
      patiant: { id: Number(form.patiantId) },
      doctor: { id: Number(form.doctorId) },
      date: form.date,
    };

    try {
      if (editingId !== null) {
        const updated = await appointmentApi.update(editingId, payload);
        if (!updated) {
          throw new Error('Failed to update appointment.');
        }
        setAlert({
          type: 'success',
          message: 'Appointment updated successfully.',
        });
      } else {
        const created = await appointmentApi.add(payload);
        if (!created) {
          throw new Error('Failed to schedule appointment.');
        }
        setAlert({
          type: 'success',
          message: 'Appointment scheduled successfully.',
        });
      }
      resetForm();
      await fetchAllData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Could not save appointment.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(appt) {
    setEditingId(appt.id);
    setForm({
      patiantId: appt.patiant?.id ? String(appt.patiant.id) : '',
      doctorId: appt.doctor?.id ? String(appt.doctor.id) : '',
      date: formatDateValue(appt.date),
    });
    setAlert(null);
  }

  async function handleDelete(id) {
    setAlert(null);
    try {
      const message = await appointmentApi.remove(id);
      const isFailure =
        typeof message === 'string' &&
        message.toLowerCase().includes('not present');
      setAlert({
        type: isFailure ? 'error' : 'success',
        message:
          typeof message === 'string' && message.trim()
            ? message
            : 'Appointment deleted successfully.',
      });
      if (editingId === id && !isFailure) {
        resetForm();
      }
      await fetchAllData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to delete appointment.',
      });
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">
            Schedule and manage patient-doctor appointments
          </p>
        </div>
      </div>

      <StatusAlert alert={alert} onClose={() => setAlert(null)} />

      <div className="content-grid">
        <div className="card">
          <h2 className="card-title">
            {editingId !== null
              ? `Edit Appointment #${editingId}`
              : 'Schedule Appointment'}
          </h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="appointment-patiant">Patient</label>
              <select
                id="appointment-patiant"
                name="patiantId"
                className="form-control"
                value={form.patiantId}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} - {p.name} ({p.gender}, {p.age}y)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="appointment-doctor">Doctor</label>
              <select
                id="appointment-doctor"
                name="doctorId"
                className="form-control"
                value={form.doctorId}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Doctor --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    #{d.id} - {d.name} ({d.speciality})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="appointment-date">Appointment Date</label>
              <input
                id="appointment-date"
                name="date"
                type="date"
                className="form-control"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || patients.length === 0 || doctors.length === 0}
              >
                {submitting
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Appointment'
                    : 'Book Appointment'}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-title">
            <span>All Appointments</span>
            <span className="count-pill">{appointments.length} total</span>
          </div>
          {loading ? (
            <p className="empty-state">Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <p className="empty-state">
              No appointments found. Schedule one on the left.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>#{appt.id}</td>
                      <td>{appt.patiant?.name || 'Unassigned'}</td>
                      <td>
                        {appt.doctor?.name
                          ? `${appt.doctor.name}${
                              appt.doctor.speciality
                                ? ` (${appt.doctor.speciality})`
                                : ''
                            }`
                          : 'Unassigned'}
                      </td>
                      <td>{formatDateValue(appt.date) || 'N/A'}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-sm btn-edit"
                            onClick={() => handleEdit(appt)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-delete"
                            onClick={() => handleDelete(appt.id)}
                          >
                            Delete
                          </button>
                        </div>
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
