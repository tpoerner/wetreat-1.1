import React, { useState } from 'react';
import Admin from './Admin';

function App() {
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
  const [view, setView] = useState('form');
  const [patientName, setPatientName] = useState('');
  const [patientID, setPatientID] = useState('');
  const [referringPhysician, setReferringPhysician] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    const payload = { patientName, patientID, referringPhysician, symptoms, medicalHistory };
    try {
      const res = await fetch(`${API_BASE}/api/intake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setMessage('✅ Data submitted successfully');
        setPatientName(''); setPatientID(''); setReferringPhysician('');
        setSymptoms(''); setMedicalHistory('');
      } else {
        setMessage('❌ Submission failed');
      }
    } catch {
      setMessage('❌ Submission error');
    }
    setLoading(false);
  };

  return (
    <div>
      <nav style={{ marginBottom: '20px' }}>
        <button onClick={() => setView('form')}>Patient Intake</button>
        <button onClick={() => setView('admin')}>Admin Dashboard</button>
      </nav>
      {view === 'form' ? (
        <div>
          <h2>Patient Intake Form</h2>
          <form onSubmit={handleSubmit}>
            <input placeholder="Patient Name" value={patientName} onChange={(e) => setPatientName(e.target.value)} required /><br/>
            <input placeholder="Patient ID" value={patientID} onChange={(e) => setPatientID(e.target.value)} required /><br/>
            <input placeholder="Referring Physician" value={referringPhysician} onChange={(e) => setReferringPhysician(e.target.value)} /><br/>
            <textarea placeholder="Symptoms" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} /><br/>
            <textarea placeholder="Medical History" value={medicalHistory} onChange={(e) => setMedicalHistory(e.target.value)} /><br/>
            <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</button>
          </form>
          {message && <p>{message}</p>}
        </div>
      ) : (
        <Admin API_BASE={API_BASE} />
      )}
    </div>
  );
}

export default App;
