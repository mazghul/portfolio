/**
 * Friendly, in-character replies for when ZAM has to say "not now".
 * Sent without calling the model, so they cost nothing. Uses the site's
 * language hint; English otherwise.
 */

/** "in 46 minutes" / "in 3 hours" in the visitor's language: no clock time or time zone to work out. */
export function relativeWait(resetAt, lang = 'en', now = Date.now()) {
  const minutes = Math.max(1, Math.ceil((resetAt - now) / 60_000));
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  return minutes < 90 ? rtf.format(minutes, 'minute') : rtf.format(Math.round(minutes / 60), 'hour');
}

const TEMPLATES = {
  en: {
    ip: (t) => `You've asked me a lot this hour, which I love, but I need a short break. Please try again ${t}, or email the real Maz at mazghul@gmail.com.`,
    daily: (n, t) => `I've had a busy day: ${n} questions so far today, and I've used up today's free AI budget. Please try again ${t}, or email the real Maz at mazghul@gmail.com.`,
  },
  ar: {
    ip: (t) => `لقد سألتني كثيرًا خلال هذه الساعة، وهذا يسعدني، لكنني أحتاج إلى استراحة قصيرة. حاول مرة أخرى ${t}، أو راسل Maz مباشرة على mazghul@gmail.com.`,
    daily: (n, t) => `كان يومي مزدحمًا: ${n} سؤالًا حتى الآن اليوم، واستهلكت رصيد الذكاء الاصطناعي المجاني لهذا اليوم. حاول مرة أخرى ${t}، أو راسل Maz مباشرة على mazghul@gmail.com.`,
  },
  de: {
    ip: (t) => `Du hast mir in dieser Stunde viele Fragen gestellt, das freut mich, aber ich brauche eine kurze Pause. Versuch es bitte ${t} wieder oder schreib dem echten Maz an mazghul@gmail.com.`,
    daily: (n, t) => `Ich hatte einen vollen Tag: schon ${n} Fragen heute, und das kostenlose KI-Budget für heute ist aufgebraucht. Versuch es bitte ${t} wieder oder schreib dem echten Maz an mazghul@gmail.com.`,
  },
  fr: {
    ip: (t) => `Vous m'avez posé beaucoup de questions cette heure-ci, et j'adore ça, mais j'ai besoin d'une petite pause. Réessayez ${t}, ou écrivez au vrai Maz à mazghul@gmail.com.`,
    daily: (n, t) => `J'ai eu une journée chargée : déjà ${n} questions aujourd'hui, et le budget d'IA gratuit du jour est épuisé. Réessayez ${t}, ou écrivez au vrai Maz à mazghul@gmail.com.`,
  },
  ta: {
    ip: (t) => `இந்த ஒரு மணி நேரத்தில் நீங்கள் நிறைய கேள்விகள் கேட்டீர்கள், மகிழ்ச்சி! ஆனால் எனக்கு ஒரு சிறிய இடைவெளி தேவை. ${t} மீண்டும் முயற்சிக்கவும், அல்லது உண்மையான Maz-க்கு mazghul@gmail.com என்ற முகவரிக்கு எழுதுங்கள்.`,
    daily: (n, t) => `இன்று மிகவும் பரபரப்பான நாள்: இன்று இதுவரை ${n} கேள்விகள், இன்றைய இலவச AI அளவும் தீர்ந்துவிட்டது. ${t} மீண்டும் முயற்சிக்கவும், அல்லது உண்மையான Maz-க்கு mazghul@gmail.com என்ற முகவரிக்கு எழுதுங்கள்.`,
  },
};

/**
 * @param {'ip'|'daily'} reason
 * @param {{ count: number, resetAt: number, lang?: string }} info
 */
export function limitMessage(reason, { count, resetAt, lang, now }) {
  const tpl = TEMPLATES[lang] ?? TEMPLATES.en;
  const t = relativeWait(resetAt, TEMPLATES[lang] ? lang : 'en', now);
  return reason === 'daily' ? tpl.daily(count, t) : tpl.ip(t);
}
