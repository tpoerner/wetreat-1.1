import React, { useEffect, useState } from 'react';

function Admin({ API_BASE }) {
  const [bundles, setBundles] = useState([]);

  const fetchBundles = async () => {
    const res = await fetch(`${API_BASE}/api/intake`);
    const data = await res.json();
    setBundles(data);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    await fetch(`${API_BASE}/api/intake/${id}`, { method: 'DELETE' });
    fetchBundles();
  };

  useEffect(() => { fetchBundles(); }, []);

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>ID</th>
            <th>Timestamp</th>
            <th>Patient Name</th>
            <th>Patient ID</th>
            <th>Referring Physician</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bundles.map(b => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.timestamp}</td>
              <td>{b.patientName}</td>
              <td>{b.patientID}</td>
              <td>{b.referringPhysician}</td>
              <td>
                <button onClick={() => alert(JSON.stringify(b, null, 2))}>View</button>
                <button onClick={() => handleDelete(b.id)} style={{ color: 'red' }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Admin;
