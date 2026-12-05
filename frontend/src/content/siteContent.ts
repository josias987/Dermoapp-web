import schema from './schema.json';

export type SiteContent = Record<string, string>;

export const siteContentDefaults = Object.fromEntries(
  schema.flatMap((group) => group.fields.map((field) => [field.key, field.default])),
) as SiteContent;

const previousDemoDescription = 'Agregar aquí el video explicativo: inicio de sesión, recorrido por las funciones del cliente y demostración del panel administrador.';
const previousDefaults: Record<string, string> = {
  'features.title': 'Dos roles. Un mismo proceso.',
  'features.description': 'La aplicación organiza la experiencia según las tareas del cliente y del administrador.',
  'gallery.page.description': 'Capturas reales de los módulos de cliente y administración. Selecciona “Ampliar captura” para verla aquí mismo, sin abrir otra pestaña.',
  'gallery.note': 'La galería incluye los módulos de cliente y administración; los identificadores personales y la dirección se sustituyeron por valores genéricos.',
  'status.admin': 'Dashboard con indicadores; gestión de productos y existencias; pedidos y actualización de estados; consulta de clientes e historial de ingresos de mercadería.',
};

export function mergeSiteContent(saved: SiteContent): SiteContent {
  const content = { ...siteContentDefaults, ...saved };

  // Conserva el video previo como recorrido del usuario y actualiza el antiguo texto de marcador.
  if (!saved['demo.video.user'] && saved['demo.video']) content['demo.video.user'] = saved['demo.video'];
  if (saved['demo.title'] === 'Una mirada al flujo completo.') content['demo.title'] = siteContentDefaults['demo.title'];
  if (saved['demo.description'] === previousDemoDescription) content['demo.description'] = siteContentDefaults['demo.description'];
  for (const [key, previousDefault] of Object.entries(previousDefaults)) {
    if (saved[key] === previousDefault) content[key] = siteContentDefaults[key];
  }

  return content;
}
