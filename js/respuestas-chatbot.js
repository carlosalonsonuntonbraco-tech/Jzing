/* GUIA DE ESTUDIO JZING
 * Motor de respuestas locales basado en reglas. No llama a una IA generativa ni a Botpress.
 * FAQ contiene patrones de expresiones regulares y respuestas. test comprueba si un patron coincide.
 * El contexto conserva el identificador del ultimo docente reconocido durante la conversacion.
 */
/*
 * JZING demo - motor de JZING Assistant (SIMULADO en el navegador).
 * En el proyecto real, Botpress Cloud envia el mensaje a WordPress
 * (/wp-json/jzing/v1/bot/consulta). Aqui se ejecutan las mismas reglas
 * sobre los datos de ejemplo. No usa IA ni inventa registros.
 */
( function () {
	'use strict';
	const JZ = window.JZ;

	// ESTUDIO: Preguntas sugeridas al abrir el chat.
	const SUGG = [ 'Que es JZING?', 'Busca docentes de Base de Datos', 'Como interpreto las evaluaciones?', 'Como puedo comparar dos secciones?' ];
	// ESTUDIO: Diccionario de preguntas frecuentes: p son patrones, t es texto, l son enlaces y s sugerencias.
	const FAQ = [
		{ id: 'saludo', p: [ /^(hola|holi|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/, /^(ayuda|menu|opciones|empezar|inicio)$/ ], t: 'Hola. Soy JZING Assistant. Puedo ayudarte a buscar cursos y docentes, explicarte las evaluaciones por dimensiones y como comparar secciones. Que necesitas?', l: [], s: SUGG },
		{ id: 'que_es', p: [ /que es jzing/, /para que sirve/, /de que trata/, /que es esta (pagina|plataforma|web)/ ], t: 'JZING es un proyecto academico independiente que organiza experiencias de estudiantes sobre docentes y secciones en siete dimensiones de enseñanza. No publica rankings de mejores docentes ni un puntaje unico: te muestra como enseña cada docente para que tu decidas. No es un servicio oficial de la UPC.', l: [ [ 'Como funciona', '#/inicio/como-funciona' ] ], s: [ 'Como interpreto las evaluaciones?', 'Como busco un curso?' ] },
		{ id: 'oficial', p: [ /es oficial/, /oficial de la upc/, /matricul/ ], t: 'JZING no es un servicio oficial de la UPC y no realiza matriculas. Usalo para informarte y luego matriculate en el sistema oficial de la universidad.', l: [], s: [ 'Que es JZING?' ] },
		{ id: 'buscar_cursos', p: [ /como (busco|buscar|encuentro|encontrar|veo|ver) (un |los |mis )?(curso|cursos|materia)/ ], t: 'Entra a Cursos y escribe el nombre o el codigo (por ejemplo, base de datos o JZ-BD201). Desde el tercer caracter veras sugerencias. Tambien puedes usar el microfono del buscador o filtrar por carrera y ciclo.', l: [ [ 'Explorar cursos', '#/cursos' ] ], s: [ 'Busca cursos de programacion' ] },
		{ id: 'buscar_docentes', p: [ /como (busco|buscar|encuentro|encontrar|veo|ver) (a )?(un |los )?(docente|docentes|profesor|profesores|profe)/ ], t: 'Entra a Docentes y busca por nombre, o escribe el curso para ver quien lo dicta (por ejemplo, profesores de Calculo).', l: [ [ 'Ver docentes', '#/docentes' ] ], s: [ 'Busca docentes de Base de Datos' ] },
		{ id: 'interpretar', p: [ /como (interpreto|interpretar|leo|leer|entiendo|entender)/, /que (significa|significan|son) (las )?(dimensiones|la huella|los valores)/, /huella de ensenanza/, /del 1 al 5/ ], t: 'Cada docente tiene una huella de siete dimensiones del 1 al 5: claridad, justicia al calificar, flexibilidad, carga de trabajo, enfoque practico, dinamismo y retroalimentacion. En carga de trabajo un valor alto significa MAS carga, no mejor. Con menos de 3 reseñas veras Datos insuficientes. Revisa tambien la confiabilidad: alta (20 o mas reseñas recientes), media (8 a 19) o baja (menos de 8).', l: [ [ 'Las siete dimensiones', '#/inicio/dimensiones' ] ], s: [ 'Que es la confiabilidad?', 'Como puedo comparar dos secciones?' ] },
		{ id: 'confiabilidad', p: [ /confiabilidad/, /confiable/ ], t: 'La confiabilidad indica cuanto respaldo tiene una evaluacion segun las reseñas de los dos ultimos ciclos: alta con 20 o mas, media de 8 a 19 y baja con menos de 8.', l: [], s: [ 'Como interpreto las evaluaciones?' ] },
		{ id: 'comparar', p: [ /como (comparo|comparar|puedo comparar)/, /comparador/, /comparar (dos|tres|secciones|docentes)/ ], t: 'Abre un curso y pulsa Comparar en dos o tres secciones del mismo curso. Luego pulsa Comparar ahora en la barra inferior. Veras las secciones lado a lado; puedes activar Mostrar solo diferencias y compartir el enlace.', l: [ [ 'Ir al comparador', '#/comparar' ] ], s: [ 'Busca cursos de matematica' ] },
		{ id: 'resenas', p: [ /como (publico|publicar|dejo|dejar|escribo|escribir) (una )?resena/, /anonim/, /se vera mi nombre/ ], t: 'Para reseñar necesitas iniciar sesion. Valoras las siete dimensiones y dejas un comentario de 30 a 500 caracteres. Tu nombre no se muestra: solo tu carrera y ciclo, si decides indicarlos. Las reseñas pasan por moderacion.', l: [ [ 'Publicar una reseña', '#/publicar-resena' ] ], s: [] },
		{ id: 'accesibilidad', p: [ /accesibilidad/, /dislexia/, /tamano de (letra|texto)/, /letra (mas )?grande/, /alto contraste/, /modo oscuro/, /interlineado/, /tipografia/ ], t: 'Pulsa el boton Accesibilidad de la cabecera. Puedes activar alto contraste, modo oscuro o fondo crema, cambiar el tamaño del texto, el espaciado entre letras, el interlineado y la tipografia, y reducir animaciones. Tus preferencias se guardan solo en tu navegador.', l: [ [ 'Declaracion de accesibilidad', '#/accesibilidad' ] ], s: [ 'Como uso la busqueda por voz?' ] },
		{ id: 'voz', p: [ /busqueda por voz/, /microfono/, /por voz/ ], t: 'Pulsa el icono de microfono del buscador, acepta el permiso y di, por ejemplo, Buscar profesores de Matematica. Veras el texto reconocido y podras corregirlo. Funciona en navegadores compatibles como Chrome, Edge o Safari.', l: [], s: [] },
		{ id: 'gracias', p: [ /^(gracias|muchas gracias|genial|perfecto|listo)\b/ ], t: 'De nada. Si necesitas algo mas, aqui estoy.', l: [], s: SUGG },
	];

	// ESTUDIO: Crea el objeto de respuesta y limita el numero de enlaces y sugerencias.
	function reply( text, intent, links, suggestions, ctx ) {
		return { text, intent, links: ( links || [] ).slice( 0, 6 ), suggestions: ( suggestions || [] ).slice( 0, 4 ), ctx };
	}
	// ESTUDIO: Devuelve un mensaje cuando no hay coincidencias en los datos registrados.
	function notFound( term, what, ctx ) {
		const subj = { docentes: 'docentes registrados', cursos: 'cursos registrados', docente: 'ningun docente registrado', todo: 'cursos ni docentes registrados' }[ what ];
		return reply( term ? `No encontre ${ subj } en JZING para ${ term }. Revisa la ortografia o prueba con el codigo del curso. Solo muestro informacion registrada en la plataforma.` : 'No encontre ese registro en JZING.', 'no_encontrado', [], [ 'Como busco un curso?' ], ctx );
	}
	// ESTUDIO: Consulta los cursos del docente y guarda su id en el contexto.
	function coursesOf( id, ctx ) {
		const d = JZ.docente( id );
		ctx.docente = id;
		const lines = d.courses.map( ( c ) => `- ${ c.title } (${ c.code })` );
		return reply( `${ d.name } tiene registrados estos cursos:\n${ lines.join( '\n' ) }`, 'cursos_docente', [ [ 'Ver perfil - ' + d.name, '#/docentes/' + d.slug ] ], [ 'Muestrame las evaluaciones de este docente' ], ctx );
	}
	// ESTUDIO: Consulta las dimensiones y muestra solo valores con suficiente informacion.
	function evaluationOf( id, ctx ) {
		const d = JZ.docente( id );
		ctx.docente = id;
		if ( ! d.stats.count ) {
			return reply( `${ d.name } todavia no tiene reseñas publicadas.`, 'evaluacion', [ [ d.name, '#/docentes/' + d.slug ] ], [], ctx );
		}
		const lines = JZ.DIMS.map( ( dim ) => {
			const v = d.stats.dims[ dim.key ];
			return `- ${ dim.label }: ${ v.enough ? `${ JZ.num( v.avg ) } de 5 (${ v.count } reseñas)` : 'datos insuficientes' }`;
		} );
		return reply( `Huella de enseñanza de ${ d.name } (${ d.rel.label.toLowerCase() }, ${ d.stats.count } reseñas en total):\n${ lines.join( '\n' ) }\nRecuerda: en carga de trabajo, un valor alto significa mas carga.`, 'evaluacion', [ [ 'Ver perfil completo', '#/docentes/' + d.slug ] ], [ 'Que cursos dicta este profesor?' ], ctx );
	}
	// ESTUDIO: Distingue cero, uno o varios docentes antes de responder.
	function pick( term, display, ctx, fn ) {
		const docs = JZ.docentes( { q: term } );
		if ( ! docs.length ) {
			return notFound( display, 'docente', ctx );
		}
		if ( docs.length > 1 ) {
			return reply( 'Encontre varios docentes con ese nombre. Cual de ellos?\n' + docs.map( ( d ) => '- ' + d.name ).join( '\n' ), 'desambiguar', docs.map( ( d ) => [ d.name, '#/docentes/' + d.slug ] ), docs.slice( 0, 3 ).map( ( d ) => 'Evaluaciones de ' + d.name ), ctx );
		}
		return fn( docs[ 0 ].id, ctx );
	}

	// ESTUDIO: Punto de entrada: recibe el mensaje y el contexto, y devuelve respuesta, enlaces y sugerencias.
	JZ.assistantRespond = function ( message, context ) {
		const ctx = { docente: ( context && context.docente ) || 0 };
		message = String( message || '' ).trim().slice( 0, 300 );
		const n = JZ.normalize( message );
		if ( ! n ) {
			return reply( FAQ[ 0 ].t, 'menu', [], SUGG, ctx );
		}
		// ESTUDIO: Prueba cada regla FAQ; some comprueba si al menos un patron coincide.
		for ( const f of FAQ ) {
			if ( f.p.some( ( re ) => re.test( n ) ) ) {
				return reply( f.t, 'faq_' + f.id, f.l, f.s, ctx );
			}
		}
		if ( /\b(significa|que es|explica)\b/.test( n ) ) {
			const dim = JZ.DIMS.find( ( d ) => n.includes( JZ.normalize( d.short ) ) || n.includes( JZ.normalize( d.label ) ) );
			if ( dim ) {
				return reply( `${ dim.label }: ${ dim.description }`, 'dimension', [], [ 'Como interpreto las evaluaciones?' ], ctx );
			}
		}
		// ESTUDIO: Detecta referencias como este docente para reutilizar el contexto anterior.
		const refers = /\b(este|esta|ese|esa)\s+(profesora?|profe|docente|maestr[oa])\b/.test( n );
		if ( refers && ctx.docente ) {
			return /\b(cursos?|materias?|dicta|ensena)\b/.test( n ) ? coursesOf( ctx.docente, ctx ) : evaluationOf( ctx.docente, ctx );
		}
		// ESTUDIO: Reutiliza la interpretacion del buscador central.
		const i = JZ.interpret( message );
		if ( refers && ! i.term ) {
			return reply( 'De que docente hablas? Escribe su nombre, por ejemplo: Muestrame las evaluaciones de Andrea Salinas.', 'falta_docente', [], [ 'Busca docentes de Base de Datos' ], ctx );
		}
		if ( ! i.term ) {
			return reply( 'No estoy seguro de haber entendido. Puedo buscar cursos o docentes registrados, mostrar evaluaciones por dimensiones y explicarte como usar JZING:', 'fallback', [], SUGG, ctx );
		}
		if ( i.intent === 'cursos_de_docente' ) {
			return pick( i.term, i.display, ctx, coursesOf );
		}
		if ( i.intent === 'evaluaciones_docente' ) {
			return pick( i.term, i.display, ctx, evaluationOf );
		}
		const type = i.intent === 'docentes' || i.intent === 'cursos' ? i.intent : 'todo';
		// ESTUDIO: Consulta la misma fuente de datos que el buscador escrito.
		const r = JZ.search( message, type, 5 );
		if ( ! r.total ) {
			const explicit = /\b(busca\w*|encuentra\w*|muestra\w*|ver|curso|cursos|codigo|profes\w*|docentes?)\b/.test( n );
			return explicit ? notFound( i.display, type, ctx ) : reply( 'No estoy seguro de haber entendido. Puedo buscar cursos o docentes registrados, mostrar evaluaciones por dimensiones y explicarte como usar JZING:', 'fallback', [], SUGG, ctx );
		}
		const lines = [];
		const links = [];
		r.cursos.forEach( ( c ) => {
			lines.push( `- Curso: ${ c.title } (${ c.code }) - ${ JZ.plural( c.sections.length, 'seccion', 'secciones' ) } este ciclo` );
			links.push( [ c.title, '#/cursos/' + c.slug ] );
		} );
		r.docentes.forEach( ( d ) => {
			lines.push( `- Docente: ${ d.name } - ${ d.courses.map( ( c ) => c.title ).join( ', ' ) } (${ d.rel.label })` );
			links.push( [ d.name, '#/docentes/' + d.slug ] );
		} );
		if ( r.docentes.length === 1 ) {
			ctx.docente = r.docentes[ 0 ].id;
		}
		const head = type === 'docentes' ? `Encontre estos docentes relacionados con ${ i.display }:` : type === 'cursos' ? `Estos cursos coinciden con ${ i.display }:` : `Esto encontre para ${ i.display }:`;
		return reply( head + '\n' + lines.join( '\n' ), type, links, r.docentes.length ? [ 'Muestrame las evaluaciones de este docente' ] : [ 'Como puedo comparar dos secciones?' ], ctx );
	};
	// ESTUDIO: Publica las sugerencias para que archivos de interaccion pueda mostrarlas.
	JZ.assistantSuggestions = SUGG;
}() );
