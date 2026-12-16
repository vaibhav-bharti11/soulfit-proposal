'use client';

import { useEffect, useRef, useState } from 'react';
import { validateMessage } from '../lib/validate';

const EMPTY = { name: '', email: '', subject: '', message: '' };

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);
  const summaryRef = useRef(null);

  useEffect(() => {
    if (Object.keys(errors).length > 0 && summaryRef.current) {
      summaryRef.current.focus();
      summaryRef.current.scrollIntoView({ block: 'center' });
    }
  }, [errors]);

  const update = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);
    const check = validateMessage(values);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(check.values)
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFormError(payload.error || 'The message could not be sent.');
        setBusy(false);
        return;
      }
      setSent(payload.message.id);
      setValues(EMPTY);
      setBusy(false);
    } catch {
      setFormError('The message could not be sent. Check your connection and try again.');
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="empty" style={{ padding: '0 0 20px' }}>
        <h2 style={{ fontSize: 26 }}>Message received.</h2>
        <p>Reference {sent}. We read everything and answer within two working days.</p>
        <button type="button" className="link-underline" onClick={() => setSent(null)}>Write another</button>
      </div>
    );
  }

  const errorList = Object.entries(errors);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      {errorList.length > 0 && (
        <div className="error-summary" tabIndex={-1} ref={summaryRef} role="alert">
          <h3>{errorList.length === 1 ? 'One thing needs a fix' : errorList.length + ' things need a fix'}</h3>
          <ul>
            {errorList.map(([field, message]) => (
              <li key={field}>
                <a
                  href={'#msg-' + field}
                  onClick={(event) => {
                    event.preventDefault();
                    const node = formRef.current && formRef.current.querySelector('[name="' + field + '"]');
                    if (node) node.focus();
                  }}
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {formError && <div className="error-summary" role="alert"><h3>Not sent</h3><p style={{ fontSize: 13.5 }}>{formError}</p></div>}
      <div className="field-row">
        <div className={'field' + (errors.name ? ' has-error' : '')}>
          <label htmlFor="msg-name">Your name</label>
          <input id="msg-name" name="name" type="text" value={values.name} onChange={update('name')} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div className={'field' + (errors.email ? ' has-error' : '')}>
          <label htmlFor="msg-email">Email</label>
          <input id="msg-email" name="email" type="email" value={values.email} onChange={update('email')} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
      </div>
      <div className={'field' + (errors.subject ? ' has-error' : '')}>
        <label htmlFor="msg-subject">Subject</label>
        <input id="msg-subject" name="subject" type="text" value={values.subject} onChange={update('subject')} aria-invalid={Boolean(errors.subject)} />
        {errors.subject && <p className="field-error">{errors.subject}</p>}
      </div>
      <div className={'field' + (errors.message ? ' has-error' : '')}>
        <label htmlFor="msg-message">Message</label>
        <textarea id="msg-message" name="message" value={values.message} onChange={update('message')} aria-invalid={Boolean(errors.message)} style={{ minHeight: 140 }} />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <div className="submit-row" style={{ marginTop: 10 }}>
        <button type="submit" className="submit-button" disabled={busy}>{busy ? 'Sending...' : 'Send the message'}</button>
        <p className="submit-note">We answer within two working days, usually sooner.</p>
      </div>
    </form>
  );
}
