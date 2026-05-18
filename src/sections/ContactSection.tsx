import { useState, useRef } from 'react';
import { Mail, MapPin, Phone, ArrowUpRight, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';
import { MazLogo } from '../components/MazLogo';

const LINKEDIN_URL  = 'https://www.linkedin.com/in/mazghul/';
const GITHUB_URL    = 'https://github.com/mazghul';
const WHATSAPP_URL  = 'https://wa.me/971545722994?text=Hi%20Mazhar%2C%20I%20came%20across%20your%20portfolio%20and%20would%20love%20to%20connect!';
const CONTACT_EMAIL   = 'mazghul@gmail.com';
const WEB3FORMS_KEY   = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
const FORMSPREE_URL   = import.meta.env.VITE_FORMSPREE_URL as string | undefined;

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

function LinkedInIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  );
}

function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
    </svg>
  );
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
    </svg>
  );
}

type FieldErrors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-().]{7,20}$/;

function ContactForm() {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [fields, setFields] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [honeypot, setHoneypot] = useState('');
  const loadTime = useRef(Date.now());

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (!fields.name.trim())                       e.name    = 'Name is required';
    if (!fields.email.trim())                      e.email   = 'Email is required';
    else if (!EMAIL_RE.test(fields.email.trim()))  e.email   = 'Enter a valid email address';
    if (fields.phone && !PHONE_RE.test(fields.phone.trim())) e.phone = 'Enter a valid phone number';
    if (!fields.message.trim())                    e.message = 'Message is required';
    return e;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FieldErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Bot protection
    if (honeypot) return;
    if (Date.now() - loadTime.current < 3000) return;

    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus('sending');

    if (WEB3FORMS_KEY) {
      // Web3Forms — free, 250/month, no backend needed
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `Portfolio enquiry from ${fields.name}`,
            from_name: fields.name,
            botcheck: false,
            name: fields.name,
            email: fields.email,
            phone: fields.phone || 'Not provided',
            message: fields.message,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setStatus('success');
          setFields({ name: '', email: '', phone: '', message: '' });
        } else {
          setStatus('error');
        }
      } catch {
        setStatus('error');
      }
    } else if (FORMSPREE_URL) {
      try {
        const res = await fetch(FORMSPREE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(fields),
        });
        if (res.ok) {
          setStatus('success');
          setFields({ name: '', email: '', phone: '', message: '' });
        } else {
          setStatus('error');
        }
      } catch {
        setStatus('error');
      }
    } else {
      // Fallback: open email client with message pre-filled
      const subject = encodeURIComponent(`Portfolio enquiry from ${fields.name}`);
      const body = encodeURIComponent(
        `Name: ${fields.name}\nEmail: ${fields.email}${fields.phone ? `\nPhone: ${fields.phone}` : ''}\n\n${fields.message}`
      );
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      setStatus('success');
      setFields({ name: '', email: '', phone: '', message: '' });
    }
  };

  const inputBase: React.CSSProperties = {
    width: '100%',
    padding: '0.85rem 1rem',
    background: 'rgba(134,59,255,0.06)',
    borderRadius: '0.75rem',
    color: 'var(--text)',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  const inputStyle = (field: keyof FieldErrors): React.CSSProperties => ({
    ...inputBase,
    border: `1px solid ${errors[field] ? '#f87171' : 'var(--border)'}`,
  });

  const focusBorder = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>, field: keyof FieldErrors) => {
    e.currentTarget.style.borderColor = errors[field] ? '#f87171' : 'var(--accent)';
  };
  const blurBorder = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>, field: keyof FieldErrors) => {
    e.currentTarget.style.borderColor = errors[field] ? '#f87171' : 'var(--border)';
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Honeypot — invisible to real users */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
      />

      {/* Name + Email */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <input
            name="name"
            type="text"
            placeholder="Your name *"
            value={fields.name}
            onChange={handleChange}
            style={inputStyle('name')}
            onFocus={(e) => focusBorder(e, 'name')}
            onBlur={(e) => blurBorder(e, 'name')}
          />
          {errors.name && <span style={{ fontSize: '0.72rem', color: '#f87171', paddingLeft: '0.25rem' }}>{errors.name}</span>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <input
            name="email"
            type="email"
            placeholder="Your email *"
            value={fields.email}
            onChange={handleChange}
            style={inputStyle('email')}
            onFocus={(e) => focusBorder(e, 'email')}
            onBlur={(e) => blurBorder(e, 'email')}
          />
          {errors.email && <span style={{ fontSize: '0.72rem', color: '#f87171', paddingLeft: '0.25rem' }}>{errors.email}</span>}
        </div>
      </div>

      {/* Phone (optional) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        <input
          name="phone"
          type="tel"
          placeholder="Phone number (optional)"
          value={fields.phone}
          onChange={handleChange}
          style={inputStyle('phone')}
          onFocus={(e) => focusBorder(e, 'phone')}
          onBlur={(e) => blurBorder(e, 'phone')}
        />
        {errors.phone && <span style={{ fontSize: '0.72rem', color: '#f87171', paddingLeft: '0.25rem' }}>{errors.phone}</span>}
      </div>

      {/* Message */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        <textarea
          name="message"
          placeholder="Tell me about your project or opportunity… *"
          rows={5}
          value={fields.message}
          onChange={handleChange}
          style={{ ...inputStyle('message'), resize: 'vertical', minHeight: '120px' }}
          onFocus={(e) => focusBorder(e, 'message')}
          onBlur={(e) => blurBorder(e, 'message')}
        />
        {errors.message && <span style={{ fontSize: '0.72rem', color: '#f87171', paddingLeft: '0.25rem' }}>{errors.message}</span>}
      </div>

      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4ade80', fontSize: '0.9rem', fontWeight: 500 }}
          >
            <CheckCircle size={16} />
            Message sent! I'll get back to you soon.
          </motion.div>
        ) : status === 'error' ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f87171', fontSize: '0.9rem', fontWeight: 500 }}
          >
            <AlertCircle size={16} />
            Something went wrong. Try emailing directly.
          </motion.div>
        ) : (
          <motion.button
            key="btn"
            type="submit"
            disabled={status === 'sending'}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.9rem 2rem',
              background: 'linear-gradient(135deg, rgba(134,59,255,0.2), rgba(34,211,238,0.1))',
              border: '1px solid var(--border)',
              borderRadius: '9999px',
              color: 'var(--text)',
              fontFamily: 'inherit',
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: status === 'sending' ? 'not-allowed' : 'pointer',
              opacity: status === 'sending' ? 0.6 : 1,
              transition: 'all 0.2s',
            }}
          >
            {status === 'sending' ? (
              <>Sending…</>
            ) : (
              <>
                <Send size={14} />
                Send Message
              </>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </form>
  );
}

export function ContactSection() {
  const { t } = useTranslation();

  return (
    <section
      id="contact"
      className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
    >
      {/* Orb */}
      <div
        className="orb"
        style={{
          width: '600px',
          height: '600px',
          top: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header — centred */}
        <div className="text-center mb-12">
          <FadeIn delay={0} y={30}>
            <span
              className="inline-block text-xs uppercase tracking-[0.35em] font-semibold mb-4"
              style={{ color: 'var(--accent)' }}
            >
              {t('contact.badge')}
            </span>
          </FadeIn>

          <FadeIn delay={0.1} y={40}>
            <h2
              className="font-black leading-none tracking-tight mb-6"
              style={{ fontSize: 'clamp(3rem, 9vw, 9rem)', color: 'var(--text)' }}
            >
              {t('contact.heading1')}
              <br />
              <span style={{ color: 'var(--accent)' }}>{t('contact.heading2')}</span>
            </h2>
          </FadeIn>

          <FadeIn delay={0.2} y={20}>
            <p
              className="font-light leading-relaxed max-w-xl mx-auto"
              style={{ fontSize: 'clamp(1rem, 1.8vw, 1.2rem)', color: 'var(--text-muted)' }}
            >
              {t('contact.description')}
            </p>
          </FadeIn>
        </div>

        {/* Two-column: Form | Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* Left — Contact Form */}
          <FadeIn delay={0.3} y={24}>
            <div
              className="glass rounded-3xl p-8"
              style={{ border: '1px solid var(--border)' }}
            >
              <h3
                className="text-base font-bold uppercase tracking-widest mb-6"
                style={{ color: 'var(--accent)' }}
              >
                Send a message
              </h3>
              <ContactForm />
            </div>
          </FadeIn>

          {/* Right — Direct channels */}
          <FadeIn delay={0.4} y={24}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* Quick-reach CTAs */}
              <motion.a
                href="mailto:mazghul@gmail.com"
                className="glass rounded-2xl p-5 flex items-center gap-4 group"
                style={{ border: '1px solid var(--border)', textDecoration: 'none' }}
                whileHover={{ scale: 1.02, borderColor: 'var(--accent)' }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)' }}
                >
                  <Mail size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Email</p>
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>mazghul@gmail.com</p>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              </motion.a>

              <motion.a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="glass rounded-2xl p-5 flex items-center gap-4"
                style={{ border: '1px solid var(--border)', textDecoration: 'none' }}
                whileHover={{ scale: 1.02, borderColor: '#25d366' }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.25)' }}
                >
                  <WhatsAppIcon size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>WhatsApp</p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>+971 54 572 2994</p>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              </motion.a>

              <motion.a
                href="tel:+971545722994"
                className="glass rounded-2xl p-5 flex items-center gap-4"
                style={{ border: '1px solid var(--border)', textDecoration: 'none' }}
                whileHover={{ scale: 1.02, borderColor: 'var(--accent)' }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)' }}
                >
                  <Phone size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Phone</p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>+971 54 572 2994</p>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              </motion.a>

              <motion.a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="glass rounded-2xl p-5 flex items-center gap-4"
                style={{ border: '1px solid var(--border)', textDecoration: 'none' }}
                whileHover={{ scale: 1.02, borderColor: '#0077b5' }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(0,119,181,0.1)', border: '1px solid rgba(0,119,181,0.25)' }}
                >
                  <LinkedInIcon size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>LinkedIn</p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>linkedin.com/in/mazghul</p>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              </motion.a>

              {/* Location chip */}
              <div
                className="rounded-2xl p-4 flex items-center gap-3"
                style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)' }}
              >
                <MapPin size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Based in <strong style={{ color: 'var(--text)' }}>Abu Dhabi, UAE</strong> — open to remote &amp; relocation
                </span>
              </div>

            </div>
          </FadeIn>
        </div>
      </div>

      {/* Footer */}
      <div
        className="relative z-10 max-w-7xl mx-auto mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <a href="#" aria-label="MAZ — back to top">
          <MazLogo size={32} />
        </a>
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('contact.footer')}
        </p>
        <div className="flex items-center gap-5">
          <motion.a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            style={{ color: 'var(--text-muted)' }}
            whileHover={{ scale: 1.2, color: 'var(--accent)' }}
            whileTap={{ scale: 0.92 }}
          >
            <LinkedInIcon size={18} />
          </motion.a>
          <motion.a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            style={{ color: 'var(--text-muted)' }}
            whileHover={{ scale: 1.2, color: 'var(--accent)' }}
            whileTap={{ scale: 0.92 }}
          >
            <GitHubIcon size={18} />
          </motion.a>
          <motion.a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            style={{ color: 'var(--text-muted)' }}
            whileHover={{ scale: 1.2, color: '#25d366' }}
            whileTap={{ scale: 0.92 }}
          >
            <WhatsAppIcon size={18} />
          </motion.a>
          <motion.a
            href="mailto:mazghul@gmail.com"
            aria-label="Email"
            style={{ color: 'var(--text-muted)' }}
            whileHover={{ scale: 1.2, color: 'var(--accent)' }}
            whileTap={{ scale: 0.92 }}
          >
            <Mail size={18} />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
