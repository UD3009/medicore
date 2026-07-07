// Mock data layer — makes the frontend fully viewable before the backend exists.
// Phase 3 replaces these imports with live API calls of the same shape.

export const departments = [
  { id: 1, slug: 'cardiology', name: 'Cardiology', icon: 'Heart', tagline: 'Heart & vascular care',
    blurb: 'Advanced diagnostics, interventional cardiology, and long-term heart health programs.', doctors: 6, color: '#E27A5A' },
  { id: 2, slug: 'neurology', name: 'Neurology', icon: 'Brain', tagline: 'Brain & nervous system',
    blurb: 'Stroke response, epilepsy management, and comprehensive neurological assessment.', doctors: 4, color: '#157E75' },
  { id: 3, slug: 'orthopedics', name: 'Orthopedics', icon: 'Bone', tagline: 'Bones, joints & movement',
    blurb: 'Joint replacement, sports injury recovery, and spine care with modern rehabilitation.', doctors: 5, color: '#0E5C56' },
  { id: 4, slug: 'pediatrics', name: 'Pediatrics', icon: 'Baby', tagline: 'Care for little ones',
    blurb: 'Gentle, family-centered care from newborn checkups through adolescence.', doctors: 5, color: '#E27A5A' },
  { id: 5, slug: 'ophthalmology', name: 'Ophthalmology', icon: 'Eye', tagline: 'Complete eye care',
    blurb: 'Cataract surgery, retina care, and routine vision screening for all ages.', doctors: 3, color: '#157E75' },
  { id: 6, slug: 'dentistry', name: 'Dentistry', icon: 'Tooth', tagline: 'Smiles, done right',
    blurb: 'Preventive dentistry, orthodontics, and painless restorative procedures.', doctors: 4, color: '#0E5C56' },
  { id: 7, slug: 'general', name: 'General Medicine', icon: 'Stethoscope', tagline: 'Everyday health',
    blurb: 'Your first stop for diagnosis, chronic care, and health maintenance.', doctors: 8, color: '#157E75' },
  { id: 8, slug: 'diagnostics', name: 'Diagnostics & Lab', icon: 'Flask', tagline: 'Tests & imaging',
    blurb: 'Fast, accurate pathology, radiology, and imaging with digital reports.', doctors: 3, color: '#E27A5A' },
]

export const doctors = [
  { id: 1, name: 'Dr. Ananya Rao', dept: 'Cardiology', deptId: 1, specialization: 'Interventional Cardiologist',
    qualification: 'MBBS, MD, DM (Cardiology)', fee: 900, rating: 4.9, exp: 14, avail: 'Available today',
    availType: 'ok', bio: 'Focuses on minimally invasive cardiac procedures and preventive heart care.' },
  { id: 2, name: 'Dr. Vikram Nair', dept: 'Neurology', deptId: 2, specialization: 'Neurologist',
    qualification: 'MBBS, MD, DM (Neurology)', fee: 1100, rating: 4.8, exp: 18, avail: 'Next: Tomorrow',
    availType: 'warn', bio: 'Special interest in stroke management and movement disorders.' },
  { id: 3, name: 'Dr. Meera Iyer', dept: 'Orthopedics', deptId: 3, specialization: 'Orthopedic Surgeon',
    qualification: 'MBBS, MS (Ortho)', fee: 850, rating: 4.7, exp: 11, avail: 'Available today',
    availType: 'ok', bio: 'Joint replacement and sports-injury rehabilitation specialist.' },
  { id: 4, name: 'Dr. Arjun Menon', dept: 'Pediatrics', deptId: 4, specialization: 'Pediatrician',
    qualification: 'MBBS, MD (Pediatrics)', fee: 700, rating: 4.9, exp: 9, avail: 'Available today',
    availType: 'ok', bio: 'Gentle, reassuring care for infants and children.' },
  { id: 5, name: 'Dr. Sara Fernandes', dept: 'Ophthalmology', deptId: 5, specialization: 'Ophthalmologist',
    qualification: 'MBBS, MS (Ophthalmology)', fee: 750, rating: 4.8, exp: 12, avail: 'On call',
    availType: 'warn', bio: 'Cataract and retinal surgery with thousands of successful cases.' },
  { id: 6, name: 'Dr. Rohan Gupta', dept: 'General Medicine', deptId: 7, specialization: 'General Physician',
    qualification: 'MBBS, MD (General Medicine)', fee: 600, rating: 4.6, exp: 8, avail: 'Available today',
    availType: 'ok', bio: 'Comprehensive primary care and chronic disease management.' },
  { id: 7, name: 'Dr. Kavya Reddy', dept: 'Cardiology', deptId: 1, specialization: 'Cardiologist',
    qualification: 'MBBS, MD, DM (Cardiology)', fee: 950, rating: 4.7, exp: 13, avail: 'Next: Mon',
    availType: 'warn', bio: 'Heart failure and preventive cardiology programs.' },
  { id: 8, name: 'Dr. Imran Sheikh', dept: 'Dentistry', deptId: 6, specialization: 'Dental Surgeon',
    qualification: 'BDS, MDS', fee: 500, rating: 4.8, exp: 10, avail: 'Available today',
    availType: 'ok', bio: 'Painless restorative dentistry and orthodontics.' },
]

