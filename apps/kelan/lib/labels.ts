// Names of the codes the data carries, in both languages.
export const PLANS = { free: 'Free', pro: 'Pro', scale: 'Scale', enterprise: 'Enterprise' } as const;

export const SECTORS = {
  retail: { es: 'Comercio', en: 'Retail' },
  logistics: { es: 'Logística', en: 'Logistics' },
  tech: { es: 'Tecnología', en: 'Technology' },
  education: { es: 'Educación', en: 'Education' },
  services: { es: 'Servicios', en: 'Services' },
  health: { es: 'Salud', en: 'Health' },
} as const;

export const LANGUAGES = { es: { es: 'Español', en: 'Spanish' }, en: { es: 'Inglés', en: 'English' } } as const;

export const ROLES = {
  owner: { es: 'Propietario', en: 'Owner' },
  admin: { es: 'Administrador', en: 'Admin' },
  supervisor: { es: 'Supervisor', en: 'Supervisor' },
  agent: { es: 'Agente', en: 'Agent' },
} as const;

export const CATEGORIES: Record<string, { es: string; en: string }> = {
  technical: { es: 'técnica', en: 'technical' },
  billing: { es: 'facturación', en: 'billing' },
  account: { es: 'cuenta', en: 'account' },
  general: { es: 'general', en: 'general' },
};

export const PRIORITIES: Record<string, { es: string; en: string }> = {
  P1: { es: 'P1', en: 'P1' },
  P2: { es: 'P2', en: 'P2' },
  P3: { es: 'P3', en: 'P3' },
};

export const TYPES: Record<string, { es: string; en: string }> = {
  support: { es: 'Soporte', en: 'Support' },
  prospect: { es: 'Prospecto', en: 'Prospect' },
  spam: { es: 'Spam', en: 'Spam' },
  internal: { es: 'Interno', en: 'Internal' },
  other: { es: 'Otro', en: 'Other' },
};

export const TICKET_STATUS = {
  open: { es: 'Abierto', en: 'Open' },
  acknowledged: { es: 'Recibido', en: 'Acknowledged' },
  awaiting: { es: 'Esperando al cliente', en: 'Awaiting customer' },
  resolved: { es: 'Resuelto', en: 'Resolved' },
} as const;

export const CHANNEL_STATUS = {
  ok: { es: 'Al día', en: 'Up to date', tone: 'ok' },
  delayed: { es: 'Atrasada', en: 'Delayed', tone: 'warn' },
  failing: { es: 'Falla', en: 'Failing', tone: 'bad' },
  inactive: { es: 'Inactiva', en: 'Inactive', tone: 'off' },
} as const;

export const ERROR_KINDS = {
  process: { es: 'Procesos en segundo plano', en: 'Background processes' },
  model: { es: 'Llamadas a modelos', en: 'Model calls' },
  delivery: { es: 'Envíos', en: 'Deliveries' },
} as const;

export const AI_FUNCTIONS = {
  classify: { es: 'Clasificar', en: 'Classify' },
  summarize: { es: 'Resumir', en: 'Summarize' },
  draft: { es: 'Redactar', en: 'Draft' },
} as const;
