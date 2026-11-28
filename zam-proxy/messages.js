/**
 * Friendly, in-character replies for when ZAM has to say "not now".
 * Sent without calling the model, so they cost nothing. Uses the site's
 * language hint; English otherwise.
 */

function hhmm(ms) {
  return new Date(ms).toISOString().slice(11, 16);
}

const TEMPLATES = {
  en: {
    ip: (t) => `You've asked me a lot this hour, which I love, but I need a short break. Please try again after ${t} (UTC), or email the real Maz at mazghul@gmail.com.`,
    daily: (n, t) => `I've had a busy day: ${n} questions so far today, and I've used up today's free AI budget. Please try again after ${t} (UTC), or email the real Maz at mazghul@gmail.com.`,
  },
  ar: {
    ip: (t) => `لقد سألتني كثيرًا خلال هذه الساعة، وهذا يسعدني، لكنني أحتاج إلى استراحة قصيرة. حاول مرة أخرى بعد الساعة ${t} (بتوقيت UTC)، أو راسل Maz مباشرة على mazghul@gmail.com.`,
    daily: (n, t) => `كان يومي مزدحمًا: ${n} سؤالًا حتى الآن اليوم، واستهلكت رصيد الذكاء الاصطناعي المجاني لهذا اليوم. حاول مرة أخرى بعد الساعة ${t} (بتوقيت UTC)، أو راسل Maz مباشرة على mazghul@gmail.com.`,
  },
  de: {
    ip: (t) => `Du hast mir in dieser Stunde viele Fragen gestellt, das freut mich, aber ich brauche eine kurze Pause. Versuch es bitte nach ${t} Uhr (UTC) wieder oder schreib dem echten Maz an mazghul@gmail.com.`,
    daily: (n, t) => `Ich hatte einen vollen Tag: schon ${n} Fragen heute, und das kostenlose KI-Budget für heute ist aufgebraucht. Versuch es bitte nach ${t} Uhr (UTC) wieder oder schreib dem echten Maz an mazghul@gmail.com.`,
  },
  fr: {
    ip: (t) => `Vous m'avez posé beaucoup de questions cette heure-ci, et j'adore ça, mais j'ai besoin d'une petite pause. Réessayez après ${t} (UTC), ou écrivez au vrai Maz à mazghul@gmail.com.`,
    daily: (n, t) => `J'ai eu une journée chargée : déjà ${n} questions aujourd'hui, et le budget d'IA gratuit du jour est épuisé. Réessayez après ${t} (UTC), ou écrivez au vrai Maz à mazghul@gmail.com.`,
  },
  ta: {
    ip: (t) => `இந்த ஒரு மணி நேரத்தில் நீங்கள் நிறைய கேள்விகள் கேட்டீர்கள், மகிழ்ச்சி! ஆனால் எனக்கு ஒரு சிறிய இடைவெளி தேவை. ${t} (UTC) மணிக்குப் பிறகு மீண்டும் முயற்சிக்கவும், அல்லது உண்மையான Maz-க்கு mazghul@gmail.com என்ற முகவரிக்கு எழுதுங்கள்.`,
    daily: (n, t) => `இன்று மிகவும் பரபரப்பான நாள்: இன்று இதுவரை ${n} கேள்விகள், இன்றைய இலவச AI அளவும் தீர்ந்துவிட்டது. ${t} (UTC) மணிக்குப் பிறகு மீண்டும் முயற்சிக்கவும், அல்லது உண்மையான Maz-க்கு mazghul@gmail.com என்ற முகவரிக்கு எழுதுங்கள்.`,
  },
};

/**
 * @param {'ip'|'daily'} reason
 * @param {{ count: number, resetAt: number, lang?: string }} info
 */
export function limitMessage(reason, { count, resetAt, lang }) {
  const tpl = TEMPLATES[lang] ?? TEMPLATES.en;
  const t = hhmm(resetAt);
  return reason === 'daily' ? tpl.daily(count, t) : tpl.ip(t);
}
