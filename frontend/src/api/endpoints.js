import api from './client'

// --- shape transformers: API model -> the field names the pages already use ---
const pad = (n) => String(n).padStart(2, '0')
function mapVisit(v) {
  const dt = new Date(v.scheduled_at)
  return {
    id: `APT-${v.id}`, rawId: v.id, patient: v.patient_name, uhid: v.patient_uhid,
    doctor: v.doctor_name, dept: v.department_name, type: v.visit_type,
    date: `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`,
    time: `${pad(dt.getHours())}:${pad(dt.getMinutes())}`,
    status: v.status, reason: v.reason, diagnosis: v.diagnosis, icd10: v.icd10_code,
  }
}
function mapBill(b) {
  return {
    id: `BILL-${b.id}`, rawId: b.id, patient: b.patient_name, uhid: b.patient_uhid,
    visit: b.visit ? `APT-${b.visit}` : '—', date: (b.created_at || '').slice(0, 10),
    subtotal: Number(b.subtotal), discount: Number(b.discount), tax: Number(b.tax), net: Number(b.net),
    status: b.status, payment: b.payment_status,
    items: (b.details || []).map(d => ({
      service: d.service_name, qty: d.qty, price: Number(d.unit_price),
      total: Number(d.total), by: d.performed_by,
    })),
  }
}

// Each function returns plain data in the same shape the pages already use.
export const endpoints = {
  // --- auth ---
  login: (email, password) => api.post('/auth/login/', { email, password }).then(r => r.data),
  register: (payload) => api.post('/auth/register/', payload).then(r => r.data),

  // --- public catalogue ---
  departments: () => api.get('/departments/').then(r => r.data),
  doctors: (deptId) => api.get('/doctors/', { params: deptId ? { dept: deptId } : {} })
    .then(r => r.data.map(d => ({
      id: d.id, name: d.name, dept: d.department_name, deptId: d.department_id,
      specialization: d.specialization, qualification: d.qualification,
      fee: Number(d.consultation_fee), rating: Number(d.rating), exp: d.experience_years,
      avail: d.availability, availType: d.avail_type, bio: d.bio,
    }))),
  services: () => api.get('/services/').then(r => r.data.map(s => ({
    id: s.id, name: s.name, category: s.category, dept: s.department_name,
    code: s.code_system === 'ROOM' ? `ROOM-${s.code}` : `${s.code_system}-${s.code}`,
    price: Number(s.price), active: s.active,
  }))),
  updateService: (id, patch) => api.patch(`/services/${id}/`, patch).then(r => r.data),

  // --- clinical / billing (auth) ---
  visits: () => api.get('/visits/').then(r => r.data.map(mapVisit)),
  createVisit: (payload) => api.post('/visits/', payload).then(r => r.data),
  setVisitStatus: (id, payload) => api.post(`/visits/${id}/set_status/`, payload).then(r => r.data),

  bills: (payment) => api.get('/bills/', { params: payment && payment !== 'All' ? { payment } : {} })
    .then(r => r.data.map(mapBill)),
  addCharge: (billId, payload) => api.post(`/bills/${billId}/add_charge/`, payload).then(r => mapBill(r.data)),

  // mock payment gateway
  pay: (payload) => api.post('/payments/', payload).then(r => r.data).catch(e => e.response?.data || { ok: false, message: 'Payment failed' }),

  messages: () => api.get('/messages/').then(r => r.data.map(m => ({
    type: m.message_type, desc: m.description, dir: m.direction,
    t: (m.created_at || '').slice(11, 19),
  }))),
  reports: () => api.get('/reports/').then(r => r.data),
}

export const currency = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')

export default endpoints
