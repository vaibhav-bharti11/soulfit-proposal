export const ORDER_STATUSES = [
  { id: 'new', label: 'New' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'packed', label: 'Packed' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' }
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh',
  'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

export function normalisePhone(value) {
  const digits = String(value || '').replace(/[^\d]/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

const FIELD_LABELS = {
  name: 'Full name',
  phone: 'Phone number',
  email: 'Email',
  line1: 'Address',
  line2: 'Address line 2',
  city: 'City',
  state: 'State',
  pin: 'PIN code',
  notes: 'Delivery notes'
};

export function validateCheckout(input) {
  const values = {
    name: String(input.name || '').trim(),
    phone: String(input.phone || '').trim(),
    email: String(input.email || '').trim(),
    line1: String(input.line1 || '').trim(),
    line2: String(input.line2 || '').trim(),
    city: String(input.city || '').trim(),
    state: String(input.state || '').trim(),
    pin: String(input.pin || '').trim(),
    notes: String(input.notes || '').trim()
  };
  const errors = {};

  if (values.name.length < 2) errors.name = 'Enter the name the order should be addressed to.';
  else if (values.name.length > 80) errors.name = 'Keep the name under 80 characters.';

  const phone = normalisePhone(values.phone);
  if (!values.phone) errors.phone = 'Enter a phone number we can reach you on.';
  else if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';

  if (!values.email) errors.email = 'Enter an email address we can reach you on.';
  else if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(values.email)) errors.email = 'That email address does not look complete.';

  if (values.line1.length < 6) errors.line1 = 'Enter the street address, including the house or flat number.';
  if (values.line2.length > 120) errors.line2 = 'Keep the second line under 120 characters.';

  if (values.city.length < 2) errors.city = 'Enter the city or town.';
  if (!values.state) errors.state = 'Select the state.';
  else if (!INDIAN_STATES.includes(values.state)) errors.state = 'Select a state from the list.';

  if (!values.pin) errors.pin = 'Enter the 6-digit PIN code.';
  else if (!/^[1-9]\d{5}$/.test(values.pin)) errors.pin = 'A PIN code is 6 digits and does not start with 0.';

  if (values.notes.length > 400) errors.notes = 'Keep delivery notes under 400 characters.';

  const first = Object.keys(errors)[0] || null;
  return {
    valid: first === null,
    errors,
    values: { ...values, phone },
    firstError: first,
    firstErrorLabel: first ? FIELD_LABELS[first] : null
  };
}

export function validateMessage(input) {
  const values = {
    name: String(input.name || '').trim(),
    email: String(input.email || '').trim(),
    subject: String(input.subject || '').trim(),
    message: String(input.message || '').trim()
  };
  const errors = {};
  if (values.name.length < 2) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(values.email)) errors.email = 'Enter an email address we can reply to.';
  if (values.subject.length < 3) errors.subject = 'Add a short subject.';
  if (values.message.length < 10) errors.message = 'Tell us a little more, at least a sentence.';
  if (values.message.length > 2000) errors.message = 'Keep the message under 2000 characters.';
  return { valid: Object.keys(errors).length === 0, errors, values };
}
