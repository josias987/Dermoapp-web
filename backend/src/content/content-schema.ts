export type ContentFieldType = 'text' | 'textarea' | 'video' | 'image';
export interface ContentField { key: string; label: string; type: ContentFieldType; default: string }
export const contentGroups: { name: string; fields: ContentField[] }[] = [
  {
    "name": "Datos de página",
    "fields": [
      {
        "key": "meta.home.title",
        "label": "Título del navegador · portada",
        "type": "text",
        "default": "DermoApp | Proyecto móvil"
      },
      {
        "key": "meta.home.description",
        "label": "Descripción para buscadores · portada",
        "type": "textarea",
        "default": "DermoApp: prototipo móvil académico para consultar productos, gestionar pedidos y apoyar el control de inventario."
      },
      {
        "key": "meta.gallery.title",
        "label": "Título del navegador · galería",
        "type": "text",
        "default": "Galería de pantallas | DermoApp"
      }
    ]
  },
  {
    "name": "Portada",
    "fields": [
      {
        "key": "hero.eyebrow",
        "label": "Texto superior",
        "type": "text",
        "default": "Proyecto académico · Aplicación Android"
      },
      {
        "key": "hero.title.before",
        "label": "Título principal (inicio)",
        "type": "text",
        "default": "Una forma más clara de"
      },
      {
        "key": "hero.title.highlight",
        "label": "Título principal (frase destacada)",
        "type": "text",
        "default": "consultar, pedir"
      },
      {
        "key": "hero.title.after",
        "label": "Título principal (final)",
        "type": "text",
        "default": "y gestionar productos."
      },
      {
        "key": "hero.description",
        "label": "Descripción de portada",
        "type": "textarea",
        "default": "DermoApp reúne el catálogo, los pedidos y herramientas de inventario en un prototipo móvil pensado para el contexto de una empresa de dermocosmética."
      },
      {
        "key": "hero.caption",
        "label": "Pie de la captura principal",
        "type": "text",
        "default": "Captura real del prototipo · Android"
      }
    ]
  },
  {
    "name": "Proyecto",
    "fields": [
      {
        "key": "about.title",
        "label": "Título",
        "type": "text",
        "default": "Del proceso diario a una experiencia móvil conectada."
      },
      {
        "key": "about.lead",
        "label": "Resumen destacado",
        "type": "textarea",
        "default": "DermoApp es un prototipo funcional Android para el proceso de recepción de pedidos y actualización de stock en una empresa del sector dermocosmético."
      },
      {
        "key": "about.description",
        "label": "Descripción del problema y la solución",
        "type": "textarea",
        "default": "La necesidad identificada es ofrecer un canal móvil para que los clientes consulten productos y registren pedidos, mientras el administrador revisa su atención y mantiene actualizadas las existencias. El impacto en tiempos o errores de la operación real todavía no se ha medido."
      },
      {
        "key": "about.objective",
        "label": "Objetivo del proyecto",
        "type": "textarea",
        "default": "Desarrollar y validar un prototipo donde el cliente consulte el catálogo y registre pedidos, y el administrador gestione pedidos, productos y existencias mediante Supabase."
      }
    ]
  },
  {
    "name": "Funcionalidades",
    "fields": [
      {
        "key": "features.eyebrow",
        "label": "Etiqueta de sección",
        "type": "text",
        "default": "02 — Funcionalidades"
      },
      {
        "key": "features.title",
        "label": "Título de la sección",
        "type": "text",
        "default": "Dos roles. Un mismo proceso."
      },
      {
        "key": "features.description",
        "label": "Descripción",
        "type": "textarea",
        "default": "La aplicación organiza la experiencia según las tareas del cliente y del administrador."
      },
      {
        "key": "features.client.title",
        "label": "Título del rol cliente",
        "type": "text",
        "default": "Para el cliente"
      },
      {
        "key": "features.client.intro",
        "label": "Descripción del rol cliente",
        "type": "textarea",
        "default": "Explorar productos y preparar un pedido desde el teléfono."
      },
      {
        "key": "features.client.1",
        "label": "Función de cliente 1",
        "type": "text",
        "default": "Crear cuenta e iniciar sesión, incluido Google en modo de prueba"
      },
      {
        "key": "features.client.2",
        "label": "Función de cliente 2",
        "type": "text",
        "default": "Buscar y explorar el catálogo por categorías"
      },
      {
        "key": "features.client.3",
        "label": "Función de cliente 3",
        "type": "text",
        "default": "Revisar el carrito y elegir delivery o recojo"
      },
      {
        "key": "features.client.4",
        "label": "Función de cliente 4",
        "type": "text",
        "default": "Consultar pedidos y actualizar sus datos, correo, contraseña y foto de perfil"
      },
      {
        "key": "features.client.foot",
        "label": "Resumen del rol cliente",
        "type": "text",
        "default": "Catálogo · Carrito · Pedidos · Perfil"
      },
      {
        "key": "features.admin.title",
        "label": "Título del rol administrador",
        "type": "text",
        "default": "Para el administrador"
      },
      {
        "key": "features.admin.intro",
        "label": "Descripción del rol administrador",
        "type": "textarea",
        "default": "Revisar la operación del prototipo desde las herramientas administrativas."
      },
      {
        "key": "features.admin.1",
        "label": "Función de administrador 1",
        "type": "text",
        "default": "Gestionar productos y existencias"
      },
      {
        "key": "features.admin.2",
        "label": "Función de administrador 2",
        "type": "text",
        "default": "Revisar pedidos y actualizar su estado"
      },
      {
        "key": "features.admin.3",
        "label": "Función de administrador 3",
        "type": "text",
        "default": "Consultar indicadores de inventario"
      },
      {
        "key": "features.admin.4",
        "label": "Función de administrador 4",
        "type": "text",
        "default": "Revisar clientes e información de ingresos"
      },
      {
        "key": "features.admin.foot",
        "label": "Resumen del rol administrador",
        "type": "text",
        "default": "Resumen · Productos · Pedidos · Ingresos"
      },
      {
        "key": "process.label",
        "label": "Etiqueta del flujo",
        "type": "text",
        "default": "FLUJO PRINCIPAL"
      },
      {
        "key": "process.title",
        "label": "Título del flujo",
        "type": "text",
        "default": "Del catálogo al seguimiento"
      },
      {
        "key": "process.1.title",
        "label": "Paso 1 · título",
        "type": "text",
        "default": "Consultar"
      },
      {
        "key": "process.1.description",
        "label": "Paso 1 · detalle",
        "type": "text",
        "default": "Catálogo y disponibilidad"
      },
      {
        "key": "process.2.title",
        "label": "Paso 2 · título",
        "type": "text",
        "default": "Registrar"
      },
      {
        "key": "process.2.description",
        "label": "Paso 2 · detalle",
        "type": "text",
        "default": "Pedido y validación de stock"
      },
      {
        "key": "process.3.title",
        "label": "Paso 3 · título",
        "type": "text",
        "default": "Atender"
      },
      {
        "key": "process.3.description",
        "label": "Paso 3 · detalle",
        "type": "text",
        "default": "Administrador actualiza estado"
      },
      {
        "key": "process.4.title",
        "label": "Paso 4 · título",
        "type": "text",
        "default": "Actualizar"
      },
      {
        "key": "process.4.description",
        "label": "Paso 4 · detalle",
        "type": "text",
        "default": "Cancelación válida repone stock"
      }
    ]
  },
  {
    "name": "Arquitectura",
    "fields": [
      {
        "key": "architecture.eyebrow",
        "label": "Etiqueta de sección",
        "type": "text",
        "default": "03 — Arquitectura"
      },
      {
        "key": "architecture.title",
        "label": "Título",
        "type": "text",
        "default": "Así se organiza y recorre la información."
      },
      {
        "key": "architecture.description",
        "label": "Descripción",
        "type": "textarea",
        "default": "DermoApp separa pantallas, modelos y acceso a datos. La interfaz no consulta directamente las tablas: las operaciones pasan por el dominio y los repositorios antes de llegar a Supabase."
      },
      {
        "key": "architecture.presentation.title",
        "label": "Capa presentación · título",
        "type": "text",
        "default": "Presentación"
      },
      {
        "key": "architecture.presentation.description",
        "label": "Capa presentación · descripción",
        "type": "textarea",
        "default": "Activities muestran el catálogo, carrito, perfil, pedidos y panel de administración; capturan acciones y presentan respuestas."
      },
      {
        "key": "architecture.domain.title",
        "label": "Capa dominio · título",
        "type": "text",
        "default": "Dominio"
      },
      {
        "key": "architecture.domain.description",
        "label": "Capa dominio · descripción",
        "type": "textarea",
        "default": "Define entidades como Producto, Pedido, Cliente e Ingreso, y las operaciones que la app necesita, sin depender de Supabase."
      },
      {
        "key": "architecture.data.title",
        "label": "Capa datos · título",
        "type": "text",
        "default": "Datos"
      },
      {
        "key": "architecture.data.description",
        "label": "Capa datos · descripción",
        "type": "textarea",
        "default": "El repositorio implementa los contratos, obtiene o envía datos y convierte los DTO recibidos en modelos del dominio."
      },
      {
        "key": "architecture.services.title",
        "label": "Servicios · título",
        "type": "text",
        "default": "Servicios"
      },
      {
        "key": "architecture.services.description",
        "label": "Servicios · descripción",
        "type": "textarea",
        "default": "Supabase autentica y persiste; Google Maps permite seleccionar visualmente el punto de entrega."
      },
      {
        "key": "architecture.support.title",
        "label": "Composición y utilidades · título",
        "type": "text",
        "default": "Composición y utilidades compartidas"
      },
      {
        "key": "architecture.support.description",
        "label": "Composición y utilidades · detalle",
        "type": "textarea",
        "default": "di/AppContainer inicializa Supabase y conecta manualmente los casos de uso con sus repositorios. core concentra funciones comunes, como compresión de imágenes, carrito, fechas, diálogos y ubicación fija de recojo."
      },
      {
        "key": "architecture.storage.title",
        "label": "Imágenes y Storage · título",
        "type": "text",
        "default": "Imágenes separadas de los registros"
      },
      {
        "key": "architecture.storage.description",
        "label": "Imágenes y Storage · detalle",
        "type": "textarea",
        "default": "Las imágenes se comprimen como JPEG y se suben a Storage. La base de datos conserva su ruta o URL; las imágenes Base64 antiguas se mantienen solo para completar su migración."
      },
      {
        "key": "architecture.flow.title",
        "label": "Flujo de pedido · título",
        "type": "text",
        "default": "Qué ocurre al confirmar un pedido"
      },
      {
        "key": "architecture.flow.description",
        "label": "Flujo de pedido · resumen",
        "type": "textarea",
        "default": "El stock se valida otra vez en el backend justo al registrar la compra."
      },
      {
        "key": "architecture.flow.detail",
        "label": "Flujo de pedido · nota técnica",
        "type": "textarea",
        "default": "Control en PostgreSQL: la función bloquea el producto mientras valida su existencia; la cancelación permitida repone las unidades. Las políticas RLS limitan el acceso a los registros según el usuario y su rol."
      }
    ]
  },
  {
    "name": "Galería",
    "fields": [
      {
        "key": "gallery.page.eyebrow",
        "label": "Página de galería · etiqueta",
        "type": "text",
        "default": "DERMOAPP · GALERÍA DEL PROTOTIPO"
      },
      {
        "key": "gallery.page.title",
        "label": "Página de galería · título",
        "type": "text",
        "default": "Un recorrido por la aplicación."
      },
      {
        "key": "gallery.page.description",
        "label": "Página de galería · introducción",
        "type": "textarea",
        "default": "Capturas reales de los módulos de cliente y administración. Selecciona “Ampliar captura” para verla aquí mismo, sin abrir otra pestaña."
      },
      {
        "key": "gallery.eyebrow",
        "label": "Etiqueta de sección",
        "type": "text",
        "default": "04 — Evidencias del prototipo"
      },
      {
        "key": "gallery.title",
        "label": "Título de la sección",
        "type": "text",
        "default": "La aplicación, en sus pantallas."
      },
      {
        "key": "gallery.description",
        "label": "Descripción de la sección",
        "type": "textarea",
        "default": "Una selección de pantallas reales del prototipo. Abre la galería para ver la descripción de cada función."
      },
      {
        "key": "gallery.note",
        "label": "Nota bajo las capturas",
        "type": "textarea",
        "default": "La galería incluye los módulos de cliente y administración; los identificadores personales y la dirección se sustituyeron por valores genéricos."
      },
      {
        "key": "gallery.catalog.title",
        "label": "Catálogo · título",
        "type": "text",
        "default": "Consulta de productos"
      },
      {
        "key": "gallery.catalog.description",
        "label": "Catálogo · descripción",
        "type": "textarea",
        "default": "El cliente navega las categorías y revisa el catálogo antes de preparar su pedido."
      },
      {
        "key": "gallery.catalog-scroll.title",
        "label": "Recorrido del catálogo · título",
        "type": "text",
        "default": "Recorrido por el catálogo"
      },
      {
        "key": "gallery.catalog-scroll.description",
        "label": "Recorrido del catálogo · descripción",
        "type": "textarea",
        "default": "La segunda captura muestra otra posición de la lista de productos mientras se recorre el catálogo."
      },
      {
        "key": "gallery.cart.title",
        "label": "Carrito · título",
        "type": "text",
        "default": "Revisión del carrito"
      },
      {
        "key": "gallery.cart.description",
        "label": "Carrito · descripción",
        "type": "textarea",
        "default": "Antes de confirmar, el cliente revisa cantidades, disponibilidad y costo de los productos."
      },
      {
        "key": "gallery.checkout.title",
        "label": "Pago y entrega · título",
        "type": "text",
        "default": "Pago y entrega"
      },
      {
        "key": "gallery.checkout.description",
        "label": "Pago y entrega · descripción",
        "type": "textarea",
        "default": "El cliente selecciona cómo pagará y si recogerá el pedido o solicitará delivery."
      },
      {
        "key": "gallery.location.title",
        "label": "Mapa · título",
        "type": "text",
        "default": "Selección de ubicación"
      },
      {
        "key": "gallery.location.description",
        "label": "Mapa · descripción",
        "type": "textarea",
        "default": "En delivery, el cliente mueve el mapa y selecciona el punto donde recibirá el pedido."
      },
      {
        "key": "gallery.profile.title",
        "label": "Perfil · título",
        "type": "text",
        "default": "Datos del perfil"
      },
      {
        "key": "gallery.profile.description",
        "label": "Perfil · descripción",
        "type": "textarea",
        "default": "El perfil reúne la cuenta, un resumen de pedidos y los campos personales administrados por el usuario."
      },
      {
        "key": "gallery.security.title",
        "label": "Seguridad del perfil · título",
        "type": "text",
        "default": "Seguridad de la cuenta"
      },
      {
        "key": "gallery.security.description",
        "label": "Seguridad del perfil · descripción",
        "type": "textarea",
        "default": "Desde el perfil, el cliente gestiona sus credenciales, consulta pedidos y accede a soporte."
      },
      {
        "key": "gallery.client-orders.title",
        "label": "Pedidos del cliente · título",
        "type": "text",
        "default": "Historial de pedidos"
      },
      {
        "key": "gallery.client-orders.description",
        "label": "Pedidos del cliente · descripción",
        "type": "textarea",
        "default": "El cliente revisa pedidos anteriores y distingue sus estados, fechas y totales."
      },
      {
        "key": "gallery.dashboard.title",
        "label": "Dashboard · título",
        "type": "text",
        "default": "Resumen de la tienda"
      },
      {
        "key": "gallery.dashboard.description",
        "label": "Dashboard · descripción",
        "type": "textarea",
        "default": "El dashboard agrupa indicadores para revisar ventas, pedidos pendientes y rendimiento del mes."
      },
      {
        "key": "gallery.inventory.title",
        "label": "Inventario · título",
        "type": "text",
        "default": "Productos por reponer"
      },
      {
        "key": "gallery.inventory.description",
        "label": "Inventario · descripción",
        "type": "textarea",
        "default": "Los indicadores visuales ayudan a detectar rápidamente productos agotados o con stock bajo."
      },
      {
        "key": "gallery.admin-orders.title",
        "label": "Pedidos de administración · título",
        "type": "text",
        "default": "Seguimiento de pedidos"
      },
      {
        "key": "gallery.admin-orders.description",
        "label": "Pedidos de administración · descripción",
        "type": "textarea",
        "default": "El administrador filtra los pedidos por estado y revisa el detalle, producto e importe."
      },
      {
        "key": "gallery.customers.title",
        "label": "Clientes · título",
        "type": "text",
        "default": "Gestión de clientes"
      },
      {
        "key": "gallery.customers.description",
        "label": "Clientes · descripción",
        "type": "textarea",
        "default": "El administrador consulta el listado y dispone de búsqueda por distintos campos del cliente."
      },
      {
        "key": "gallery.incomes.title",
        "label": "Ingresos · título",
        "type": "text",
        "default": "Ingresos de mercadería"
      },
      {
        "key": "gallery.incomes.description",
        "label": "Ingresos · descripción",
        "type": "textarea",
        "default": "El historial permite revisar movimientos de entrada, producto, proveedor y unidades recibidas."
      },
      {
        "key": "image.logo",
        "label": "Marca · Logo de DermoApp",
        "type": "image",
        "default": "assets/logo-dermoapp.png"
      },
      {
        "key": "image.hero",
        "label": "Portada · Captura principal",
        "type": "image",
        "default": "assets/catalogo-cliente.png"
      },
      {
        "key": "image.catalog",
        "label": "Galería · Captura del catálogo",
        "type": "image",
        "default": "assets/catalogo-cliente.png"
      },
      {
        "key": "image.catalog-scroll",
        "label": "Galería · Recorrido del catálogo",
        "type": "image",
        "default": "assets/catalogo-scroll.png"
      },
      {
        "key": "image.cart",
        "label": "Galería · Carrito de compras",
        "type": "image",
        "default": "assets/carrito-productos.png"
      },
      {
        "key": "image.checkout",
        "label": "Galería · Pago y entrega",
        "type": "image",
        "default": "assets/carrito-delivery-demo.png"
      },
      {
        "key": "image.location",
        "label": "Galería · Selección de ubicación",
        "type": "image",
        "default": "assets/selector-ubicacion.png"
      },
      {
        "key": "image.profile",
        "label": "Galería · Perfil del cliente",
        "type": "image",
        "default": "assets/perfil-datos-demo.png"
      },
      {
        "key": "image.security",
        "label": "Galería · Seguridad de cuenta",
        "type": "image",
        "default": "assets/perfil-seguridad.png"
      },
      {
        "key": "image.client-orders",
        "label": "Galería · Pedidos del cliente",
        "type": "image",
        "default": "assets/pedidos-cliente-demo.png"
      },
      {
        "key": "image.dashboard",
        "label": "Galería · Dashboard administrativo",
        "type": "image",
        "default": "assets/dashboard-admin.png"
      },
      {
        "key": "image.inventory",
        "label": "Galería · Estado del inventario",
        "type": "image",
        "default": "assets/inventario-admin.png"
      },
      {
        "key": "image.admin-orders",
        "label": "Galería · Pedidos de administración",
        "type": "image",
        "default": "assets/pedidos-admin-demo.png"
      },
      {
        "key": "image.customers",
        "label": "Galería · Gestión de clientes",
        "type": "image",
        "default": "assets/clientes-admin-demo.png"
      },
      {
        "key": "image.incomes",
        "label": "Galería · Ingresos de mercadería",
        "type": "image",
        "default": "assets/ingresos-demo.png"
      }
    ]
  },
  {
    "name": "Demostración y créditos",
    "fields": [
      {
        "key": "demo.eyebrow",
        "label": "Etiqueta de sección",
        "type": "text",
        "default": "05 — Demostración"
      },
      {
        "key": "demo.title",
        "label": "Título de demostración",
        "type": "text",
        "default": "Una mirada al flujo completo."
      },
      {
        "key": "demo.description",
        "label": "Descripción del video",
        "type": "textarea",
        "default": "Agregar aquí el video explicativo: inicio de sesión, recorrido por las funciones del cliente y demostración del panel administrador."
      },
      {
        "key": "demo.placeholder.title",
        "label": "Texto del recuadro de video",
        "type": "text",
        "default": "Video demostrativo"
      },
      {
        "key": "demo.placeholder.description",
        "label": "Nota si todavía no hay video",
        "type": "text",
        "default": "Enlace pendiente de agregar por el autor antes de publicar"
      },
      {
        "key": "demo.video",
        "label": "Video demostrativo · archivo local",
        "type": "video",
        "default": ""
      },
      {
        "key": "footer.author",
        "label": "Nombre para los créditos",
        "type": "text",
        "default": "Samuel Villacorta Meza"
      },
      {
        "key": "footer.course",
        "label": "Curso e institución",
        "type": "text",
        "default": "Programación Móvil · Universidad de Ciencias y Humanidades (UCH)"
      }
    ]
  },
  {
    "name": "Estado del proyecto",
    "fields": [
      {
        "key": "status.eyebrow",
        "label": "Etiqueta de sección",
        "type": "text",
        "default": "06 — Estado del proyecto"
      },
      {
        "key": "status.title",
        "label": "Título de la sección",
        "type": "text",
        "default": "Qué está construido y qué falta validar."
      },
      {
        "key": "status.description",
        "label": "Resumen del estado",
        "type": "textarea",
        "default": "DermoApp ya permite recorrer los flujos principales en el prototipo. El equipo completó las pruebas no funcionales y reporta resultados satisfactorios; el impacto en una operación real aún no se ha medido."
      },
      {
        "key": "status.client",
        "label": "Funciones para clientes",
        "type": "textarea",
        "default": "Registro e inicio de sesión; catálogo con búsqueda y categorías; carrito; selección de delivery o recojo; mapa para marcar el punto; pedidos; perfil editable, cambio de correo y contraseña, y foto de perfil."
      },
      {
        "key": "status.admin",
        "label": "Funciones administrativas",
        "type": "textarea",
        "default": "Dashboard con indicadores; gestión de productos y existencias; pedidos y actualización de estados; consulta de clientes e historial de ingresos de mercadería."
      },
      {
        "key": "status.tests",
        "label": "Resumen de pruebas no funcionales",
        "type": "textarea",
        "default": "El equipo completó las verificaciones previstas y reporta que la app respondió correctamente en estos escenarios: rotación, conectividad, tamaños de pantalla, permisos, instalación limpia, carga y fluidez."
      },
      {
        "key": "status.scope",
        "label": "Funciones fuera del alcance actual",
        "type": "textarea",
        "default": "No hay cobro integrado con tarjeta, emisión de comprobantes electrónicos, conexión con ERP/SUNAT ni cobertura geográfica configurada. El ahorro de tiempo y la reducción de errores tampoco se han medido con la empresa."
      },
      {
        "key": "status.note",
        "label": "Nota final de alcance",
        "type": "textarea",
        "default": "Las cifras visibles en las capturas corresponden a datos de demostración. Este estado describe el prototipo académico y no afirma resultados de operación comercial."
      }
    ]
  }
];
export const contentDefaults = Object.fromEntries(contentGroups.flatMap(group => group.fields.map(field => [field.key, field.default]))) as Record<string,string>;
