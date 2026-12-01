import { useEffect, useState } from 'react';
import { patientApi } from '../api/hmsApi';
import StatusAlert from '../components/StatusAlert';

const INITIAL_FORM = {
  name: '',
  gender: 'Male',
  age: '',
};

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function fetchPatients(showLoader = true) {
    if (showLoader) setLoading(true);
    try {
      const data = await patientApi.getAll();
      setPatients(data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to load patients.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    patientApi
      .getAll()
      .then((data) => {
        if (active) setPatients(data);
      })
      .catch((err) => {
        if (active) {
          setAlert({
            type: 'error',
            message: err?.message || 'Failed to load patients.',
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
      gender: form.gender,
      age: Number(form.age),
    };

    try {
      if (editingId !== null) {
        const updated = await patientApi.update(editingId, payload);
        if (!updated) {
          throw new Error('Failed to update patient.');
        }
        setAlert({ type: 'success', message: 'Patient updated successfully.' });
      } else {
        const created = await patientApi.add(payload);
        if (!created) {
          throw new Error('Failed to add patient.');
        }
        setAlert({ type: 'success', message: 'Patient added successfully.' });
      }
      resetForm();
      await fetchPatients();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Could not save patient.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(patient) {
    setEditingId(patient.id);
    setForm({
      name: patient.name ?? '',
      gender: patient.gender ?? 'Male',
      age: patient.age !== undefined && patient.age !== null ? String(patient.age) : '',
    });
    setAlert(null);
  }

  async function handleDelete(id) {
    setAlert(null);
    try {
      const message = await patientApi.remove(id);
      const isFailure =
        typeof message === 'string' &&
        message.toLowerCase().includes('not');
      setAlert({
        type: isFailure ? 'error' : 'success',
        message:
          typeof message === 'string' && message.trim()
            ? isFailure
              ? `${message} (patient may be linked to an appointment or bill).`
              : message
            : 'Patient deleted successfully.',
      });
      if (editingId === id && !isFailure) {
        resetForm();
      }
      await fetchPatients();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to delete patient.',
      });
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Patients</h1>
          <p className="page-subtitle">
            Register new patients and manage existing patient records
          </p>
        </div>
      </div>

      <StatusAlert alert={alert} onClose={() => setAlert(null)} />

      <div className="content-grid">
        <div className="card">
          <h2 className="card-title">
            {editingId !== null ? `Edit Patient #${editingId}` : 'Add Patient'}
          </h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="patient-name">Full Name</label>
              <input
                id="patient-name"
                name="name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="patient-gender">Gender</label>
              <select
                id="patient-gender"
                name="gender"
                className="form-control"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="patient-age">Age</label>
              <input
                id="patient-age"
                name="age"
                type="number"
                min="0"
                max="150"
                className="form-control"
                value={form.age}
                onChange={handleChange}
                placeholder="e.g. 34"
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
                    ? 'Update Patient'
                    : 'Add Patient'}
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
            <span>All Patients</span>
            <span className="count-pill">{patients.length} total</span>
          </div>
          {loading ? (
            <p className="empty-state">Loading patients...</p>
          ) : patients.length === 0 ? (
            <p className="empty-state">No patients found. Add one to get started.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Gender</th>
                    <th>Age</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((patient) => (
                    <tr key={patient.id}>
                      <td>#{patient.id}</td>
                      <td>{patient.name}</td>
                      <td>{patient.gender}</td>
                      <td>{patient.age}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-sm btn-edit"
                            onClick={() => handleEdit(patient)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-delete"
                            onClick={() => handleDelete(patient.id)}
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
