import { useEffect, useState } from 'react';
import { doctorApi } from '../api/hmsApi';
import StatusAlert from '../components/StatusAlert';

const INITIAL_FORM = {
  name: '',
  speciality: '',
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function fetchDoctors(showLoader = true) {
    if (showLoader) setLoading(true);
    try {
      const data = await doctorApi.getAll();
      setDoctors(data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to load doctors.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    doctorApi
      .getAll()
      .then((data) => {
        if (active) setDoctors(data);
      })
      .catch((err) => {
        if (active) {
          setAlert({
            type: 'error',
            message: err?.message || 'Failed to load doctors.',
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
      name: form.name.trim(),
      speciality: form.speciality.trim(),
    };

    try {
      if (editingId !== null) {
        const updated = await doctorApi.update(editingId, payload);
        if (!updated) {
          throw new Error('Failed to update doctor.');
        }
        setAlert({ type: 'success', message: 'Doctor updated successfully.' });
      } else {
        const created = await doctorApi.add(payload);
        if (!created) {
          throw new Error('Failed to add doctor.');
        }
        setAlert({ type: 'success', message: 'Doctor added successfully.' });
      }
      resetForm();
      await fetchDoctors();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Could not save doctor.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(doctor) {
    setEditingId(doctor.id);
    setForm({
      name: doctor.name ?? '',
      speciality: doctor.speciality ?? '',
    });
    setAlert(null);
  }

  async function handleDelete(id) {
    setAlert(null);
    try {
      const message = await doctorApi.remove(id);
      const isFailure =
        typeof message === 'string' &&
        message.toLowerCase().includes('not');
      setAlert({
        type: isFailure ? 'error' : 'success',
        message:
          typeof message === 'string' && message.trim()
            ? isFailure
              ? `${message} (doctor may be linked to an appointment).`
              : message
            : 'Doctor deleted successfully.',
      });
      if (editingId === id && !isFailure) {
        resetForm();
      }
      await fetchDoctors();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to delete doctor.',
      });
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctors</h1>
          <p className="page-subtitle">
            Manage medical staff profiles and specialities
          </p>
        </div>
      </div>

      <StatusAlert alert={alert} onClose={() => setAlert(null)} />

      <div className="content-grid">
        <div className="card">
          <h2 className="card-title">
            {editingId !== null ? `Edit Doctor #${editingId}` : 'Add Doctor'}
          </h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor-name">Doctor Name</label>
              <input
                id="doctor-name"
                name="name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Dr. Sarah Smith"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="doctor-speciality">Speciality</label>
              <input
                id="doctor-speciality"
                name="speciality"
                type="text"
                className="form-control"
                value={form.speciality}
                onChange={handleChange}
                placeholder="e.g. Cardiology"
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Doctor'
                    : 'Add Doctor'}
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
            <span>All Doctors</span>
            <span className="count-pill">{doctors.length} total</span>
          </div>
          {loading ? (
            <p className="empty-state">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="empty-state">No doctors found. Add one to get started.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Speciality</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doctor) => (
                    <tr key={doctor.id}>
                      <td>#{doctor.id}</td>
                      <td>{doctor.name}</td>
                      <td>{doctor.speciality}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-sm btn-edit"
                            onClick={() => handleEdit(doctor)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-delete"
                            onClick={() => handleDelete(doctor.id)}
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
