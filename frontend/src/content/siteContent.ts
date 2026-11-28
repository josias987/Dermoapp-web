import schema from './schema.json';

export type SiteContent = Record<string, string>;

export const siteContentDefaults = Object.fromEntries(
  schema.flatMap((group) => group.fields.map((field) => [field.key, field.default])),
) as SiteContent;

const previousDemoDescription = 'Agregar aquí el video explicativo: inicio de sesión, recorrido por las funciones del cliente y demostración del panel administrador.';

export function mergeSiteContent(saved: SiteContent): SiteContent {
  const content = { ...siteContentDefaults, ...saved };

  // Conserva el video previo como recorrido del usuario y actualiza el antiguo texto de marcador.
  if (!saved['demo.video.user'] && saved['demo.video']) content['demo.video.user'] = saved['demo.video'];
  if (saved['demo.title'] === 'Una mirada al flujo completo.') content['demo.title'] = siteContentDefaults['demo.title'];
  if (saved['demo.description'] === previousDemoDescription) content['demo.description'] = siteContentDefaults['demo.description'];

  return content;
}
