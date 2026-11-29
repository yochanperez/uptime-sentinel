import { useState, type FormEvent } from 'react';
import type { TargetPayload } from '../types/audit';

interface AddTargetFormProps {
  onAdd: (payload: TargetPayload) => Promise<void>;
  disabled: boolean;
}

export function AddTargetForm({ onAdd, disabled }: AddTargetFormProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    setSubmitting(true);
    try {
      await onAdd({ name: name.trim(), url: url.trim() });
      setName('');
      setUrl('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nombre (ej. API NestJS VPS)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        type="url"
        placeholder="https://midominio.com"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
      />
      <button type="submit" disabled={disabled || submitting}>
        {submitting ? 'Agregando...' : '+ Monitorear URL'}
      </button>
    </form>
  );
}
