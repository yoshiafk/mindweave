export const JOURNAL_TEMPLATE_IDS = [
  "freeform",
  "cbt_reframe",
  "morning_intention",
  "evening_unwind",
  "boundaries",
] as const;

export type JournalTemplateId = (typeof JOURNAL_TEMPLATE_IDS)[number];

export interface JournalTemplate {
  id: JournalTemplateId;
  name: { en: string; id: string };
  summary: { en: string; id: string };
  html: { en: string; id: string };
}

export const JOURNAL_TEMPLATES: JournalTemplate[] = [
  {
    id: "freeform",
    name: {
      en: "Freeform",
      id: "Tulis Bebas",
    },
    summary: {
      en: "A quiet blank page for whatever is on your heart.",
      id: "Halaman kosong yang tenang untuk apa pun di hatimu.",
    },
    html: {
      en: "",
      id: "",
    },
  },
  {
    id: "cbt_reframe",
    name: {
      en: "Thought Reframe",
      id: "Menata Pikiran",
    },
    summary: {
      en: "Gently untangle a heavy thought and find a kinder view.",
      id: "Urai pikiran yang berat dan temukan sudut pandang yang lebih lembut.",
    },
    html: {
      en: "<p><strong>What happened?</strong></p><p></p><p><strong>The thought on my mind:</strong></p><p></p><p><strong>A gentler perspective I can hold:</strong></p><p></p>",
      id: "<p><strong>Apa yang terjadi?</strong></p><p></p><p><strong>Pikiran yang muncul di benakku:</strong></p><p></p><p><strong>Sudut pandang yang lebih lembut yang bisa kupegang:</strong></p><p></p>",
    },
  },
  {
    id: "morning_intention",
    name: {
      en: "Morning Intention",
      id: "Niat Pagi",
    },
    summary: {
      en: "Check in with your body and pick one gentle focus for today.",
      id: "Sapa tubuhmu dan pilih satu fokus ringan untuk hari ini.",
    },
    html: {
      en: "<p><strong>How my body feels waking up:</strong></p><p></p><p><strong>One gentle priority today:</strong></p><p></p><p><strong>What I need to protect my peace:</strong></p><p></p>",
      id: "<p><strong>Bagaimana rasa tubuhku saat bangun:</strong></p><p></p><p><strong>Satu prioritas ringan hari ini:</strong></p><p></p><p><strong>Apa yang kubutuhkan untuk menjaga ketenangan:</strong></p><p></p>",
    },
  },
  {
    id: "evening_unwind",
    name: {
      en: "Evening Unwind",
      id: "Menutup Hari",
    },
    summary: {
      en: "Name what felt heavy and set the day down gently.",
      id: "Akui hal yang terasa berat lalu letakkan hari ini dengan lembut.",
    },
    html: {
      en: "<p><strong>What felt heavy today:</strong></p><p></p><p><strong>One small moment I want to remember:</strong></p><p></p><p><strong>What I can set down tonight:</strong></p><p></p>",
      id: "<p><strong>Hal yang terasa berat hari ini:</strong></p><p></p><p><strong>Satu momen kecil yang ingin kuingat:</strong></p><p></p><p><strong>Apa yang bisa kuletakkan malam ini:</strong></p><p></p>",
    },
  },
  {
    id: "boundaries",
    name: {
      en: "Boundaries & Release",
      id: "Batasan & Melepaskan",
    },
    summary: {
      en: "Sort what drained you from what is actually yours to carry.",
      id: "Pilah apa yang menguras energimu dari hal yang benar-benar tanggung jawabmu.",
    },
    html: {
      en: "<p><strong>What drained my energy:</strong></p><p></p><p><strong>What is within my control:</strong></p><p></p><p><strong>One boundary or permission I give myself:</strong></p><p></p>",
      id: "<p><strong>Apa yang menguras energiku:</strong></p><p></p><p><strong>Hal yang masih dalam kendaliku:</strong></p><p></p><p><strong>Satu batasan atau izin yang kuberikan untuk diriku:</strong></p><p></p>",
    },
  },
];

export function getJournalTemplate(id?: string | null): JournalTemplate | undefined {
  if (!id) return undefined;
  return JOURNAL_TEMPLATES.find((t) => t.id === id);
}
