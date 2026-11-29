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
	/* Catalogo de cursos ---------------------------------------------------------- */
	// ESTUDIO: Catalogo de cursos con filtros y tarjetas.
	P.cursos = ( r ) => {
		const q = r.params.get( 'q' ) || '';
		const carrera = r.params.get( 'carrera' ) || '';
		const ciclo = Number( r.params.get( 'ciclo' ) || 0 );
		const items = JZ.courses( { q, carrera, ciclo } );
		const filtered = q || carrera || ciclo;
		const base = { q, carrera, ciclo };
		const without = ( k ) => JZ.hash( 'cursos', { ...base, [ k ]: '' } );
		return { title: 'Cursos - JZING', html: `${ head( [ home, [ 'Cursos' ] ], 'Explora cursos', `Busca por nombre o codigo y revisa las secciones y docentes del ciclo ${ e( JZ.PERIOD ) }.` ) }
<div class="jz-container jz-page-body"><div class="jz-layout-filters">
	<aside class="jz-filters" aria-labelledby="jz-filters-title"><form class="jz-filters__form" data-route-form="cursos">
		<h2 class="jz-filters__title" id="jz-filters-title">${ i( 'filter' ) } Filtros</h2>
		${ C.searchInline( { value: q, type: 'cursos', label: 'Nombre o codigo del curso' } ) }
		<div class="jz-field"><label for="jz-f-carrera">Carrera</label><select id="jz-f-carrera" name="carrera"><option value="">Todas las carreras</option>${ JZ.careers().map( ( c ) => `<option value="${ e( c.slug ) }" ${ c.slug === carrera ? 'selected' : '' }>${ e( c.name ) }</option>` ).join( '' ) }</select></div>
		<div class="jz-field"><label for="jz-f-ciclo">Ciclo de la malla</label><select id="jz-f-ciclo" name="ciclo"><option value="0">Todos los ciclos</option>${ Array.from( { length: 10 }, ( _, n ) => `<option value="${ n + 1 }" ${ ciclo === n + 1 ? 'selected' : '' }>Ciclo ${ n + 1 }</option>` ).join( '' ) }</select></div>
		<div class="jz-filters__actions"><button type="submit" class="jz-btn jz-btn--primary jz-btn--block">Aplicar filtros</button>${ filtered ? '<a class="jz-btn jz-btn--tertiary jz-btn--block" href="#/cursos">Limpiar</a>' : '' }</div>
	</form></aside>
	<section class="jz-results" aria-labelledby="jz-results-title">
		<div class="jz-results__head"><h2 class="jz-results__title" id="jz-results-title" aria-live="polite">${ JZ.plural( items.length, 'curso encontrado', 'cursos encontrados' ) }</h2>
		${ filtered ? `<ul class="jz-active-filters" role="list" aria-label="Filtros activos">${ q ? chipRemove( `${ q }`, without( 'q' ) ) : '' }${ carrera ? chipRemove( JZ.careerName( carrera ), without( 'carrera' ) ) : '' }${ ciclo ? chipRemove( `Ciclo ${ ciclo }`, without( 'ciclo' ) ) : '' }</ul>` : '' }</div>
		${ items.length ? `<div class="jz-grid jz-grid--2">${ items.map( ( c ) => C.courseCard( c ) ).join( '' ) }</div>` : C.empty( 'No encontramos ese curso', q ? `No hay cursos que coincidan con ${ q }. Revisa el codigo o prueba con menos palabras.` : 'No hay cursos con estos filtros.', '#/cursos', 'Ver todos los cursos' ) }
	</section>
</div></div>` };
	};

	/* Ficha de curso --------------------------------------------------------------- */
	// ESTUDIO: Ficha de curso con secciones y docentes disponibles.
	P.curso = ( r ) => {
		const c = JZ.course( r.path[ 1 ] );
		if ( ! c ) {
			return P.notFound();
		}
		const min = {};
		JZ.DIM_KEYS.forEach( ( k ) => {
			const v = Number( r.params.get( 'min_' + k ) || 0 );
			if ( v >= 1 && v <= 5 ) {
				min[ k ] = v;
			}
		} );
		const orden = JZ.DIM_KEYS.includes( r.params.get( 'orden' ) ) ? r.params.get( 'orden' ) : '';
		const apta = r.params.get( 'apta' ) === '1';
		let sections = c.sections.filter( ( s ) => ( ! apta || s.stats.apta_trabajo ) && Object.entries( min ).every( ( [ k, v ] ) => s.stats.dims[ k ].avg != null && s.stats.dims[ k ].avg >= v ) );
		if ( orden ) {
			const asc = ! JZ.higherIsBetter( orden );
			sections = sections.slice().sort( ( a, b ) => {
				const va = a.stats.dims[ orden ].avg;
				const vb = b.stats.dims[ orden ].avg;
				if ( va == null || vb == null ) {
					return va == null ? ( vb == null ? 0 : 1 ) : -1;
				}
				return asc ? va - vb : vb - va;
			} );
		}
		const hidden = c.sections.length - sections.length;
		const filtered = Object.keys( min ).length || apta;
		const current = { orden, apta: apta ? 1 : '' };
		Object.entries( min ).forEach( ( [ k, v ] ) => ( current[ 'min_' + k ] = v ) );
		const path = 'cursos/' + c.slug;
		const dimLabel = Object.fromEntries( JZ.DIMS.map( ( d ) => [ d.key, d.label ] ) );
		return { title: `${ c.title } - JZING`, html: `
<div class="jz-page-head"><div class="jz-container">${ C.crumbs( [ home, [ 'Cursos', '#/cursos' ], [ c.title ] ] ) }
	<div class="jz-course-head"><div class="jz-card__top"><span class="jz-chip jz-chip--code">${ e( c.code ) }</span><span class="jz-chip">Ciclo ${ c.ciclo }</span><span class="jz-chip">${ JZ.plural( c.credits, 'credito', 'creditos' ) }</span>${ C.demoBadge() }</div>
	<h1 class="jz-page-title">${ e( c.title ) }</h1><p class="jz-muted">${ e( c.careerNames.join( ' - ' ) ) }</p></div>
	<div class="jz-prose jz-course-desc"><p>${ e( c.content ) }</p></div>
</div></div>
<div class="jz-container jz-page-body"><div class="jz-layout-filters">
	<aside class="jz-filters" aria-labelledby="jz-sec-filters"><form class="jz-filters__form" data-route-form="${ e( path ) }">
		<h2 class="jz-filters__title" id="jz-sec-filters">${ i( 'filter' ) } Filtrar secciones</h2>
		<fieldset class="jz-fieldset jz-fieldset--compact"><legend>Valor minimo por dimension</legend><p class="jz-fieldset__hint">Escala del 1 al 5. Carga: tareas fuera de clase (5 = mas trabajo). Enfoque practico: ejercicios y aplicacion. Dinamismo: variedad y participacion. Las secciones sin datos suficientes se ocultan.</p>
		${ JZ.DIMS.map( ( d ) => `<div class="jz-field jz-field--row"><label for="jz-min-${ d.key }">${ e( d.label ) }</label><select id="jz-min-${ d.key }" name="min_${ d.key }"><option value="">Cualquiera</option>${ [ 2, 3, 4, 5 ].map( ( v ) => `<option value="${ v }" ${ min[ d.key ] === v ? 'selected' : '' }>Minimo ${ v }</option>` ).join( '' ) }</select></div>` ).join( '' ) }
		</fieldset>
		<label class="jz-switch" for="jz-apta"><input type="checkbox" id="jz-apta" name="apta" value="1" role="switch" ${ apta ? 'checked' : '' }><span class="jz-switch__track" aria-hidden="true"></span><span>Solo aptas para quienes trabajan</span></label><p class="jz-help">Flexibilidad de 4 o mas, carga de 3 o menos y confiabilidad media o alta. No comprueba tu horario personal.</p>
		<div class="jz-field"><label for="jz-orden">Ordenar por</label><select id="jz-orden" name="orden"><option value="">Codigo de seccion</option>${ JZ.DIMS.map( ( d ) => `<option value="${ d.key }" ${ orden === d.key ? 'selected' : '' }>${ d.key === 'carga' ? 'Carga de trabajo (menor primero)' : e( d.label ) + ' (mayor primero)' }</option>` ).join( '' ) }</select><p class="jz-fieldset__hint">No existe orden por puntaje general: elige la dimension que mas te importa.</p></div>
		<div class="jz-filters__actions"><button type="submit" class="jz-btn jz-btn--primary jz-btn--block">Aplicar</button>${ filtered || orden ? `<a class="jz-btn jz-btn--tertiary jz-btn--block" href="#/${ e( path ) }">Limpiar</a>` : '' }</div>
	</form></aside>
	<section class="jz-results" id="secciones" aria-labelledby="jz-sections-title" tabindex="-1">
		<div class="jz-results__head"><h2 class="jz-results__title" id="jz-sections-title">${ JZ.plural( sections.length, 'seccion', 'secciones' ) } en ${ e( JZ.PERIOD ) }</h2>
		<p class="jz-results__order">Orden: ${ orden ? e( dimLabel[ orden ] ) : 'codigo de seccion' }</p>
		${ filtered ? `<p class="jz-alert jz-alert--info" role="status">${ i( 'info' ) }<span>${ JZ.plural( hidden, 'seccion oculta', 'secciones ocultas' ) } por los filtros.</span></p><ul class="jz-active-filters" role="list" aria-label="Filtros activos">${ Object.entries( min ).map( ( [ k, v ] ) => chipRemove( `${ dimLabel[ k ] } Minimo ${ v }`, JZ.hash( path, { ...current, [ 'min_' + k ]: '' } ) ) ).join( '' ) }${ apta ? chipRemove( 'Apta para quienes trabajan', JZ.hash( path, { ...current, apta: '' } ) ) : '' }</ul>` : '' }</div>
		${ sections.length ? `<div class="jz-grid jz-grid--2">${ sections.map( C.sectionCard ).join( '' ) }</div>` : c.sections.length ? C.empty( 'Ninguna seccion cumple los filtros', 'Prueba con un valor minimo mas bajo o quita algun filtro.', '#/' + path, 'Quitar filtros', 'filter' ) : C.empty( 'Sin secciones este ciclo', 'Este curso no tiene secciones registradas en el ciclo actual.', '#/cursos', 'Ver otros cursos', 'calendar' ) }
	</section>
</div></div>` };
	};


}());
