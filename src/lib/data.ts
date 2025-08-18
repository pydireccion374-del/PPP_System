
import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, Project } from '@/lib/types';
import { accountingAccounts } from '@/lib/accounting-data';

const users: { [key: string]: User } = {
  alice: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=A', email: 'alice@example.com', role: 'user' },
  bob: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=B', email: 'bob@example.com', role: 'user' },
  charlie: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=C', email: 'charlie@example.com', role: 'user' },
  diana: { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=D', email: 'diana@example.com', role: 'user' },
  eve: { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=E', email: 'eve@example.com', role: 'user' },
  frank: { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=F', email: 'frank@example.com', role: 'user' },
  eurys: { name: 'Eurys Paredes', avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff', email: 'eurys.paredes@cultura.gob.do', role: 'admin' },
  'jack.b': { name: 'Jack Black', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack.b@cultura.gob.do', role: 'user' },
};


// Simulate getting the current user. In a real app, this would come from an auth provider.
export const getCurrentUser = (): User => {
    // This is a placeholder. In a real app, you would get the current user from your auth provider.
    const loggedInUserEmail = 'eurys.paredes@cultura.gob.do'; // or get from a client-side auth state
    const user = Object.values(users).find(u => u.email === loggedInUserEmail);

    if (user) {
        return user;
    }
    
    // Fallback for unknown users
    return {
        name: loggedInUserEmail.split('@')[0],
        avatarUrl: `https://ui-avatars.com/api/?name=${loggedInUserEmail.split('@')[0]}&background=random`,
        email: loggedInUserEmail,
        role: 'user', // Default to 'user' role for unknown users
    };
}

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

const areaAcronyms: Record<Area, string> = {
    'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)': 'CIGCN',
    'Comisión Nacional Dominicana para la UNESCO': 'CNDU',
    'Dirección Administrativa': 'DA',
    'Dirección de Comunicaciones': 'DCOM',
    'Dirección de Cultura Dominicana en el Exterior': 'DCDE',
    'Dirección de Planificación y Desarrollo': 'DPD',
    'Dirección de Recursos Humanos': 'DRH',
    'Dirección de Revisión y Fiscalización': 'DRF',
    'Dirección de Tecnología de la Información y Comunicaciones': 'DTIC',
    'Dirección Jurídica': 'DJ',
    'Gobernación Plaza de la Cultura': 'GPC',
    'Oficina de Acceso a la Información': 'OAI',
    'Viceministerio de Creatividad y Formación Artística': 'VCFA',
    'Viceministerio de Desarrollo e Investigación Cultural': 'VDIC',
    'Viceministerio de Identidad Cultural y Ciudadanía': 'VICC',
    'Viceministerio de Industrias Culturales': 'VIND',
    'Viceministerio de Patrimonio Cultural': 'VPC',
    'Viceministerio para la Descentralización y Coordinación Territorial': 'VDCT',
};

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

export { accountingAccounts };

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
    { id: 'PROJ-025', name: 'Congreso Nacional de Animación Sociocultural "Rafael Ernesto Rosario"', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 50000.00 },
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
    { id: 'PROJ-036', name: '"Crear campaña institucional de sensibilización y promoción transversal de los valores  institucionales por una cultura de integridad"', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 35000.00 },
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

export const historicalData: Record<string, HistoricalData[]> = {
  'PROJ-041': [
    { month: 'Enero', requested: 28000000, approved: 27500000 },
    { month: 'Febrero', requested: 31000000, approved: 30000000 },
  ],
  'PROJ-055': [
    { month: 'Marzo', requested: 1200000, approved: 1100000 },
    { month: 'Abril', requested: 1400000, approved: 1350000 },
  ],
  'PROJ-120': [
    { month: 'Mayo', requested: 3500000, approved: 3400000 },
    { month: 'Junio', requested: 3200000, approved: 3100000 },
  ],
  'Dirección de Comunicaciones': [
    { month: 'Enero', requested: 195000, approved: 176000 },
    { month: 'Febrero', requested: 165000, approved: 146000 },
    { month: 'Marzo', requested: 225000, approved: 211000 },
    { month: 'Abril', requested: 205000, approved: 186000 },
    { month: 'Mayo', requested: 255000, approved: 226000 },
    { month: 'Junio', requested: 240000, approved: 216000 },
  ],
  'Dirección de Tecnología de la Información y Comunicaciones': [
    { month: 'Enero', requested: 270000, approved: 236000 },
    { month: 'Febrero', requested: 240000, approved: 206000 },
    { month: 'Marzo', requested: 300000, approved: 271000 },
    { month: 'Abril', requested: 280000, approved: 246000 },
    { month: 'Mayo', requested: 330000, approved: 286000 },
    { month: 'Junio', requested: 315000, approved: 276000 },
  ],
  'Viceministerio de Identidad Cultural y Ciudadanía': [
    { month: 'Enero', requested: 360000, approved: 308000 },
    { month: 'Febrero', requested: 330000, approved: 278000 },
    { month: 'Marzo', requested: 390000, approved: 343000 },
    { month: 'Abril', requested: 370000, approved: 318000 },
    { month: 'Mayo', requested: 420000, approved: 358000 },
    { month: 'Junio', requested: 405000, approved: 348000 },
  ],
  'Dirección de Recursos Humanos': [
    { month: 'Enero', requested: 240000, approved: 212000 },
    { month: 'Febrero', requested: 210000, approved: 182000 },
    { month: 'Marzo', requested: 270000, approved: 247000 },
    { month: 'Abril', requested: 250000, approved: 222000 },
    { month: 'Mayo', requested: 300000, approved: 262000 },
    { month: 'Junio', requested: 285000, approved: 252000 },
  ],
  'general': [
    { month: 'Enero', requested: 5500000, approved: 5200000 },
    { month: 'Febrero', requested: 4800000, approved: 4500000 },
    { month: 'Marzo', requested: 6200000, approved: 6000000 },
    { month: 'Abril', requested: 5800000, approved: 5600000 },
    { month: 'Mayo', requested: 6500000, approved: 6300000 },
    { month: 'Junio', requested: 6100000, approved: 5900000 },
  ],
};



const initialRequests: BudgetRequest[] = [
    {
        id: 'VICC-001',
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
        id: 'VIND-001',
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
      id: 'VPC-001',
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
      id: 'DCOM-001',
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
      id: 'DTIC-001',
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
      id: 'VICC-002',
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
      id: 'DRH-001',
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
      id: 'DRH-002',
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
      id: 'DA-001',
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

// To persist data across hot reloads in development, we use a global variable
const globalForDb = global as unknown as {
  db: {
    requests: BudgetRequest[];
    projects: Project[];
  };
};

const db =
  globalForDb.db ||
  (globalForDb.db = {
    requests: initialRequests,
    projects
  });

export const getRequests = (): BudgetRequest[] => {
  // Always return a direct reference to the "live" data, sorted as required.
  return db.requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getRequestById = (id: string) => {
  return db.requests.find(req => req.id.trim() === id.trim());
};

export const getProjectsByArea = (area: Area) => {
  return db.projects.filter(p => p.area === area);
}

export const addRequest = (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>) => {
  const acronym = areaAcronyms[request.area] || 'DPD';
  // Count requests only for the specific area to generate a new sequential ID
  const areaRequestsCount = db.requests.filter(r => r.area === request.area).length;
  const newId = `${acronym}-${String(areaRequestsCount + 1).padStart(3, '0')}`;
  
  const newRequest: BudgetRequest = {
    ...request,
    id: newId,
    createdAt: new Date().toISOString(),
    status: 'Pending',
    comments: [],
    requester: getCurrentUser(),
  };
  db.requests.unshift(newRequest);
  return newRequest;
};

export const editRequest = (id: string, requestData: Omit<BudgetRequest, 'id' | 'createdAt' | 'comments' | 'requester' | 'currency'> & { status?: 'En revisión' | 'Archived' }) => {
    const requestIndex = db.requests.findIndex(req => req.id === id);
    if (requestIndex === -1) {
        return null;
    }

    const originalRequest = db.requests[requestIndex];
    const currentUser = getCurrentUser();

    const canEdit = (originalRequest.status === 'Modificación' && originalRequest.requester.email === currentUser.email) || currentUser.role === 'admin';

    if (!canEdit) {
        return null; // O manejar como un error
    }

    const newStatus = requestData.status || 'En revisión';
    let commentText = 'Solicitud modificada y reenviada para aprobación.';
    if (newStatus === 'Archived') {
        commentText = 'Solicitud archivada por el usuario durante la modificación.';
    }

    const updatedRequest: BudgetRequest = {
        ...originalRequest,
        ...requestData,
        status: newStatus,
        comments: [
            ...originalRequest.comments,
            {
                user: currentUser,
                text: commentText,
                createdAt: new Date().toISOString(),
            },
        ],
    };
    db.requests[requestIndex] = updatedRequest;
    return updatedRequest;
}

export const updateRequestStatus = (id: string, status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión', comment: string, approvedAmount?: number) => {
  const requestIndex = db.requests.findIndex(req => req.id === id);
  if (requestIndex > -1) {
    const request = db.requests[requestIndex];
    request.status = status;
    if (status === 'Approved') {
        request.approvedAmount = approvedAmount ?? request.amount;
    } else if (status !== 'Archived') { // Don't delete approved amount when archiving
        delete request.approvedAmount;
    }
    if (comment) {
        request.comments.push({
          user: getCurrentUser(), 
          text: comment,
          createdAt: new Date().toISOString(),
        });
    }
    db.requests[requestIndex] = request;
    return request;
  }
  return null;
};

export const deleteRequest = (id: string) => {
    const requestIndex = db.requests.findIndex(req => req.id === id);
    if (requestIndex > -1) {
        db.requests.splice(requestIndex, 1);
        return true;
    }
    return false;
}

export const getMonthlyHistoricalData = (): HistoricalData[] => {
    const requests = getRequests();
    const monthlyData: { [key: string]: { requested: number; approved: number } } = {};
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    requests.forEach(req => {
        const date = new Date(req.createdAt);
        const monthYear = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = { requested: 0, approved: 0 };
        }
        
        monthlyData[monthYear].requested += req.amount;
        if (req.status === 'Approved' && req.approvedAmount) {
            monthlyData[monthYear].approved += req.approvedAmount;
        }
    });

    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
    });

    return sortedMonths.map(monthYear => ({
        month: monthYear.split(' ')[0],
        requested: monthlyData[monthYear].requested,
        approved: monthlyData[monthYear].approved,
    }));
};

    