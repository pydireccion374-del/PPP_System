
import type { BudgetRequest, User } from '@/lib/types';

export const users: { [key: string]: User } = {
  alice: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=A', email: 'alice@example.com', role: 'user' },
  bob: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=B', email: 'bob@example.com', role: 'user' },
  charlie: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=C', email: 'charlie@example.com', role: 'user' },
  diana: { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=D', email: 'diana@example.com', role: 'user' },
  eve: { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=E', email: 'eve@example.com', role: 'user' },
  frank: { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=F', email: 'frank@example.com', role: 'user' },
  eurys: { name: 'Eurys Paredes', avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff', email: 'eurys.paredes@cultura.gob.do', role: 'admin' },
  'jack.b': { name: 'Jack Black', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack.b@cultura.gob.do', role: 'user' },
};

export const initialRequests: Omit<BudgetRequest, 'id'>[] = [
    {
        area: 'Viceministerio de Identidad Cultural y Ciudadanía',
        proyecto: 'Desfile Nacional de Carnaval',
        amount: 1675000,
        approvedAmount: 1675000,
        currency: 'DOP',
        justification: 'Presupuesto ajustado para la logística del Desfile Nacional de Carnaval, enfocándose en elementos esenciales para asegurar la viabilidad del evento con un presupuesto reducido. Cubre principalmente el alquiler de sonido y la contratación de jurados y presentadores, que son cruciales para el desarrollo del desfile.',
        antecedentes: 'El año pasado, el evento se realizó con un presupuesto mayor, pero este año se han optimizado los costos sin sacrificar la calidad del desfile. Se cuenta con la experiencia previa para una ejecución eficiente.',
        requester: users.charlie,
        createdAt: '2024-08-15T10:00:00Z',
        startDate: '2024-09-01T00:00:00Z',
        endDate: '2024-09-05T00:00:00Z',
        status: 'Approved',
        supportingDocumentationUrls: [],
        comments: [
            { user: users.eurys, text: 'Aprobado con el monto ajustado.', createdAt: '2024-08-16T11:00:00Z' },
        ],
        items: [
            { accountId: '2.2.5.2.02', name: 'Alquileres de equipos eléctricos', detail: 'Alquiler de sistema de sonido para el desfile', quantity: 1, unitPrice: 125000, total: 125000 },
            { accountId: '2.2.8.7.01', name: 'Servicios Técnicos y Profesionales', detail: 'Contratación de presentadores y jurado calificador', quantity: 1, unitPrice: 300000, total: 300000 },
            { accountId: '2.4.1.3.01', name: 'Premios literarios, deportivos y culturales', detail: 'Premios para comparsas ganadoras', quantity: 1, unitPrice: 1250000, total: 1250000 },
        ]
    },
    {
        area: 'Viceministerio de Industrias Culturales',
        proyecto: 'Feria Nacional de Artesanía FENART',
        amount: 1325000,
        currency: 'DOP',
        justification: 'Solicitud de fondos para la organización de la Feria Nacional de Artesanía (FENART), incluyendo alquiler de espacio, logística, promoción y premios para los artesanos destacados. Este evento es clave para la visibilidad y comercialización del sector artesanal del país.',
        requester: users.diana,
        createdAt: '2024-08-10T14:00:00Z',
        startDate: '2024-10-20T00:00:00Z',
        endDate: '2024-10-23T00:00:00Z',
        status: 'Pending',
        supportingDocumentationUrls: [],
        comments: [],
        items: [
            { accountId: '2.2.5.1.01', name: 'Alquileres y rentas de edificaciones y locales', detail: 'Alquiler de espacio ferial (3 días)', quantity: 1, total: 450000, unitPrice: 450000 },
            { accountId: '2.2.7.3.01', name: 'Instalaciones temporales', detail: 'Montaje y desmontaje de stands y tarima', quantity: 1, total: 300000, unitPrice: 300000 },
            { accountId: '2.2.2.1.01', name: 'Publicidad y propaganda', detail: 'Campaña publicitaria en medios digitales y tradicionales', quantity: 1, total: 200000, unitPrice: 200000 },
            { accountId: '2.4.1.3.01', name: 'Premios literarios, deportivos y culturales', detail: 'Premios en metálico para artesanos ganadores', quantity: 1, total: 150000, unitPrice: 150000 },
            { accountId: '2.2.8.6.01', name: 'Eventos generales', detail: 'Logística de evento (sonido, luces, seguridad)', quantity: 1, total: 100000, unitPrice: 100000 },
            { accountId: '2.2.9.2.03', name: 'Servicios de catering', detail: 'Catering para acto de inauguración y personal', quantity: 1, total: 75000, unitPrice: 75000 },
            { accountId: '2.2.2.2.01', name: 'Impresión, encuadernación y rotulación', detail: 'Material impreso (afiches, volantes, catálogos)', quantity: 1, total: 50000, unitPrice: 50000 },
        ],
    },
    {
      area: 'Viceministerio de Patrimonio Cultural',
      proyecto: 'Puesta en Valor Ingenio Boca de Nigua',
      amount: 3200000,
      currency: 'DOP',
      justification: 'Fondos requeridos para la ejecución del proyecto de Puesta en Valor del Ingenio Boca de Nigua. Las actividades incluyen trabajos de conservación y restauración, investigación arqueológica, habilitación de senderos, señalética interpretativa y un componente de desarrollo comunitario para integrar a la población local en la gestión y beneficio del sitio patrimonial.',
      requester: users.eve,
      createdAt: '2024-08-05T11:00:00Z',
      startDate: '2024-09-15T00:00:00Z',
      endDate: '2025-03-15T00:00:00Z',
      status: 'Pending',
      supportingDocumentationUrls: [],
      comments: [],
      items: [
        { accountId: '2.7.1.2.01', name: 'Obras para edificación no residencial', detail: 'Restauración y consolidación de ruinas', quantity: 1, total: 1500000, unitPrice: 1500000 },
        { accountId: '2.2.8.7.01', name: 'Servicios Técnicos y Profesionales', detail: 'Estudio arqueológico y supervisión', quantity: 1, total: 400000, unitPrice: 400000 },
        { accountId: '2.7.2.7.01', name: 'Obras urbanísticas', detail: 'Construcción de senderos interpretativos y miradores', quantity: 1, total: 600000, unitPrice: 600000 },
        { accountId: '2.2.2.2.01', name: 'Impresión, encuadernación y rotulación', detail: 'Diseño e instalación de señalética del sitio', quantity: 1, total: 250000, unitPrice: 250000 },
        { accountId: '2.2.8.7.04', name: 'Servicios de capacitación', detail: 'Talleres de capacitación para guías locales', quantity: 3, total: 150000, unitPrice: 50000 },
        { accountId: '2.7.1.4.01', name: 'Mejoras de tierras y terrenas', detail: 'Paisajismo y reforestación con especies nativas', quantity: 1, total: 200000, unitPrice: 200000 },
        { accountId: '2.2.7.1.03', name: 'Limpieza y desmolezamiento de tierras y terrenos', detail: 'Limpieza general del terreno', quantity: 1, total: 100000, unitPrice: 100000 },
      ]
    },
    {
      area: 'Dirección de Comunicaciones',
      proyecto: 'Crear página web para la iniciativa "El poder de las buenas palabras"',
      amount: 550000,
      approvedAmount: 550000,
      currency: 'DOP',
      justification: 'Fondos para el desarrollo y lanzamiento de la nueva página web de la iniciativa, incluyendo diseño, programación y contenido inicial. Es fundamental para ampliar el alcance de la campaña.',
      requester: users.alice,
      createdAt: '2024-07-28T10:00:00Z',
      startDate: '2024-08-01T00:00:00Z',
      endDate: '2024-10-31T00:00:00Z',
      status: 'Approved',
      supportingDocumentationUrls: ['https://example.com/web-proposal.pdf'],
      comments: [
        { user: users.eurys, text: 'Aprobado. Proceder según lo planeado.', createdAt: '2024-07-29T11:00:00Z' },
      ],
      items: [
          { accountId: '2.6.8.3.01', name: 'Programas de informática', detail: 'Desarrollo de página web', quantity: 1, total: 350000, unitPrice: 350000 },
          { accountId: '2.2.8.7.06', name: 'Otros servicios técnicos profesionales', detail: 'Contratación de diseñador y creador de contenido', quantity: 1, total: 200000, unitPrice: 200000 },
      ]
    },
    {
      area: 'Dirección de Tecnología de la Información y Comunicaciones',
      proyecto: 'Restructuración y Mejora del Data Center - SEDE',
      amount: 450000,
      currency: 'DOP',
      justification: 'Adquisición de nuevos servidores para mejorar la capacidad y rendimiento del Data Center. El hardware actual está llegando al final de su vida útil y necesitamos asegurar la continuidad del servicio.',
      requester: users.bob,
      createdAt: '2024-07-25T14:30:00Z',
      startDate: '2024-08-01T00:00:00Z',
      endDate: '2024-08-30T00:00:00Z',
      status: 'En revisión',
      supportingDocumentationUrls: ['https://example.com/server-quotes.xlsx'],
      comments: [
        { user: users.eurys, text: 'La solicitud está siendo revisada por un administrador.', createdAt: '2024-07-26T10:00:00Z' }
      ],
      items: [
          { accountId: '2.6.1.3.01', name: 'Equipos de tecnología de la información y comunicación', detail: '2 Servidores Dell PowerEdge', quantity: 2, total: 450000, unitPrice: 225000 },
      ]
    },
    {
      area: 'Viceministerio de Identidad Cultural y Ciudadanía',
      proyecto: 'XXVII Feria Internacional del Libro de Santo Domingo 2025',
      amount: 2500000,
      currency: 'DOP',
      justification: 'Presupuesto inicial para la contratación de pabellones y logística básica para la Feria del Libro. Se necesita aprobación para iniciar los contratos con proveedores internacionales.',
      requester: users.charlie,
      createdAt: '2024-07-20T09:00:00Z',
      startDate: '2025-04-23T00:00:00Z',
      endDate: '2025-05-04T00:00:00Z',
      status: 'Modificación',
      supportingDocumentationUrls: [],
      comments: [
        { user: users.eurys, text: 'Se necesita un desglose más detallado de los costos de los pabellones y un plan de contingencia. Por favor, adjuntar cotizaciones de al menos 3 proveedores.', createdAt: '2024-07-21T15:00:00Z'}
      ],
      items: [
          { accountId: '2.2.5.8.01', name: 'Otros alquileres', detail: 'Alquiler de pabellones internacionales', quantity: 5, total: 2000000, unitPrice: 400000 },
          { accountId: '2.2.8.6.01', name: 'Eventos generales', detail: 'Logística y coordinación general', quantity: 1, total: 500000, unitPrice: 500000 },
      ]
    },
    {
      area: 'Dirección de Recursos Humanos',
      proyecto: 'Detección, planificación y ejecución del Plan Anual de Capacitacion (PAC) MINC 2025',
      amount: 200000,
      approvedAmount: 200000,
      currency: 'DOP',
      justification: 'Contratación de servicios de catering y alquiler de locación para las jornadas de capacitación del personal. Se ha reducido el alcance para ajustar el presupuesto.',
      requester: users.alice,
      createdAt: '2024-06-15T11:00:00Z',
      startDate: '2024-07-01T00:00:00Z',
      endDate: '2024-11-30T00:00:00Z',
      status: 'Approved',
      supportingDocumentationUrls: ['https://example.com/training-venue-quotes.pdf'],
      comments: [
        { user: users.eurys, text: 'Aprobado con reducción. Priorizar capacitaciones esenciales.', createdAt: '2024-06-16T10:00:00Z' },
      ],
      items: [
          { accountId: '2.2.5.1.01', name: 'Alquileres y rentas de edificaciones y locales', detail: 'Alquiler de salón de conferencias', quantity: 1, total: 150000, unitPrice: 150000 },
          { accountId: '2.2.9.2.03', name: 'Servicios de catering', detail: 'Servicio de catering para 50 personas', quantity: 1, total: 50000, unitPrice: 50000 },
      ],
    },
    {
      area: 'Dirección de Recursos Humanos',
      proyecto: 'Organizar Concursos Públicos',
      amount: 500000,
      currency: 'DOP',
      justification: 'Implementación de un nuevo programa de bonificación por desempeño para todos los empleados. Se busca incentivar la productividad y el cumplimiento de metas.',
      requester: users.alice,
      createdAt: '2024-05-10T09:00:00Z',
      startDate: '2025-01-01T00:00:00Z',
      endDate: '2025-12-31T00:00:00Z',
      status: 'Rejected',
      supportingDocumentationUrls: [],
      comments: [
        { user: users.eurys, text: 'Rechazado. La política de bonificación actual sigue vigente. No hay presupuesto aprobado para un nuevo programa este año fiscal.', createdAt: '2024-05-10T14:00:00Z' },
      ],
      items: [
          { accountId: '2.1.4.1.01', name: 'Bonificaciones', detail: 'Fondo para bonos por desempeño', quantity: 1, total: 500000, unitPrice: 500000 },
      ],
    },
     {
      area: 'Dirección Administrativa',
      proyecto: 'Señalización de la Sede Central',
      amount: 150000,
      currency: 'DOP',
      justification: 'Renovación de mobiliario para el área de recepción. Completado el año pasado.',
      requester: users.charlie,
      createdAt: '2023-11-20T11:00:00Z',
      startDate: '2023-12-01T00:00:00Z',
      endDate: '2023-12-20T00:00:00Z',
      status: 'Archived',
      supportingDocumentationUrls: [],
      comments: [
          { user: users.eurys, text: 'Solicitud aprobada y completada. Archivando registro.', createdAt: '2023-11-22T10:00:00Z' }
      ],
      items: [
          { accountId: '2.6.1.1.01', name: 'Muebles, equipos de oficina y estantería', detail: 'Compra de 5 sillas y 2 escritorios', quantity: 1, total: 150000, unitPrice: 150000 },
      ],
    },
  ];
