// The modules of the sidebar and the page each section opens.
export const NAV = [
  {
    id: 'users', icon: 'clients', label: ['Usuarios', 'Users'], short: ['Usuarios', 'Users'],
    sections: [
      { path: '/dashboard', label: ['Actividad', 'Activity'] },
      { path: '/dashboard/onboarding', label: ['Incorporación', 'Onboarding'] },
      { path: '/dashboard/metrics', label: ['Métricas', 'Metrics'] },
    ],
  },
  {
    id: 'status', icon: 'activity', label: ['Estado del sistema', 'System status'], short: ['Estado', 'Status'],
    sections: [
      { path: '/dashboard/sync', label: ['Sincronización', 'Sync'] },
      { path: '/dashboard/ai', label: ['Clasificación de la IA', 'AI classification'] },
      { path: '/dashboard/errors', label: ['Errores', 'Errors'] },
    ],
  },
  {
    id: 'data', icon: 'database', label: ['Datos', 'Data'], short: ['Datos', 'Data'],
    sections: [
      { path: '/dashboard/tickets', label: ['Tickets', 'Tickets'] },
      { path: '/dashboard/conversations', label: ['Conversaciones', 'Conversations'] },
      { path: '/dashboard/integrations', label: ['Integraciones', 'Integrations'] },
    ],
  },
  {
    id: 'eval', icon: 'flask', label: ['Evaluación de modelos', 'Model evaluation'], short: ['Modelos', 'Models'],
    sections: [
      { path: '/dashboard/datasets', label: ['Conjuntos de datos', 'Datasets'] },
      { path: '/dashboard/runs', label: ['Ejecuciones', 'Runs'] },
      { path: '/dashboard/results', label: ['Resultados', 'Results'] },
    ],
  },
] as const;