export const services = [
  { id: 'SVC-001', name: 'OPD Consultation', category: 'Consultation', dept: 'General Medicine', code: 'CPT-99213', price: 600, active: true },
  { id: 'SVC-002', name: 'Complete Blood Count', category: 'Laboratory', dept: 'Diagnostics & Lab', code: 'LOINC-58410-2', price: 350, active: true },
  { id: 'SVC-003', name: 'ECG', category: 'Diagnostic', dept: 'Cardiology', code: 'CPT-93000', price: 450, active: true },
  { id: 'SVC-004', name: 'X-Ray (Chest)', category: 'Radiology', dept: 'Diagnostics & Lab', code: 'CPT-71046', price: 700, active: true },
  { id: 'SVC-005', name: 'ICU Bed (per day)', category: 'Room', dept: 'General Medicine', code: 'ROOM-ICU', price: 8500, active: true },
  { id: 'SVC-006', name: 'MRI Brain', category: 'Radiology', dept: 'Neurology', code: 'CPT-70551', price: 6500, active: true },
  { id: 'SVC-007', name: 'General Ward (per day)', category: 'Room', dept: 'General Medicine', code: 'ROOM-GEN', price: 2500, active: true },
  { id: 'SVC-008', name: 'Blood Unit (per unit)', category: 'Blood Bank', dept: 'Diagnostics & Lab', code: 'BB-001', price: 1200, active: false },
]

export const appointments = [
  { id: 'APT-2041', patient: 'Riya Sharma', uhid: 'UH-100234', doctor: 'Dr. Ananya Rao', dept: 'Cardiology',
    type: 'OPD', date: '2026-07-08', time: '10:30', status: 'Confirmed', reason: 'Chest discomfort, follow-up' },
  { id: 'APT-2042', patient: 'Riya Sharma', uhid: 'UH-100234', doctor: 'Dr. Rohan Gupta', dept: 'General Medicine',
    type: 'OPD', date: '2026-06-20', time: '09:00', status: 'Completed', reason: 'Fever & fatigue' },
  { id: 'APT-2043', patient: 'Aman Verma', uhid: 'UH-100511', doctor: 'Dr. Meera Iyer', dept: 'Orthopedics',
    type: 'IPD', date: '2026-07-09', time: '14:00', status: 'Confirmed', reason: 'Knee replacement pre-op' },
  { id: 'APT-2044', patient: 'Neha Kapoor', uhid: 'UH-100788', doctor: 'Dr. Arjun Menon', dept: 'Pediatrics',
    type: 'OPD', date: '2026-07-08', time: '11:15', status: 'Pending', reason: "Child's routine checkup" },
]

