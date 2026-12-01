import { useEffect, useState } from 'react';
import { billApi, patientApi } from '../api/hmsApi';
import StatusAlert from '../components/StatusAlert';

const INITIAL_FORM = {
  patiantId: '',
  amount: '',
  status: 'Pending',
};

function getStatusBadgeClass(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'paid') return 'badge-paid';
  if (normalized === 'pending') return 'badge-pending';
  if (normalized === 'cancelled') return 'badge-cancelled';
  return 'badge-default';
}

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function fetchAllData(showLoader = true) {
    if (showLoader) setLoading(true);
    try {
      const [billsData, patientsData] = await Promise.all([
        billApi.getAll(),
        patientApi.getAll(),
      ]);
      setBills(billsData);
      setPatients(patientsData);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to load billing records.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([billApi.getAll(), patientApi.getAll()])
      .then(([billsData, patientsData]) => {
        if (!active) return;
        setBills(billsData);
        setPatients(patientsData);
      })
      .catch((err) => {
        if (active) {
          setAlert({
            type: 'error',
            message: err?.message || 'Failed to load billing records.',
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
      amount: Number(form.amount),
      status: form.status,
    };

    try {
      if (editingId !== null) {
        const updated = await billApi.update(editingId, payload);
        if (!updated) {
          throw new Error('Failed to update bill.');
        }
        setAlert({ type: 'success', message: 'Bill updated successfully.' });
      } else {
        const created = await billApi.add(payload);
        if (!created) {
          throw new Error('Failed to create bill.');
        }
        setAlert({ type: 'success', message: 'Bill added successfully.' });
      }
      resetForm();
      await fetchAllData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Could not save bill.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(bill) {
    setEditingId(bill.id);
    setForm({
      patiantId: bill.patiant?.id ? String(bill.patiant.id) : '',
      amount:
        bill.amount !== undefined && bill.amount !== null
          ? String(bill.amount)
          : '',
      status: bill.status ?? 'Pending',
    });
    setAlert(null);
  }

  async function handleDelete(id) {
    setAlert(null);
    try {
      const message = await billApi.remove(id);
      const isFailure =
        typeof message === 'string' &&
        message.toLowerCase().includes('not');
      setAlert({
        type: isFailure ? 'error' : 'success',
        message:
          typeof message === 'string' && message.trim()
            ? message
            : 'Bill deleted successfully.',
      });
      if (editingId === id && !isFailure) {
        resetForm();
      }
      await fetchAllData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err?.message || 'Failed to delete bill.',
      });
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bills</h1>
          <p className="page-subtitle">
            Create and track patient invoices and payment status
          </p>
        </div>
      </div>

      <StatusAlert alert={alert} onClose={() => setAlert(null)} />

      <div className="content-grid">
        <div className="card">
          <h2 className="card-title">
            {editingId !== null ? `Edit Bill #${editingId}` : 'Create Bill'}
          </h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="bill-patiant">Patient</label>
              <select
                id="bill-patiant"
                name="patiantId"
                className="form-control"
                value={form.patiantId}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} - {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="bill-amount">Amount</label>
              <input
                id="bill-amount"
                name="amount"
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                value={form.amount}
                onChange={handleChange}
                placeholder="e.g. 1500.00"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="bill-status">Status</label>
              <select
                id="bill-status"
                name="status"
                className="form-control"
                value={form.status}
                onChange={handleChange}
                required
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || patients.length === 0}
              >
                {submitting
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Bill'
                    : 'Add Bill'}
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
            <span>All Bills</span>
            <span className="count-pill">{bills.length} total</span>
          </div>
          {loading ? (
            <p className="empty-state">Loading bills...</p>
          ) : bills.length === 0 ? (
            <p className="empty-state">No bills found. Create one to get started.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.map((bill) => (
                    <tr key={bill.id}>
                      <td>#{bill.id}</td>
                      <td>{bill.patiant?.name || 'Unassigned'}</td>
                      <td>{Number(bill.amount ?? 0).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(bill.status)}`}>
                          {bill.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-sm btn-edit"
                            onClick={() => handleEdit(bill)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-delete"
                            onClick={() => handleDelete(bill.id)}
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
