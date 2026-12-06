import {useId, useRef, useState, type FormEvent} from 'react';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';

// The Loops form endpoint, from Loops > Forms > Settings > Form Endpoint.
const ENDPOINT: string = import.meta.env.VITE_WAITLIST_ENDPOINT ?? '';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Note = {kind: 'help' | 'error' | 'done'; text: string};

export function WaitlistForm({help, source}: {help: string; source: string}) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>({kind: 'help', text: help});
  const form = useRef<HTMLFormElement>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setInvalid('That address looks incomplete. Write it as name@example.com.');
      form.current?.querySelector('input')?.focus();
      return;
    }
    setInvalid(null);
    if (!ENDPOINT) {
      setNote({kind: 'error', text: 'Nothing was sent: the waitlist is not connected yet.'});
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams({email: value, userGroup: 'Waitlist', source}).toString(),
      });
      const data: {success?: boolean} = await r.json().catch(() => ({}));
      if (r.ok && data.success) {
        setNote({kind: 'done', text: `You’re on the list. Launch day news goes to ${value}.`});
        setEmail('');
      } else if (r.status === 429) {
        setNote({kind: 'error', text: 'Too many tries at once. Wait a minute and send it again.'});
      } else {
        setNote({kind: 'error', text: 'That did not go through. If you signed up before, you are already on the list.'});
      }
    } catch {
      setNote({kind: 'error', text: 'That did not go through. Check your connection and try again.'});
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={form} className="signup" data-endpoint={ENDPOINT} noValidate onSubmit={submit}>
      <span className="signup__row">
        <TextInput
          type="email"
          label="Email address"
          isLabelHidden
          size="lg"
          htmlName="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(v) => { setEmail(v); if (invalid) setInvalid(null); }}
          status={invalid ? {type: 'error', message: invalid} : undefined}
          statusVariant="detached"
          containerClassName="signup__field"
        />
        <Button type="submit" variant="primary" size="lg" label="Join the waitlist" isLoading={busy} />
      </span>
      <p id={`${id}-note`} aria-live="polite" className={`signup__note signup__note--${note.kind}`}>
        <Text type="supporting" color="inherit">{note.text}</Text>
      </p>
    </form>
  );
}
