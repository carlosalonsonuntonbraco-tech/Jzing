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
	/* Resultados de busqueda ----------------------------------------------------------------- */
	// ESTUDIO: Resultados de la busqueda interpretada.
	P.buscar = ( r ) => {
		const q = r.params.get( 'q' ) || '';
		const res = q.trim() ? JZ.search( q, 'todo', 12 ) : null;
		const tips = [ 'profesores de Matematica', 'Base de Datos', 'cursos que dicta Salinas', 'JZ-AE201' ];
		let body;
		if ( ! res ) {
			body = `<div class="jz-search-tips"><h2 class="jz-subtitle">Ideas para buscar</h2><ul class="jz-chips" role="list">${ tips.map( ( t ) => `<li><a class="jz-chip jz-chip--button" href="${ JZ.hash( 'buscar', { q: t } ) }">${ e( t ) }</a></li>` ).join( '' ) }</ul></div>`;
		} else {
			body = `${ res.label ? `<p class="jz-interpretation">${ i( 'info' ) } <span>Interpretamos tu busqueda como: ${ e( res.label ) }</span></p>` : '' }
			${ ! res.total ? C.empty( 'Sin resultados', res.message, '#/cursos', 'Ver todos los cursos' ) : '' }
			${ res.cursos.length ? `<section class="jz-section--tight" aria-labelledby="jz-res-cursos"><h2 class="jz-subtitle" id="jz-res-cursos">${ JZ.plural( res.cursos.length, 'curso', 'cursos' ) }</h2><div class="jz-grid jz-grid--3">${ res.cursos.map( ( c ) => C.courseCard( c ) ).join( '' ) }</div></section>` : '' }
			${ res.docentes.length ? `<section class="jz-section--tight" aria-labelledby="jz-res-docentes"><h2 class="jz-subtitle" id="jz-res-docentes">${ JZ.plural( res.docentes.length, 'docente', 'docentes' ) }</h2><div class="jz-grid jz-grid--3">${ res.docentes.map( ( d ) => C.docenteCard( d ) ).join( '' ) }</div></section>` : '' }`;
		}
		return { title: 'Buscar - JZING', html: `${ head( [ home, [ 'Buscar' ] ], q ? `Resultados para ${ e( q ) }` : 'Buscar cursos y docentes', '', false, C.searchForm( { id: 'jz-page-search', value: q, size: 'lg', label: 'Escribe o dicta tu busqueda' } ) ) }<div class="jz-container jz-page-body">${ body }</div>` };
	};


}());
