import { useRef, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { EditorialButton } from '@/src/components/buttons/EditorialButton';
import { SectionHeader } from '@/src/components/typography/SectionHeader';
import { UI_TRANSITION } from '@/src/animations/motionConfig';

export interface EnquiryPayload {
  arrival: string;
  departure: string;
  guests: number;
  accommodation: string;
  name: string;
  email: string;
  message: string;
}

type FieldKey = 'arrival' | 'departure' | 'name' | 'email';
type FieldErrors = Partial<Record<FieldKey, string>>;

const ACCOMMODATION_OPTIONS = [
  'Ocean Villa',
  'Beach Villa',
  'Grand Residence',
  'Undecided',
] as const;

/**
 * Simulated enquiry submission adapter.
 * Replace this implementation with a real fetch('/api/enquiries', ...) call
 * when connecting a reservation backend or form service.
 */
async function submitEnquiry(payload: EnquiryPayload): Promise<{
  simulated: true;
  referenceId: string;
  payload: EnquiryPayload;
}> {
  await new Promise((resolve) => window.setTimeout(resolve, 900));
  return {
    simulated: true,
    referenceId: `SOL-${Date.now().toString(36).toUpperCase()}`,
    payload,
  };
}

function WavyLabel({ htmlFor, text }: { htmlFor: string; text: string }) {
  return (
    <label htmlFor={htmlFor}>
      {text.split('').map((char, idx) => (
        <span
          key={`${htmlFor}-${idx}`}
          style={{
            transitionDelay: `${idx * 40}ms`,
            minWidth: char === ' ' ? '0.32em' : '0.06em',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </label>
  );
}

export function EnquirySection() {
  const today = new Date().toISOString().slice(0, 10);

  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [guests, setGuests] = useState(2);
  const [accommodation, setAccommodation] = useState<string>('Ocean Villa');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    firstName: string;
    summary: string;
    email: string;
    referenceId: string;
  } | null>(null);

  const arrivalRef = useRef<HTMLInputElement>(null);
  const departureRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const validateAll = (): { valid: boolean; nextErrors: FieldErrors } => {
    const nextErrors: FieldErrors = {};

    if (!arrival) {
      nextErrors.arrival = 'Elige la fecha de llegada.';
    } else if (arrival < today) {
      nextErrors.arrival = 'La fecha ya pasó.';
    }

    if (!departure) {
      nextErrors.departure = 'Elige la fecha de salida.';
    } else if (arrival && departure <= arrival) {
      nextErrors.departure = 'La salida debe ser posterior a la llegada.';
    }

    if (name.trim().length < 2) {
      nextErrors.name = 'Escribe tu nombre completo.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email =
        'Escribe un email válido, por ejemplo nombre@correo.com.';
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, nextErrors };
  };

  const handleFieldBlur = (field: FieldKey) => {
    const { nextErrors } = validateAll();
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { valid, nextErrors } = validateAll();

    if (!valid) {
      if (nextErrors.arrival) arrivalRef.current?.focus();
      else if (nextErrors.departure) departureRef.current?.focus();
      else if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitEnquiry({
        arrival,
        departure,
        guests,
        accommodation,
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });

      setSubmittedData({
        firstName: name.trim().split(/\s+/)[0] || name.trim(),
        summary: `${arrival} – ${departure} (${guests} guests, ${accommodation})`,
        email: email.trim(),
        referenceId: result.referenceId,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setErrors({});
  };

  return (
    <section
      id="escape"
      className="sec"
      style={{
        background:
          'linear-gradient(180deg, rgba(245,242,234,0.34) 0%, rgba(245,242,234,0.2) 100%)',
      }}
    >
      <div className="wrap grid grid-cols-1 min-[901px]:grid-cols-[1fr_1.2fr] gap-[clamp(32px,7vw,120px)]">
        <div>
          <SectionHeader
            eyebrow="Your Private Escape"
            segments={[
              { text: 'Cuéntanos cuándo ' },
              { text: 'llegas', italic: true },
            ]}
            withTide
          />
          <p className="lead rv">
            Responderemos en uno o dos días hábiles con disponibilidad y una
            propuesta a medida.
          </p>
        </div>

        <div className="rv">
          {!submittedData ? (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 min-[901px]:grid-cols-2 gap-x-8 gap-y-6"
            >
              <div className={`solera-wavy-control ${errors.arrival ? 'has-error' : ''}`}>
                <input
                  ref={arrivalRef}
                  id="enq-arrival"
                  type="date"
                  min={today}
                  required
                  value={arrival}
                  data-empty={arrival ? 'false' : 'true'}
                  data-filled={arrival ? 'true' : 'false'}
                  onChange={(e) => setArrival(e.target.value)}
                  onBlur={() => handleFieldBlur('arrival')}
                  aria-invalid={!!errors.arrival}
                />
                <WavyLabel htmlFor="enq-arrival" text="Arrival date" />
                <span className="block min-h-[20px] pt-1 text-[13px] text-[#8A4B3C]">
                  {errors.arrival || ''}
                </span>
              </div>

              <div className={`solera-wavy-control ${errors.departure ? 'has-error' : ''}`}>
                <input
                  ref={departureRef}
                  id="enq-departure"
                  type="date"
                  min={arrival || today}
                  required
                  value={departure}
                  data-empty={departure ? 'false' : 'true'}
                  data-filled={departure ? 'true' : 'false'}
                  onChange={(e) => setDeparture(e.target.value)}
                  onBlur={() => handleFieldBlur('departure')}
                  aria-invalid={!!errors.departure}
                />
                <WavyLabel htmlFor="enq-departure" text="Departure date" />
                <span className="block min-h-[20px] pt-1 text-[13px] text-[#8A4B3C]">
                  {errors.departure || ''}
                </span>
              </div>

              <div className="pt-2">
                <span className="block text-[10px] font-semibold tracking-[0.22em] uppercase opacity-70 mb-1">
                  Guests
                </span>
                <div className="flex items-center gap-5 py-1.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    aria-label="Menos huéspedes"
                    className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#183D35] bg-transparent cursor-pointer text-[18px] hover:bg-[#183D35] hover:text-[#F5F2EA] transition-colors"
                  >
                    −
                  </motion.button>
                  <output
                    aria-live="polite"
                    className="min-w-[28px] text-center text-[28px] tabular-nums"
                    style={{ fontFamily: 'var(--serif)' }}
                  >
                    {guests}
                  </output>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setGuests((g) => Math.min(12, g + 1))}
                    aria-label="Más huéspedes"
                    className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#183D35] bg-transparent cursor-pointer text-[18px] hover:bg-[#183D35] hover:text-[#F5F2EA] transition-colors"
                  >
                    +
                  </motion.button>
                </div>
                <span className="block min-h-[20px] pt-1 text-[13px]" />
              </div>

              <div className="pt-2">
                <label
                  htmlFor="enq-type"
                  className="block text-[10px] font-semibold tracking-[0.22em] uppercase opacity-70"
                >
                  Accommodation type
                </label>
                <select
                  id="enq-type"
                  value={accommodation}
                  onChange={(e) => setAccommodation(e.target.value)}
                  className="w-full bg-transparent border-0 border-b-2 border-[rgba(24,61,53,0.3)] py-3 text-[16px] sm:text-[17px] rounded-none outline-none transition-colors focus:border-[#789C91]"
                >
                  {ACCOMMODATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="block min-h-[20px] pt-1 text-[13px]" />
              </div>

              <div className={`solera-wavy-control ${errors.name ? 'has-error' : ''}`}>
                <input
                  ref={nameRef}
                  id="enq-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  data-empty={name ? 'false' : 'true'}
                  data-filled={name ? 'true' : 'false'}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => handleFieldBlur('name')}
                  aria-invalid={!!errors.name}
                />
                <WavyLabel htmlFor="enq-name" text="Full name" />
                <span className="block min-h-[20px] pt-1 text-[13px] text-[#8A4B3C]">
                  {errors.name || ''}
                </span>
              </div>

              <div className={`solera-wavy-control ${errors.email ? 'has-error' : ''}`}>
                <input
                  ref={emailRef}
                  id="enq-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  data-empty={email ? 'false' : 'true'}
                  data-filled={email ? 'true' : 'false'}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => handleFieldBlur('email')}
                  aria-invalid={!!errors.email}
                />
                <WavyLabel htmlFor="enq-email" text="Email" />
                <span className="block min-h-[20px] pt-1 text-[13px] text-[#8A4B3C]">
                  {errors.email || ''}
                </span>
              </div>

              <div className="solera-wavy-control col-span-full">
                <textarea
                  id="enq-message"
                  rows={3}
                  maxLength={1000}
                  value={message}
                  data-empty={message ? 'false' : 'true'}
                  data-filled={message ? 'true' : 'false'}
                  onChange={(e) => setMessage(e.target.value)}
                  className="resize-y"
                />
                <WavyLabel htmlFor="enq-message" text="Additional message" />
                <span className="block min-h-[20px] pt-1 text-[13px]" />
              </div>

              <div className="col-span-full flex flex-col items-start gap-3 pt-2">
                <EditorialButton type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? 'Enviando…' : 'Send enquiry'}
                </EditorialButton>
                <p className="text-[12px] text-[rgba(24,61,53,0.65)]">
                  Vista previa sin backend conectado: el envío se simula
                  localmente y no transmite datos a ningún servidor externo.
                </p>
              </div>
            </form>
          ) : (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={UI_TRANSITION}
              className="border-t border-[#9A835E] pt-8"
            >
              <h3 style={{ fontSize: 'clamp(36px, 4vw, 60px)' }}>
                Gracias, <em>{submittedData.firstName}</em>.
              </h3>
              <p className="lead mt-4">
                Hemos registrado de forma simulada tu consulta para{' '}
                <span>{submittedData.summary}</span> ({submittedData.email}).
              </p>
              <p className="mt-3 text-[13px] text-[rgba(24,61,53,0.68)]">
                Nota: Este formulario es una simulación de demostración sin
                backend conectado; no se ha enviado ningún correo real. Referencia
                local: <span className="tabular-nums">{submittedData.referenceId}</span>.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-8 solera-link bg-transparent border-x-0 border-t-0 cursor-pointer"
              >
                Nueva consulta
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
