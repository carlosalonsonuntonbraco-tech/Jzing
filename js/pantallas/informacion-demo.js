(function () {
	'use strict';
	const JZ = window.JZ;
	const C = JZ.c;
	const e = JZ.esc;
	const i = C.icon;
	const P = JZ.pages;
	const home = JZ.ayudasPantalla.home;
	const head = JZ.ayudasPantalla.head;
	const chipRemove = JZ.ayudasPantalla.chipRemove;
	/* Sobre esta demostracion ------------------------------------------------------------------------- */
	// ESTUDIO: Explica los limites de la demostracion.
	P.demo = () => {
		const real = [ 'Diseño completo: colores, tipografia, tarjetas, botones, formularios y responsive ', 'Navegacion entre todas las paginas', 'Busqueda escrita con sugerencias e interpretacion ("profesores de Matematica", "cursos que dicta Salinas")', 'Busqueda por voz (Web Speech API) en navegadores compatibles', 'Filtros por carrera, ciclo, curso y dimension; orden por dimension', 'Huella de enseñanza, confiabilidad, como evalua y teoria/practica (calculadas en el navegador)', 'Comparador de 2 o 3 secciones o docentes, solo diferencias, quitar y copiar enlace', 'Panel de accesibilidad completo, menu hamburguesa y navegacion por teclado' ];
		const sim = [ [ 'Datos de docentes, cursos, secciones y reseñas', 'Archivo JavaScript fijo con datos ficticios' ], [ 'Inicio de sesion', 'Registro y acceso local con cuentas de practica; sin autenticacion de servidor' ], [ 'Publicar, editar y eliminar reseñas', 'localStorage de este navegador; cada compañero ve solo sus cambios' ], [ 'Marcar util y reportar', 'localStorage; el ocultamiento automatico por 3 reportes se explica pero no se alcanza con una sola persona' ], [ 'Panel de moderacion', 'Panel local de moderacion' ], [ 'JZING Assistant', 'Respuestas mediante reglas de JavaScript en el navegador' ], [ 'Enlace compartido del comparador', 'Al publicar en GitHub Pages, el enlace comparte la seleccion de cursos o docentes, no los datos locales' ] ];
		return { title: 'Sobre esta demostracion - JZING', html: `${ head( [ home, [ 'Sobre esta demo' ] ], 'Sobre esta demostracion', 'Version estatica para enseñar la interfaz. No necesita servidor, base de datos ni instalacion.', true ) }
<div class="jz-container jz-container--narrow jz-page-body"><article class="jz-prose">
	<h2>Funciona igual que en la plataforma</h2><ul>${ real.map( ( x ) => `<li>${ e( x ) }</li>` ).join( '' ) }</ul>
	<h2>Funciones simuladas ${ C.sim( 'Simulado' ) }</h2>
	<div class="jz-compare-scroll"><table class="jz-compare" style="--cols:1"><thead><tr><th scope="col">Funcion</th><th scope="col">Como se simula</th></tr></thead><tbody>${ sim.map( ( [ a, b ] ) => `<tr><th scope="row">${ e( a ) }</th><td>${ e( b ) }</td></tr>` ).join( '' ) }</tbody></table></div>
	<h2>Datos de ejemplo</h2><p>${ JZ.courses().length } cursos, ${ JZ.docentes().length } docentes y ${ JZ.publishedReviews().length } reseñas publicadas, todos ficticios. Ningun nombre corresponde a un docente real de la UPC.</p>
	<p>JZING es un proyecto academico independiente y no es un servicio oficial de la Universidad Peruana de Ciencias Aplicadas (UPC).</p>
	<h2>Reiniciar la demostracion</h2><p>Borra las cuentas registradas, la sesion, las reseñas creadas, las marcas, los reportes y el comparador guardados en este navegador. Las preferencias de accesibilidad se mantienen.</p>
	<p><button type="button" class="jz-btn jz-btn--danger" data-demo-reset>${ i( 'trash' ) }<span>Reiniciar datos de la demo</span></button></p>
</article></div>` };
	};

	// ESTUDIO: Pantalla alternativa para rutas que no existen.
	P.notFound = () => ( { title: 'Pagina no encontrada - JZING', html: `<div class="jz-container jz-container--narrow jz-page-body jz-404"><p class="jz-404__code" aria-hidden="true">404</p><h1 class="jz-page-title">No encontramos esta pagina</h1><p class="jz-lead">Puede que el enlace haya cambiado. Busca el curso o docente que necesitas:</p>${ C.searchForm( { id: 'jz-404-search', size: 'lg' } ) }<p><a class="jz-btn jz-btn--secondary" href="#/">Volver al inicio</a></p></div>` } );

}());
