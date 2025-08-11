import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, AccountingAccount, Project } from '@/lib/types';

const users: { [key: string]: User } = {
  alice: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100.png' },
  bob: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100.png' },
  charlie: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100.png' },
  diana: { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100.png' },
  eve: { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100.png' },
  frank: { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100.png' },
};

export const areas: Area[] = [
    'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)',
    'Comisión Nacional Dominicana para la UNESCO',
    'Dirección Administrativa',
    'Dirección de Comunicaciones',
    'Dirección de Cultura Dominicana en el Exterior',
    'Dirección de Planificación y Desarrollo',
    'Dirección de Recursos Humanos',
    'Dirección de Revisión y Fiscalización',
    'Dirección de Tecnología de la Información y Comunicaciones',
    'Dirección Jurídica',
    'Gobernación Plaza de la Cultura',
    'Oficina de Acceso a la Información',
    'Viceministerio de Creatividad y Formación Artística',
    'Viceministerio de Desarrollo e Investigación Cultural',
    'Viceministerio de Identidad Cultural y Ciudadanía',
    'Viceministerio de Industrias Culturales',
    'Viceministerio de Patrimonio Cultural',
    'Viceministerio para la Descentralización y Coordinación Territorial',
]

export const areaDetails: Record<Area, AreaDetails> = {
    'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)': { manager: users.alice, budget: 100000 },
    'Comisión Nacional Dominicana para la UNESCO': { manager: users.bob, budget: 120000 },
    'Dirección Administrativa': { manager: users.charlie, budget: 200000 },
    'Dirección de Comunicaciones': { manager: users.diana, budget: 150000 },
    'Dirección de Cultura Dominicana en el Exterior': { manager: users.eve, budget: 180000 },
    'Dirección de Planificación y Desarrollo': { manager: users.frank, budget: 250000 },
    'Dirección de Recursos Humanos': { manager: users.alice, budget: 90000 },
    'Dirección de Revisión y Fiscalización': { manager: users.bob, budget: 110000 },
    'Dirección de Tecnología de la Información y Comunicaciones': { manager: users.charlie, budget: 300000 },
    'Dirección Jurídica': { manager: users.diana, budget: 80000 },
    'Gobernación Plaza de la Cultura': { manager: users.eve, budget: 130000 },
    'Oficina de Acceso a la Información': { manager: users.frank, budget: 70000 },
    'Viceministerio de Creatividad y Formación Artística': { manager: users.alice, budget: 220000 },
    'Viceministerio de Desarrollo e Investigación Cultural': { manager: users.bob, budget: 190000 },
    'Viceministerio de Identidad Cultural y Ciudadanía': { manager: users.charlie, budget: 160000 },
    'Viceministerio de Industrias Culturales': { manager: users.diana, budget: 140000 },
    'Viceministerio de Patrimonio Cultural': { manager: users.eve, budget: 280000 },
    'Viceministerio para la Descentralización y Coordinación Territorial': { manager: users.frank, budget: 170000 },
};

export const accountingAccounts: AccountingAccount[] = [
    { id: '5101', name: 'Sueldos y Salarios' },
    { id: '5102', name: 'Publicidad y Propaganda' },
    { id: '5103', name: 'Alquileres y Arrendamientos' },
    { id: '5104', name: 'Suministros de Oficina' },
    { id: '5105', name: 'Servicios Básicos (Agua, Luz, Teléfono)' },
    { id: '5201', name: 'Viáticos y Gastos de Viaje' },
    { id: '5202', name: 'Mantenimiento y Reparaciones' },
    { id: '5203', name: 'Honorarios Profesionales' },
    { id: '5204', name: 'Combustibles y Lubricantes' },
    { id: '1504', name: 'Equipo de Cómputo y Software' },
];

export const projects: Project[] = [
    { id: 'PROJ-001', name: 'Accesibilidad Física de la Sede Central', area: 'Dirección Administrativa', assignedAmount: 2000000.00 },
    { id: 'PROJ-002', name: 'Actividades artística, culturales,  musicales y educativas, para los dominicanas y dominicanos residente en el exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 2205000.00 },
    { id: 'PROJ-003', name: 'Actividades Culturales Plaza de la Cultura', area: 'Gobernación Plaza de la Cultura', assignedAmount: 500000.00 },
    { id: 'PROJ-004', name: 'Actualización del portal virtual del patrimonio cultural dominicano, declarado y declarable', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 200000.00 },
    { id: 'PROJ-005', name: 'Análisis de la recaudación de ITBIS e IRS por parte del Estado dominicano en el rubro de las industrias culturales', area: 'Viceministerio de Industrias Culturales' },
    { id: 'PROJ-006', name: 'Apertura de extensiones en Puerto Rico, Miami y Madrid', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 2835000.00 },
    { id: 'PROJ-007', name: 'Apertura de un nuevo Taller de Dibujo Artesanal', area: 'Viceministerio de Industrias Culturales', assignedAmount: 150000.00 },
    { id: 'PROJ-008', name: 'Armonía y valores (Taller La Décima en mi Barrio)', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 60000.00 },
    { id: 'PROJ-009', name: 'Aulas de Cultura y Ciudadanía', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 86500.00 },
    { id: 'PROJ-010', name: 'Autodiágnostico CAF y Plan de Mejora Modelo CAF 2025', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-011', name: 'Bazares Temáticos Artesanales', area: 'Viceministerio de Industrias Culturales', assignedAmount: 50000.00 },
    { id: 'PROJ-012', name: 'Calle Cultura', area: 'Viceministerio para la Descentralización y Coordinación Territorial', assignedAmount: 2800000.00 },
    { id: 'PROJ-013', name: 'Capacitación de Guías Locales para la difusión y promoción de la Guía de los Primeros Ingenios de América', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 160000.00 },
    { id: 'PROJ-014', name: 'Celebración de actividades conmemorativas en el Panteón de la Patria', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-015', name: 'Celebración de la Semana de Calidad', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-016', name: 'Celebración del congreso internacional por una cultura de integridad', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 335000.00 },
    { id: 'PROJ-017', name: 'Celebración del Día Mundial del Libro (23 de abril)', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 50000.00 },
    { id: 'PROJ-018', name: 'Celebración del Día Nacional del Larimar', area: 'Viceministerio de Industrias Culturales', assignedAmount: 400000.00 },
    { id: 'PROJ-019', name: 'Celebraciones para la valorización transmisión y promoción del Patrimonio Cultural Inmaterial Dominicano', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 500000.00 },
    { id: 'PROJ-020', name: 'Censo Nacional de Animadores Socioculturales', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 100000.00 },
    { id: 'PROJ-021', name: 'Ciclo de cine dominicano', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 315000.00 },
    { id: 'PROJ-022', name: 'Ciclo folklorico dominicano en el exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 630000.00 },
    { id: 'PROJ-023', name: 'Circuito Artesanal', area: 'Viceministerio de Industrias Culturales', assignedAmount: 250000.00 },
    { id: 'PROJ-024', name: 'Compras Verdes', area: 'Dirección Administrativa' },
    { id: 'PROJ-025', name: '"Congreso Nacional de Animación Sociocultural ""Rafael Ernesto Rosario"""', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 50000.00 },
    { id: 'PROJ-026', name: 'Congreso Nacional de Talleres y Grupos Literarios', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 250000.00 },
    { id: 'PROJ-027', name: 'Conservación del inmueble y muebles del Panteón de la Patria', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-028', name: 'Conservación y rescate de la Alcantarilla de Ovando, Ciudad Colonial. ETAPA 1 y ETAPA 2', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 182118.00 },
    { id: 'PROJ-029', name: 'Contrapartida campaña por la Integridad de DIGEIG', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 50000.00 },
    { id: 'PROJ-030', name: 'Conversatorio y Exposición Artistica “Nuestro Patrimonio Material e Inmaterial”', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { id: 'PROJ-031', name: '"Conversatorio: ""Raíces Vivas: La Importancia del Patrimonio Cultural en la Educación"" patrimonio cultural inmaterial"', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { id: 'PROJ-032', name: 'Creación de acciones enfocada al fortalecimiento de la División de Igualdad de Género', area: 'Dirección de Planificación y Desarrollo', assignedAmount: 500000.00 },
    { id: 'PROJ-033', name: 'Creación de acuerdos y ejecución de los monitoreos y evaluaciones MINC 2025', area: 'Dirección de Recursos Humanos' },
    { id: 'PROJ-034', name: 'Creación del Centro de Documentación MINC', area: 'Dirección Administrativa', assignedAmount: 10000000.00 },
    { id: 'PROJ-035', name: 'Creación del sistema de monitoreo y seguimiento de planes programas y proyectos', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-036', name: 'Crear campaña institucional de sensibilización y promoción transversal de los valores  institucionales por una cultura de integridad', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 35000.00 },
    { id: 'PROJ-037', name: '"Crear página web para la iniciativa ""El poder de las buenas palabras"""', area: 'Dirección de Comunicaciones', assignedAmount: 550000.00 },
    { id: 'PROJ-038', name: 'Crear programa interno de formación para la integridad', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 20000.00 },
    { id: 'PROJ-039', name: 'Cultura y Patrimonio Cultural fortalecidos en el Calendario Escolar del MINERD 2025-2026', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 100000.00 },
    { id: 'PROJ-040', name: 'Desarrollar acto de lectura y firma del compromiso por la integridad de la máxima autoridad ante todos los servidores públicos de la institución', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 10000.00 },
    { id: 'PROJ-041', name: 'Desfile Nacional de Carnaval', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 30000000.00 },
    { id: 'PROJ-042', name: 'Detección, planificación y ejecución del Plan Anual de Capacitacion (PAC) MINC 2025', area: 'Dirección de Recursos Humanos', assignedAmount: 2635000.00 },
    { id: 'PROJ-043', name: 'Día Mundial del Folklore', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 23000.00 },
    { id: 'PROJ-044', name: 'Dia Nacional del Merengue', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 37000.00 },
    { id: 'PROJ-045', name: 'Diagnóstico legal sobre la factibilidad de crear un registro de permiso o licencia previo a dar apertura a escuelas culturales de capital privado o sector privado', area: 'Dirección Jurídica' },
    { id: 'PROJ-046', name: 'Diseño y presupuesto de la remodelación Auditorio Enriquillo (Auditorio SEDE Central)', area: 'Dirección Administrativa', assignedAmount: 1000000.00 },
    { id: 'PROJ-047', name: 'Edición del libro 50 aniversario Panteón de la Patria', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-048', name: 'Ejecutar el Campamento de Verano para los hijos (as) de los servidores públicos', area: 'Dirección de Recursos Humanos', assignedAmount: 450000.00 },
    { id: 'PROJ-049', name: 'Encuentro Nacional de Folkloristas', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 70000.00 },
    { id: 'PROJ-050', name: 'Encuesta de Satisfacción Ciudadana 2025', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-051', name: 'Escuela de formación en recreación animación y gestión sociocultural', area: 'Viceministerio de Identidad Cultural y Ciudadanía' },
    { id: 'PROJ-052', name: 'Exhibición de bienes culturales arqueológicos en sitios no tradicionales (plazas aeropuertos e instituciones públicas)', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 100000.00 },
    { id: 'PROJ-053', name: 'Exposiciones de arte', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 1575000.00 },
    { id: 'PROJ-054', name: 'Feria de Emprendimiento Cultural', area: 'Viceministerio de Industrias Culturales', assignedAmount: 1500000.00 },
    { id: 'PROJ-055', name: 'Feria Nacional de Artesanía FENART', area: 'Viceministerio de Industrias Culturales', assignedAmount: 1350000.00 },
    { id: 'PROJ-056', name: 'Festival / Feria del Libro Dominicano en el Exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 8860000.00 },
    { id: 'PROJ-057', name: '"Festival de Música Urbana; Letras Limpias"', area: 'Viceministerio de Identidad Cultural y Ciudadanía' },
    { id: 'PROJ-058', name: 'Festival Internacional de Teatro 2025, para los domincanos y dominicana residente en el exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 2165000.00 },
    { id: 'PROJ-059', name: '"Fomento y desarrollo de campaña digital para promover y posicionar la inicitaiva ""El poder de las buenas palabras"""', area: 'Dirección de Comunicaciones', assignedAmount: 600000.00 },
    { id: 'PROJ-060', name: 'Fondo para la formación y difusión artistica', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 14000000.00 },
    { id: 'PROJ-061', name: 'Fortalecer las herramientas de planificación procesos políticas y procedimientos de la Dirección de Revisión y Fiscalización', area: 'Dirección de Revisión y Fiscalización' },
    { id: 'PROJ-062', name: 'Fortalecimiento de capacidades salvaguardia conservación y difusión del patrimonio cultural dominicano', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 430000.00 },
    { id: 'PROJ-063', name: 'Fortalecimiento del Sistema Curricular de CENADARTE', area: 'Viceministerio de Industrias Culturales', assignedAmount: 200000.00 },
    { id: 'PROJ-064', name: 'Galería de Directores', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 80500.00 },
    { id: 'PROJ-065', name: 'Habilitación de espacios para el centro nacional de conservación de obras de arte y documentos (cenacod) - segunda etapa. (trabajos de climatización, eléctricos y data)', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-066', name: 'Identificación de varias Dependencias', area: 'Dirección Administrativa', assignedAmount: 1000000.00 },
    { id: 'PROJ-067', name: 'Identificación georeferenciada del primer grupo de Patrimonio material e inmaterial declarado y por declarar Visita a provincias fotografía estado actual y evaluación técnica', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 500000.00 },
    { id: 'PROJ-068', name: 'Implementación de Sistema de Gestión Documental (DMS) para Optimización de Flujos de Trabajo', area: 'Dirección Administrativa', assignedAmount: 5000000.00 },
    { id: 'PROJ-069', name: 'Incorporar pruebas psicometricas en el proceso de reclutamiento del personal en el MINC 2025', area: 'Dirección de Recursos Humanos', assignedAmount: 65000.00 },
    { id: 'PROJ-070', name: 'Instalación y eventos conexos de 3 exposiciones de artistas visuales nacionales y extranjero', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 300000.00 },
    { id: 'PROJ-071', name: 'Intercambio cultural y técnico', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-072', name: 'Intervenciones Comunitarias / Arte Público', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 315000.00 },
    { id: 'PROJ-073', name: 'Inventarios, registros y católogos de bienes culturales inmuebles Centro Histórico de Montecristi', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 500000.00 },
    { id: 'PROJ-074', name: 'Investigación sobre el desarrollo de la cultura dominicana en la diáspora', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 800000.00 },
    { id: 'PROJ-075', name: 'Investigaciones sobre bienes de procedencia subacuática mediante préstamos para su conservación investigación y puesta en valor', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-076', name: 'Jornada de salud', area: 'Dirección de Recursos Humanos', assignedAmount: 100000.00 },
    { id: 'PROJ-077', name: 'Mercadillos Artesanales Fronterizos', area: 'Viceministerio de Industrias Culturales', assignedAmount: 500000.00 },
    { id: 'PROJ-078', name: 'Mesa de las Tradiciones', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 645000.00 },
    { id: 'PROJ-079', name: 'Modernización y Optimización de la división de transportación', area: 'Dirección Administrativa' },
    { id: 'PROJ-080', name: 'Mural del Panteón de la Patria restaurado y puesto en valor', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 1500000.00 },
    { id: 'PROJ-081', name: 'Museos subacuáticos', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 50000.00 },
    { id: 'PROJ-082', name: 'Ofertas culturales internacionales', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-083', name: 'Ofrecer transporte ida y vuelta a todo el personal de la institución hacia la linea de Transfer del Metro Santo Domingo', area: 'Dirección de Recursos Humanos', assignedAmount: 452400.00 },
    { id: 'PROJ-084', name: 'Organizar Concursos Públicos', area: 'Dirección de Recursos Humanos' },
    { id: 'PROJ-085', name: '"Panel ""Historia y Valor del Folklore"""', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { id: 'PROJ-086', name: 'Patrimonio cultural inmaterial afrodescendiente inventariado', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 1500000.00 },
    { id: 'PROJ-087', name: 'Plan de acceso a seguro complementario a todos los empleados de la institución', area: 'Dirección de Recursos Humanos', assignedAmount: 5868888.00 },
    { id: 'PROJ-088', name: 'Plan de acceso a seguro de vida para los servidores públicos', area: 'Dirección de Recursos Humanos', assignedAmount: 450000.00 },
    { id: 'PROJ-089', name: 'Plan de revisión y modificación de la Escala Salarial del Ministerio de Cultura', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-090', name: 'Plan de revisión y modificación de la Estructura Organizativa de las áreas sustantivas del Ministerio de Cultura', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-091', name: 'Plan Frontera – Patrimonio, Identidad, Arte y Cultura', area: 'Viceministerio para la Descentralización y Coordinación Territorial', assignedAmount: 10000000.00 },
    { id: 'PROJ-092', name: 'Premio Anual de Artesanía', area: 'Viceministerio de Industrias Culturales', assignedAmount: 575000.00 },
    { id: 'PROJ-093', name: 'Premio Anual de Historia José Gabriel García', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 650000.00 },
    { id: 'PROJ-094', name: 'Premio Anual de Música', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 1155000.00 },
    { id: 'PROJ-095', name: 'Premio Anual en Investigación Cultural', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 900000.00 },
    { id: 'PROJ-096', name: 'Premio Internacional Pedro Henríquez Ureña', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 1500000.00 },
    { id: 'PROJ-097', name: 'Premio Joven de Literatura', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 1000000.00 },
    { id: 'PROJ-098', name: 'Premio Nacional de las Artes Escénicas', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 1050000.00 },
    { id: 'PROJ-099', name: 'Premio Nacional de las Artes Visuales', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 1050000.00 },
    { id: 'PROJ-100', name: 'Premios Anuales de Literatura', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 2700000.00 },
    { id: 'PROJ-101', name: 'Premios Anuales del Carnaval Dominicano', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 5401200.00 },
    { id: 'PROJ-102', name: 'Premios Bienales Artes Visuales', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 3700000.00 },
    { id: 'PROJ-103', name: 'Presentación del Museo Vivo del Mar (MVM) del Capitán Kidd y del Área Marina Protegida MAR como Sitios de Buenas Prácticas', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 250000.00 },
    { id: 'PROJ-104', name: 'Procedimiento interno ante negación de acceso a instalaciones actividades y eventos culturales', area: 'Dirección Jurídica' },
    { id: 'PROJ-105', name: 'Procesos institucionales documentados y formalizados', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-106', name: '"Programa ""Sembrando Artesanía"""', area: 'Viceministerio de Industrias Culturales', assignedAmount: 150000.00 },
    { id: 'PROJ-107', name: 'Programa de Fomento al Emprendimiento Cultural', area: 'Viceministerio de Industrias Culturales', assignedAmount: 100000.00 },
    { id: 'PROJ-108', name: 'Programa de Formación en Técnicas Literarias', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 222000.00 },
    { id: 'PROJ-109', name: 'Programa de Fortalecimiento  de las Asociaciones Sin fines de Lucro (ASFL) Culturales 2025', area: 'Dirección de Planificación y Desarrollo', assignedAmount: 169450.00 },
    { id: 'PROJ-110', name: 'Programa de Fortalecimiento a Carnavales Locales', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 180000.00 },
    { id: 'PROJ-111', name: 'Programa de fortalecimiento a la Transparencia y Acceso a la Información', area: 'Oficina de Acceso a la Información' },
    { id: 'PROJ-112', name: 'Programa Nacional de Formación para Gestores Culturales', area: 'Viceministerio para la Descentralización y Coordinación Territorial', assignedAmount: 2550000.00 },
    { id: 'PROJ-113', name: 'Proyecto de arte público (Murales)', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 378000.00 },
    { id: 'PROJ-114', name: 'Proyecto de formación junto a PROMIPYME', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 400000.00 },
    { id: 'PROJ-115', name: 'Proyecto de Fortalecimiento de las Estadisticas Culturales', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-116', name: 'Proyecto de Modernización y Optimización de la Flotilla Vehicular', area: 'Dirección Administrativa', assignedAmount: 10000000.00 },
    { id: 'PROJ-117', name: 'Proyecto Juntos Escribimos la Historia', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 60000.00 },
    { id: 'PROJ-118', name: 'Publicación de concurso literario (LETRAS DE ULTRAMAR), publicación obras ganadoras', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 1890000.00 },
    { id: 'PROJ-119', name: 'Publicación de libros ganadores de Premios', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 1800000.00 },
    { id: 'PROJ-120', name: 'Puesta en Valor Ingenio Boca de Nigua', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 3408600.23 },
    { id: 'PROJ-121', name: 'Realizar actividades para conmemorar fechas especiales como: *Día de las Madres *Día del Padre *Año de la Institución entre otros', area: 'Dirección de Recursos Humanos', assignedAmount: 3000000.00 },
    { id: 'PROJ-122', name: 'Remozamiento de espacios en el Centro Nacional de Artesanía (CENADARTE)', area: 'Dirección Administrativa', assignedAmount: 5000000.00 },
    { id: 'PROJ-123', name: 'Remozamiento de espacios en el edificio La Casona', area: 'Dirección Administrativa', assignedAmount: 8000000.00 },
    { id: 'PROJ-124', name: 'Renovación y nuevos acuerdos de cooperación', area: 'Dirección de Planificación y Desarrollo' },
    { id: 'PROJ-125', name: 'Restructuración y Mejora del Data Center - SEDE', area: 'Dirección de Tecnología de la Información y Comunicaciones', assignedAmount: 6500000.00 },
    { id: 'PROJ-126', name: 'Robustecer la capacidad de gestión de la Dirección de Revisión y Fiscalización', area: 'Dirección de Revisión y Fiscalización' },
    { id: 'PROJ-127', name: 'Ruta del Encuentro y la Estrategía Nacional de Ecoturismo', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 120000.00 },
    { id: 'PROJ-128', name: 'Seguimiento a la participación del MINC en reuniones nacionales y Encuentro binacional del Comité El Hombre y la Biosfera (Comité MaB Dominicano)', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 10000.00 },
    { id: 'PROJ-129', name: 'Seminario Nacional: Inteligencia artificial y gestión cultural', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 1000000.00 },
    { id: 'PROJ-130', name: 'Señalización de la Sede Central', area: 'Dirección Administrativa', assignedAmount: 1000000.00 },
    { id: 'PROJ-131', name: 'Talleres de Emprendimiento Cultural en la Zona Fronteriza', area: 'Viceministerio de Industrias Culturales', assignedAmount: 100000.00 },
    { id: 'PROJ-132', name: 'Talleres Especializados: Bachata y Merengue en un contexto cultural', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { id: 'PROJ-133', name: 'Talleres la implementación de mecanismos de inducción sobre integridad a los nuevos servidores', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 30000.00 },
    { id: 'PROJ-134', name: 'Talleres literarios y creación de capacidades literarias', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 500000.00 },
    { id: 'PROJ-135', name: 'XII Festival Internacional de Teatro FITE RD 2025', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 24729500.00 },
    { id: 'PROJ-136', name: 'XXVII Feria Internacional del Libro de Santo Domingo 2025', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 80000000.00 },
    { id: 'PROJ-137', name: 'XXXI Bienal Nacional Artes Visuales RD 2025', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 15136553.70 }
];


export const requests: BudgetRequest[] = [
  {
    id: 'REQ-001',
    area: 'Dirección de Comunicaciones',
    proyecto: 'Campaña de Promoción Turística',
    amount: 5000,
    assignedAmount: 5000,
    currency: 'DOP',
    justification: 'Campaña de redes sociales para el Q3 dirigida a nuevos segmentos demográficos. El presupuesto cubre gastos de publicidad, creación de contenido y colaboraciones con influencers. Esperamos un aumento del 20% en la interacción y un 10% en la generación de leads.',
    requester: users.alice,
    createdAt: '2023-08-01T10:00:00Z',
    status: 'Approved',
    supportingDocumentationUrls: ['https://example.com/campaign-brief', 'https://example.com/market-analysis'],
    comments: [
      { user: users.diana, text: 'Luce bien, aprobado.', createdAt: '2023-08-02T14:30:00Z' },
    ],
    items: [
        { accountId: '5102', name: 'Publicidad y Propaganda', quantity: 1, total: 3000, unitPrice: 3000 },
        { accountId: '5203', name: 'Honorarios Profesionales', quantity: 5, total: 2000, unitPrice: 400 },
    ]
  },
  {
    id: 'REQ-002',
    area: 'Dirección de Tecnología de la Información y Comunicaciones',
    proyecto: 'Sistema de Gestión Interna',
    amount: 12000,
    assignedAmount: 11000,
    currency: 'DOP',
    justification: 'Nuevo hardware de prueba para el equipo de QA. Nuestro equipo actual está desactualizado y causa cuellos de botella en el ciclo de lanzamiento. Esta inversión acelerará las pruebas en un 30%.',
    requester: users.bob,
    createdAt: '2023-08-05T11:20:00Z',
    status: 'Approved',
    supportingDocumentationUrls: ['https://example.com/hardware-quote-1', 'https://example.com/performance-report'],
    comments: [
        { user: users.diana, text: 'Aprobado con una ligera reducción.', createdAt: '2023-08-06T10:00:00Z' }
    ],
    items: [
        { accountId: '1504', name: 'Equipo de Cómputo y Software', quantity: 2, total: 8000, unitPrice: 4000 },
        { accountId: '1504', name: 'Equipo de Cómputo y Software', quantity: 1, total: 4000, unitPrice: 4000 },
    ]
  },
  {
    id: 'REQ-003',
    area: 'Viceministerio de Industrias Culturales',
    amount: 3500,
    currency: 'DOP',
    justification: 'Suscripción de equipo para una nueva herramienta de CRM para mejorar el seguimiento de leads y la gestión de relaciones con los clientes. La herramienta propuesta tiene características que nuestro sistema actual no posee.',
    requester: users.charlie,
    createdAt: '2023-08-10T09:05:00Z',
    status: 'Pending',
    supportingDocumentationUrls: ['https://example.com/crm-comparison'],
    comments: [],
    items: [
        { accountId: '1504', name: 'Equipo de Cómputo y Software', quantity: 1, total: 3500, unitPrice: 3500 }
    ],
  },
  {
    id: 'REQ-004',
    area: 'Dirección de Recursos Humanos',
    amount: 8000,
    currency: 'DOP',
    justification: 'Presupuesto para el evento anual de team-building. Esto es crucial para la moral y para fomentar la colaboración entre departamentos. Los fondos cubrirán el lugar, las actividades y el catering.',
    requester: users.alice,
    createdAt: '2023-08-12T16:45:00Z',
    status: 'Rejected',
    supportingDocumentationUrls: ['https://example.com/event-proposal'],
    comments: [
      { user: users.diana, text: 'El monto es demasiado alto para el trimestre actual. Por favor, vuelva a enviar con un presupuesto revisado.', createdAt: '2023-08-13T11:00:00Z' },
    ],
    items: [],
  },
  {
    id: 'REQ-005',
    area: 'Dirección de Comunicaciones',
    amount: 2500,
    currency: 'DOP',
    justification: 'Patrocinio de una conferencia tecnológica local. Esta es una gran oportunidad para la visibilidad de la marca y para hacer networking dentro de la industria.',
    requester: users.alice,
    createdAt: '2023-08-15T14:00:00Z',
    status: 'Pending',
    supportingDocumentationUrls: ['https://example.com/sponsorship-package'],
    comments: [],
    items: [
        { accountId: '5102', name: 'Publicidad y Propaganda', quantity: 1, total: 2500, unitPrice: 2500 }
    ]
  },
];

export const historicalData: { [key: string]: HistoricalData[] } = {
  'Dirección de Comunicaciones': [
    { month: 'Jan', requested: 10000, approved: 8000 },
    { month: 'Feb', requested: 12000, approved: 12000 },
    { month: 'Mar', requested: 9000, approved: 7000 },
    { month: 'Apr', requested: 15000, approved: 13000 },
    { month: 'May', requested: 11000, approved: 11000 },
    { month: 'Jun', requested: 13000, approved: 10000 },
  ],
  'Dirección de Tecnología de la Información y Comunicaciones': [
    { month: 'Jan', requested: 20000, approved: 20000 },
    { month: 'Feb', requested: 25000, approved: 22000 },
    { month: 'Mar', requested: 18000, approved: 18000 },
    { month: 'Apr', requested: 30000, approved: 28000 },
    { month: 'May', requested: 22000, approved: 22000 },
    { month: 'Jun', requested: 28000, approved: 25000 },
  ],
  'Viceministerio de Industrias Culturales': [
    { month: 'Jan', requested: 8000, approved: 8000 },
    { month: 'Feb', requested: 7000, approved: 6000 },
    { month: 'Mar', requested: 10000, approved: 10000 },
    { month: 'Apr', requested: 9000, approved: 9000 },
    { month: 'May', requested: 11000, approved: 10000 },
    { month: 'Jun', requested: 8500, approved: 8500 },
  ],
  'Dirección de Recursos Humanos': [
    { month: 'Jan', requested: 5000, approved: 5000 },
    { month: 'Feb', requested: 6000, approved: 5000 },
    { month: 'Mar', requested: 4000, approved: 4000 },
    { month: 'Apr', requested: 7000, approved: 6000 },
    { month: 'May', requested: 5500, approved: 5500 },
    { month: 'Jun', requested: 9000, approved: 0 },
  ],
  // Adding default empty data for other areas
  'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)': [],
  'Comisión Nacional Dominicana para la UNESCO': [],
  'Dirección Administrativa': [],
  'Dirección de Cultura Dominicana en el Exterior': [],
  'Dirección de Planificación y Desarrollo': [],
  'Dirección de Revisión y Fiscalización': [],
  'Dirección Jurídica': [],
  'Gobernación Plaza de la Cultura': [],
  'Oficina de Acceso a la Información': [],
  'Viceministerio de Creatividad y Formación Artística': [],
  'Viceministerio de Desarrollo e Investigación Cultural': [],
  'Viceministerio de Identidad Cultural y Ciudadanía': [],
  'Viceministerio de Patrimonio Cultural': [],
  'Viceministerio para la Descentralización y Coordinación Territorial': [],
};

// Simulate a database
let db = {
  requests,
  historicalData,
  projects
};

export const getRequests = () => {
  return db.requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getRequestById = (id: string) => {
  return db.requests.find(req => req.id === id);
};

export const getProjectsByArea = (area: Area) => {
  return db.projects.filter(p => p.area === area);
}

export const addRequest = (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>) => {
  const newRequest: BudgetRequest = {
    ...request,
    id: `REQ-${String(db.requests.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    status: 'Pending',
    comments: [],
    requester: users.diana, // Assume current user is Diana
  };
  db.requests.unshift(newRequest);
  return newRequest;
};

export const updateRequestStatus = (id: string, status: 'Approved' | 'Rejected', comment: string, assignedAmount?: number) => {
  const request = db.requests.find(req => req.id === id);
  if (request && request.status === 'Pending') { // Only allow changes if pending
    request.status = status;
    if (status === 'Approved') {
        request.assignedAmount = assignedAmount ?? request.amount;
    } else {
        delete request.assignedAmount;
    }
    if (comment) {
        request.comments.push({
          user: users.diana, // Assume current user is Diana
          text: comment,
          createdAt: new Date().toISOString(),
        });
    }
    return request;
  }
  return null;
};
