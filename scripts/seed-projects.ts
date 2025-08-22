
import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import type { Project } from '@/lib/types';

// This data provides the Area and Assigned Amount for each project.
const projectMetadata: Omit<Project, 'id' | 'subProducts'>[] = [
    { name: 'Accesibilidad Física de la Sede Central', area: 'Dirección Administrativa', assignedAmount: 2000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Actividades artística, culturales,  musicales y educativas, para los dominicanas y dominicanos residente en el exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 2205000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Actividades Culturales Plaza de la Cultura', area: 'Gobernación Plaza de la Cultura', assignedAmount: 500000.00 },
    { name: 'Actualización del portal virtual del patrimonio cultural dominicano, declarado y declarable', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 200000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Análisis de la recaudación de ITBIS e IRS por parte del Estado dominicano en el rubro de las industrias culturales', area: 'Viceministerio de Industrias Culturales', igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Apertura de extensiones en Puerto Rico, Miami y Madrid', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 2835000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Apertura de un nuevo Taller de Dibujo Artesanal', area: 'Viceministerio de Industrias Culturales', assignedAmount: 150000.00 },
    { name: 'Armonía y valores (Taller La Décima en mi Barrio)', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 60000.00 },
    { name: 'Aulas de Cultura y Ciudadanía', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 86500.00 },
    { name: 'Autodiágnostico CAF y Plan de Mejora Modelo CAF 2025', area: 'Dirección de Planificación y Desarrollo', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Bazares Temáticos Artesanales', area: 'Viceministerio de Industrias Culturales', assignedAmount: 50000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Calle Cultura', area: 'Viceministerio para la Descentralización y Coordinación Territorial', assignedAmount: 2800000.00 },
    { name: 'Capacitación de Guías Locales para la difusión y promoción de la Guía de los Primeros Ingenios de América', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 160000.00 },
    { name: 'Celebración de actividades conmemorativas en el Panteón de la Patria', area: 'Viceministerio de Patrimonio Cultural' },
    { name: 'Celebración de la Semana de Calidad', area: 'Dirección de Planificación y Desarrollo', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Celebración del congreso internacional por una cultura de integridad', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 335000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Celebración del Día Mundial del Libro (23 de abril)', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 50000.00 },
    { name: 'Celebración del Día Nacional del Larimar', area: 'Viceministerio de Industrias Culturales', assignedAmount: 400000.00 },
    { name: 'Celebraciones para la valorización transmisión y promoción del Patrimonio Cultural Inmaterial Dominicano', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 500000.00 },
    { name: 'Censo Nacional de Animadores Socioculturales', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 100000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Ciclo de cine dominicano', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 315000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Ciclo folklorico dominicano en el exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 630000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Circuito Artesanal', area: 'Viceministerio de Industrias Culturales', assignedAmount: 250000.00 },
    { name: 'Compras Verdes', area: 'Dirección Administrativa', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Congreso Nacional de Animación Sociocultural "Rafael Ernesto Rosario"', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 50000.00 },
    { name: 'Congreso Nacional de Talleres y Grupos Literarios', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 250000.00 },
    { name: 'Conservación del inmueble y muebles del Panteón de la Patria', area: 'Viceministerio de Patrimonio Cultural' },
    { name: 'Conservación y rescate de la Alcantarilla de Ovando, Ciudad Colonial. ETAPA 1 y ETAPA 2', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 182118.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Contrapartida campaña por la Integridad de DIGEIG', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 50000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Conversatorio y Exposición Artistica “Nuestro Patrimonio Material e Inmaterial”', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { name: 'Conversatorio: "Raíces Vivas: La Importancia del Patrimonio Cultural en la Educación" patrimonio cultural inmaterial', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { name: 'Creación de acciones enfocada al fortalecimiento de la División de Igualdad de Género', area: 'Dirección de Planificación y Desarrollo', assignedAmount: 500000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0003-Transversalización con enfoque de género' },
    { name: 'Creación de acuerdos y ejecución de los monitoreos y evaluaciones MINC 2025', area: 'Dirección de Recursos Humanos', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Creación del Centro de Documentación MINC', area: 'Dirección Administrativa', assignedAmount: 10000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Creación del sistema de monitoreo y seguimiento de planes programas y proyectos', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Crear campaña institucional de sensibilización y promoción transversal de los valores  institucionales por una cultura de integridad', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 35000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Crear página web para la iniciativa "El poder de las buenas palabras"', area: 'Dirección de Comunicaciones', assignedAmount: 550000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Crear programa interno de formación para la integridad', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 20000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Cultura y Patrimonio Cultural fortalecidos en el Calendario Escolar del MINERD 2025-2026', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 100000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Desarrollar acto de lectura y firma del compromiso por la integridad de la máxima autoridad ante todos los servidores públicos de la institución', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 10000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Desfile Nacional de Carnaval', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 30000000.00 },
    { name: 'Detección, planificación y ejecución del Plan Anual de Capacitacion (PAC) MINC 2025', area: 'Dirección de Recursos Humanos', assignedAmount: 2635000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Día Mundial del Folklore', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 23000.00 },
    { name: 'Dia Nacional del Merengue', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 37000.00 },
    { name: 'Diagnóstico legal sobre la factibilidad de crear un registro de permiso o licencia previo a dar apertura a escuelas culturales de capital privado o sector privado', area: 'Dirección Jurídica' },
    { name: 'Diseño y presupuesto de la remodelación Auditorio Enriquillo (Auditorio SEDE Central)', area: 'Dirección Administrativa', assignedAmount: 1000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Edición del libro 50 aniversario Panteón de la Patria', area: 'Viceministerio de Patrimonio Cultural' },
    { name: 'Ejecutar el Campamento de Verano para los hijos (as) de los servidores públicos', area: 'Dirección de Recursos Humanos', assignedAmount: 450000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Encuentro Nacional de Folkloristas', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 70000.00 },
    { name: 'Encuesta de Satisfacción Ciudadana 2025', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Escuela de formación en recreación animación y gestión sociocultural', area: 'Viceministerio de Identidad Cultural y Ciudadanía' },
    { name: 'Exhibición de bienes culturales arqueológicos en sitios no tradicionales (plazas aeropuertos e instituciones públicas)', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 100000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Exposiciones de arte', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 1575000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Feria de Emprendimiento Cultural', area: 'Viceministerio de Industrias Culturales', assignedAmount: 1500000.00 },
    { name: 'Feria Nacional de Artesanía FENART', area: 'Viceministerio de Industrias Culturales', assignedAmount: 1350000.00 },
    { name: 'Festival / Feria del Libro Dominicano en el Exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 8860000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Festival de Música Urbana; Letras Limpias', area: 'Viceministerio de Identidad Cultural y Ciudadanía' },
    { name: 'Festival Internacional de Teatro 2025, para los domincanos y dominicana residente en el exterior', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 2165000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Fomento y desarrollo de campaña digital para promover y posicionar la inicitaiva "El poder de las buenas palabras"', area: 'Dirección de Comunicaciones', assignedAmount: 600000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Fondo para la formación y difusión artistica', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 14000000.00 },
    { name: 'Fortalecer las herramientas de planificación procesos políticas y procedimientos de la Dirección de Revisión y Fiscalización', area: 'Dirección de Revisión y Fiscalización' },
    { name: 'Fortalecimiento de capacidades salvaguardia conservación y difusión del patrimonio cultural dominicano', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 430000.00 },
    { name: 'Fortalecimiento del Sistema Curricular de CENADARTE', area: 'Viceministerio de Industrias Culturales', assignedAmount: 200000.00 },
    { name: 'Galería de Directores', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 80500.00 },
    { name: 'Habilitación de espacios para el centro nacional de conservación de obras de arte y documentos (cenacod) - segunda etapa. (trabajos de climatización, eléctricos y data)', area: 'Viceministerio de Patrimonio Cultural' },
    { name: 'Identificación de varias Dependencias', area: 'Dirección Administrativa', assignedAmount: 1000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Identificación georeferenciada del primer grupo de Patrimonio material e inmaterial declarado y por declarar Visita a provincias fotografía estado actual y evaluación técnica', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 500000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Implementación de Sistema de Gestión Documental (DMS) para Optimización de Flujos de Trabajo', area: 'Dirección Administrativa', assignedAmount: 5000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Incorporar pruebas psicometricas en el proceso de reclutamiento del personal en el MINC 2025', area: 'Dirección de Recursos Humanos', assignedAmount: 65000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Instalación y eventos conexos de 3 exposiciones de artistas visuales nacionales y extranjero', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 300000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Intercambio cultural y técnico', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Intervenciones Comunitarias / Arte Público', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 315000.00 },
    { name: 'Inventarios, registros y católogos de bienes culturales inmuebles Centro Histórico de Montecristi', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 500000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Investigación sobre el desarrollo de la cultura dominicana en la diáspora', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 800000.00, igpProduct: '6530-Población nacional y extranjera accede a oferta literaria a través de eventos para el fomento de la lectura y la cultura', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Investigaciones sobre bienes de procedencia subacuática mediante préstamos para su conservación investigación y puesta en valor', area: 'Viceministerio de Patrimonio Cultural', igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Jornada de salud', area: 'Dirección de Recursos Humanos', assignedAmount: 100000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Mercadillos Artesanales Fronterizos', area: 'Viceministerio de Industrias Culturales', assignedAmount: 500000.00 },
    { name: 'Mesa de las Tradiciones', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 645000.00 },
    { name: 'Modernización y Optimización de la división de transportación', area: 'Dirección Administrativa', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Mural del Panteón de la Patria restaurado y puesto en valor', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 1500000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Museos subacuáticos', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 50000.00 },
    { name: 'Ofertas culturales internacionales', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Ofrecer transporte ida y vuelta a todo el personal de la institución hacia la linea de Transfer del Metro Santo Domingo', area: 'Dirección de Recursos Humanos', assignedAmount: 452400.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Organizar Concursos Públicos', area: 'Dirección de Recursos Humanos', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Panel "Historia y Valor del Folklore"', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { name: 'Patrimonio cultural inmaterial afrodescendiente inventariado', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 1500000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Plan de acceso a seguro complementario a todos los empleados de la institución', area: 'Dirección de Recursos Humanos', assignedAmount: 5868888.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Plan de acceso a seguro de vida para los servidores públicos', area: 'Dirección de Recursos Humanos', assignedAmount: 450000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Plan de revisión y modificación de la Escala Salarial del Ministerio de Cultura', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Plan de revisión y modificación de la Estructura Organizativa de las áreas sustantivas del Ministerio de Cultura', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Plan Frontera – Patrimonio, Identidad, Arte y Cultura', area: 'Viceministerio para la Descentralización y Coordinación Territorial', assignedAmount: 10000000.00, igpProduct: '5850-Público en general disfrutando de las creaciones y expresiones humanas', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Premio Anual de Artesanía', area: 'Viceministerio de Industrias Culturales', assignedAmount: 575000.00 },
    { name: 'Premio Anual de Historia José Gabriel García', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 650000.00 },
    { name: 'Premio Anual de Música', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 1155000.00 },
    { name: 'Premio Anual en Investigación Cultural', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 900000.00 },
    { name: 'Premio Internacional Pedro Henríquez Ureña', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 1500000.00 },
    { name: 'Premio Joven de Literatura', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 1000000.00 },
    { name: 'Premio Nacional de las Artes Escénicas', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 1050000.00 },
    { name: 'Premio Nacional de las Artes Visuales', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 1050000.00 },
    { name: 'Premios Anuales de Literatura', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 2700000.00 },
    { name: 'Premios Anuales del Carnaval Dominicano', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 5401200.00 },
    { name: 'Premios Bienales Artes Visuales', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 3700000.00 },
    { name: 'Presentación del Museo Vivo del Mar (MVM) del Capitán Kidd y del Área Marina Protegida MAR como Sitios de Buenas Prácticas', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 250000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Procedimiento interno ante negación de acceso a instalaciones actividades y eventos culturales', area: 'Dirección Jurídica' },
    { name: 'Procesos institucionales documentados y formalizados', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Programa "Sembrando Artesanía"', area: 'Viceministerio de Industrias Culturales', assignedAmount: 150000.00 },
    { name: 'Programa de Fomento al Emprendimiento Cultural', area: 'Viceministerio de Industrias Culturales', assignedAmount: 100000.00 },
    { name: 'Programa de Formación en Técnicas Literarias', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 222000.00 },
    { name: 'Programa de Fortalecimiento  de las Asociaciones Sin fines de Lucro (ASFL) Culturales 2025', area: 'Dirección de Planificación y Desarrollo', assignedAmount: 169450.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Programa de Fortalecimiento a Carnavales Locales', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 180000.00 },
    { name: 'Programa de fortalecimiento a la Transparencia y Acceso a la Información', area: 'Oficina de Acceso a la Información', igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Programa Nacional de Formación para Gestores Culturales', area: 'Viceministerio para la Descentralización y Coordinación Territorial', assignedAmount: 2550000.00 },
    { name: 'Proyecto de arte público (Murales)', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 378000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Proyecto de formación junto a PROMIPYME', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 400000.00 },
    { name: 'Proyecto de Fortalecimiento de las Estadisticas Culturales', area: 'Dirección de Planificación y Desarrollo', igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Proyecto de Modernización y Optimización de la Flotilla Vehicular', area: 'Dirección Administrativa', assignedAmount: 10000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Proyecto Juntos Escribimos la Historia', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 60000.00 },
    { name: 'Publicación de concurso literario (LETRAS DE ULTRAMAR), publicación obras ganadoras', area: 'Dirección de Cultura Dominicana en el Exterior', assignedAmount: 1890000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0003-Fomento de la cultura en el exterior' },
    { name: 'Publicación de libros ganadores de Premios', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 1800000.00 },
    { name: 'Puesta en Valor Ingenio Boca de Nigua', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 3408600.23, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Realizar actividades para conmemorar fechas especiales como: *Día de las Madres *Día del Padre *Año de la Institución entre otros', area: 'Dirección de Recursos Humanos', assignedAmount: 3000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Remozamiento de espacios en el Centro Nacional de Artesanía (CENADARTE)', area: 'Dirección Administrativa', assignedAmount: 5000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Remozamiento de espacios en el edificio La Casona', area: 'Dirección Administrativa', assignedAmount: 8000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Renovación y nuevos acuerdos de cooperación', area: 'Dirección de Planificación y Desarrollo' },
    { name: 'Restructuración y Mejora del Data Center - SEDE', area: 'Dirección de Tecnología de la Información y Comunicaciones', assignedAmount: 6500000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Robustecer la capacidad de gestión de la Dirección de Revisión y Fiscalización', area: 'Dirección de Revisión y Fiscalización' },
    { name: 'Ruta del Encuentro y la Estrategía Nacional de Ecoturismo', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 120000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Seguimiento a la participación del MINC en reuniones nacionales y Encuentro binacional del Comité El Hombre y la Biosfera (Comité MaB Dominicano)', area: 'Viceministerio de Patrimonio Cultural', assignedAmount: 10000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '13.00.00.0002-Estudio y medición de la cultura' },
    { name: 'Seminario Nacional: Inteligencia artificial y gestión cultural', area: 'Viceministerio de Desarrollo e Investigación Cultural', assignedAmount: 1000000.00 },
    { name: 'Señalización de la Sede Central', area: 'Dirección Administrativa', assignedAmount: 1000000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial' },
    { name: 'Talleres de Emprendimiento Cultural en la Zona Fronteriza', area: 'Viceministerio de Industrias Culturales', assignedAmount: 100000.00 },
    { name: 'Talleres Especializados: Bachata y Merengue en un contexto cultural', area: 'Comisión Nacional Dominicana para la UNESCO', assignedAmount: 250000.00 },
    { name: 'Talleres la implementación de mecanismos de inducción sobre integridad a los nuevos servidores', area: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', assignedAmount: 30000.00, igpProduct: 'Acciones que no generan producción', budgetProgram: '01.00.00.0001-Dirección y coordinación' },
    { name: 'Talleres literarios y creación de capacidades literarias', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 500000.00 },
    { name: 'XII Festival Internacional de Teatro FITE RD 2025', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 24729500.00 },
    { name: 'XXVII Feria Internacional del Libro de Santo Domingo 2025', area: 'Viceministerio de Identidad Cultural y Ciudadanía', assignedAmount: 80000000.00 },
    { name: 'XXXI Bienal Nacional Artes Visuales RD 2025', area: 'Viceministerio de Creatividad y Formación Artística', assignedAmount: 15136553.70 }
];

async function seedDatabase() {
  console.log('Starting to seed projects from metadata...');
  const batch = writeBatch(db);
  const projectsCollection = collection(db, 'projects');

  let projectCounter = 1;
  for (const meta of projectMetadata) {
      const projectId = `PROJ-${String(projectCounter).padStart(3, '0')}`;
      const projectRef = doc(projectsCollection, projectId);
      
      const projectData: Omit<Project, 'id' | 'subProducts'> = {
          name: meta.name,
          area: meta.area,
          assignedAmount: meta.assignedAmount ?? 0,
          igpProduct: meta.igpProduct || 'N/A',
          budgetProgram: meta.budgetProgram || 'N/A'
      };
      
      batch.set(projectRef, projectData);
      projectCounter++;
  }
  
  console.log(`${projectMetadata.length} projects prepared for batch.`);

  try {
    await batch.commit();
    console.log('-------------------------------------------');
    console.log('✅ Projects seeded successfully!');
    console.log('-------------------------------------------');
  } catch (error) {
    console.error('Error seeding projects:', error);
  }
}

seedDatabase();

    