export const bills = [
  { id: 'BILL-5521', patient: 'Riya Sharma', uhid: 'UH-100234', visit: 'APT-2042', date: '2026-06-20',
    subtotal: 1400, discount: 100, tax: 65, net: 1365, status: 'Generated', payment: 'Paid',
    items: [
      { service: 'OPD Consultation', qty: 1, price: 600, total: 600, by: 'Dr. Rohan Gupta' },
      { service: 'Complete Blood Count', qty: 1, price: 350, total: 350, by: 'Lab Tech' },
      { service: 'X-Ray (Chest)', qty: 1, price: 450, total: 450, by: 'Radiology' },
    ] },
  { id: 'BILL-5540', patient: 'Aman Verma', uhid: 'UH-100511', visit: 'APT-2043', date: '2026-07-09',
    subtotal: 42500, discount: 2000, tax: 2025, net: 42525, status: 'Generated', payment: 'Partial',
    items: [
      { service: 'ICU Bed (per day)', qty: 2, price: 8500, total: 17000, by: 'Nursing' },
      { service: 'MRI Brain', qty: 1, price: 6500, total: 6500, by: 'Radiology' },
      { service: 'OPD Consultation', qty: 3, price: 600, total: 1800, by: 'Dr. Meera Iyer' },
      { service: 'General Ward (per day)', qty: 7, price: 2500, total: 17500, by: 'Nursing' },
    ] },
  { id: 'BILL-5560', patient: 'Neha Kapoor', uhid: 'UH-100788', visit: 'APT-2044', date: '2026-07-08',
    subtotal: 950, discount: 0, tax: 47, net: 997, status: 'Pending', payment: 'Unpaid',
    items: [
      { service: 'OPD Consultation', qty: 1, price: 700, total: 700, by: 'Dr. Arjun Menon' },
      { service: 'Complete Blood Count', qty: 1, price: 350, total: 350, by: 'Lab Tech' },
    ] },
]

export const payments = [
  { id: 'PAY-9001', bill: 'BILL-5521', amount: 1365, mode: 'UPI', txn: 'TXN-UPI-88213', date: '2026-06-20', status: 'Success' },
  { id: 'PAY-9014', bill: 'BILL-5540', amount: 20000, mode: 'Card', txn: 'TXN-CARD-11902', date: '2026-07-09', status: 'Success' },
]

export const hl7log = [
  { t: '10:31:02', type: 'ADT^A04', desc: 'Patient registered — OPD visit opened', dir: 'HIS →' },
  { t: '10:31:03', type: 'DFT^P03', desc: 'Consultation charge posted to bill', dir: 'Billing →' },
  { t: '10:42:18', type: 'ORM^O01', desc: 'Lab order sent to LIS (LOINC 58410-2)', dir: 'LIS →' },
  { t: '11:05:44', type: 'BAR^P01', desc: 'Bill account finalised on discharge', dir: 'Billing →' },
]

// Revenue for admin charts
export const revenue = {
  today: 128400,
  week: [82000, 96500, 71000, 110200, 128400, 64000, 58900],
  byDept: [
    { dept: 'Cardiology', value: 342000 },
    { dept: 'Orthopedics', value: 298500 },
    { dept: 'Neurology', value: 211000 },
    { dept: 'General Medicine', value: 176000 },
    { dept: 'Pediatrics', value: 121500 },
    { dept: 'Diagnostics', value: 98000 },
  ],
  outstanding: 64580,
}

export const stats = { patients: 12480, doctors: 38, departments: 8, beds: 240, satisfaction: 96 }

// Symptom → department mapping (flagship feature)
export const symptomMap = [
  { symptom: 'Chest pain or palpitations', dept: 'Cardiology', deptId: 1 },
  { symptom: 'Shortness of breath', dept: 'Cardiology', deptId: 1 },
  { symptom: 'Persistent headache or dizziness', dept: 'Neurology', deptId: 2 },
  { symptom: 'Numbness, weakness or seizures', dept: 'Neurology', deptId: 2 },
  { symptom: 'Joint, back or bone pain', dept: 'Orthopedics', deptId: 3 },
  { symptom: 'Sports injury or fracture', dept: 'Orthopedics', deptId: 3 },
  { symptom: "Child's fever or checkup", dept: 'Pediatrics', deptId: 4 },
  { symptom: 'Blurred vision or eye strain', dept: 'Ophthalmology', deptId: 5 },
  { symptom: 'Toothache or gum problems', dept: 'Dentistry', deptId: 6 },
  { symptom: 'Fever, cold or general illness', dept: 'General Medicine', deptId: 7 },
  { symptom: 'Need a blood test or scan', dept: 'Diagnostics & Lab', deptId: 8 },
]

export const currency = (n) => '₹' + Number(n).toLocaleString('en-IN')
