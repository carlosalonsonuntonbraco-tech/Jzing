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
	/* Catalogo de docentes ---------------------------------------------------------- */
	// ESTUDIO: Catalogo de docentes con busqueda y filtro por curso.
	P.docentes = ( r ) => {
		const q = r.params.get( 'q' ) || '';
		const curso = Number( r.params.get( 'curso' ) || 0 );
		const items = JZ.docentes( { q, curso } );
		return { title: 'Docentes - JZING', html: `${ head( [ home, [ 'Docentes' ] ], 'Docentes', 'Cada tarjeta resume la huella de enseñanza en siete dimensiones. No ordenamos de "mejor" a "peor": el orden es alfabetico.' ) }
<div class="jz-container jz-page-body"><div class="jz-layout-filters">
	<aside class="jz-filters" aria-labelledby="jz-doc-filters"><form class="jz-filters__form" data-route-form="docentes">
		<h2 class="jz-filters__title" id="jz-doc-filters">${ i( 'filter' ) } Filtros</h2>
		${ C.searchInline( { value: q, type: 'docentes', label: 'Nombre o area del docente', placeholder: 'Ej.: Salinas' } ) }
		<div class="jz-field"><label for="jz-f-curso">Dicta el curso</label><select id="jz-f-curso" name="curso"><option value="0">Cualquier curso</option>${ JZ.courses().map( ( c ) => `<option value="${ c.id }" ${ c.id === curso ? 'selected' : '' }>${ e( c.title ) }</option>` ).join( '' ) }</select></div>
		<div class="jz-filters__actions"><button type="submit" class="jz-btn jz-btn--primary jz-btn--block">Aplicar filtros</button>${ q || curso ? '<a class="jz-btn jz-btn--tertiary jz-btn--block" href="#/docentes">Limpiar</a>' : '' }</div>
	</form></aside>
	<section class="jz-results" aria-labelledby="jz-doc-results">
		<div class="jz-results__head"><h2 class="jz-results__title" id="jz-doc-results">${ JZ.plural( items.length, 'docente', 'docentes' ) }</h2></div>
		${ items.length ? `<div class="jz-grid jz-grid--2">${ items.map( ( d ) => C.docenteCard( d ) ).join( '' ) }</div>` : C.empty( 'No encontramos docentes', q ? `Ningun docente registrado coincide con ${ q }.` : 'No hay docentes con estos filtros.', '#/docentes', 'Ver todos los docentes', 'users' ) }
	</section>
</div></div>` };
	};

	/* Perfil docente ------------------------------------------------------------------ */
	// ESTUDIO: Perfil con dimensiones, cursos y reseñas filtrables.
	P.docente = ( r ) => {
		const base = JZ.docente( r.path[ 1 ] );
		if ( ! base ) {
			return P.notFound();
		}
		let courseId = Number( r.params.get( 'curso' ) || 0 );
		if ( courseId && ! base.courses.some( ( c ) => c.id === courseId ) ) {
			courseId = 0;
		}
		const d = courseId ? JZ.docente( base.id, courseId ) : base;
		const s = d.stats;
		const has = s.count > 0;
		const path = 'docentes/' + d.slug;
		const courseTitle = courseId ? d.courses.find( ( c ) => c.id === courseId ).title : '';
		const rcurso = Number( r.params.get( 'rcurso' ) || courseId || 0 );
		const rciclo = r.params.get( 'rciclo' ) || '';
		const rorden = r.params.get( 'rorden' ) === 'util' ? 'util' : 'reciente';
		const rpag = Math.max( 1, Number( r.params.get( 'rpag' ) || 1 ) );
		const all = JZ.reviewsFor( d.id, { curso: rcurso, periodo: rciclo, orden: rorden } );
		const pages = Math.max( 1, Math.ceil( all.length / 6 ) );
		const page = all.slice( ( rpag - 1 ) * 6, rpag * 6 );
		const sections = JZ.sectionsFor( { docente: d.id } );
		const rparams = { curso: courseId, rcurso, rciclo, rorden: rorden === 'util' ? 'util' : '' };
		const flags = [];
		if ( s.fechas_anticipadas != null ) {
			const ok = s.fechas_anticipadas >= 50;
			flags.push( `<li class="${ ok ? 'is-ok' : 'is-warn' }">${ i( ok ? 'check' : 'alert' ) }<span>Comunica las fechas de evaluacion con anticipacion (${ s.fechas_anticipadas } % de reseñas)</span></li>` );
		}
		if ( s.respeta_horario != null ) {
			const ok = s.respeta_horario >= 50;
			flags.push( `<li class="${ ok ? 'is-ok' : 'is-warn' }">${ i( ok ? 'check' : 'alert' ) }<span>${ ok ? `${ s.respeta_horario } % de reseñas indica que respeta el horario de clase` : `Suele no respetar el horario de clase (solo ${ s.respeta_horario } % indica que si)` }</span></li>` );
		}
		if ( s.evaluaciones && s.evaluaciones.sorpresa > 50 ) {
			flags.push( `<li class="is-warn">${ i( 'alert' ) }<span>Suele tomar evaluaciones sorpresa (${ s.evaluaciones.sorpresa } % de reseñas)</span></li>` );
		}
		return { title: `${ d.name } - JZING`, html: `
<div class="jz-page-head jz-page-head--profile"><div class="jz-container">${ C.crumbs( [ home, [ 'Docentes', '#/docentes' ], [ d.name ] ] ) }
	<div class="jz-profile">${ C.avatar( d.initials, 'lg' ) }
		<div class="jz-profile__body"><div class="jz-card__badges">${ has ? C.reliability( d.rel, true ) : '' }${ C.apta( s.apta_trabajo ) }${ C.demoBadge() }</div>
			<h1 class="jz-page-title">${ e( d.name ) }</h1><p class="jz-profile__sub">${ e( [ d.grado, d.area ].filter( Boolean ).join( ' - ' ) ) }</p>
			<dl class="jz-profile__stats"><div><dt>Reseñas</dt><dd class="jz-num">${ s.count }</dd></div><div><dt>Recientes (2 ciclos)</dt><dd class="jz-num">${ s.recent }</dd></div><div><dt>Cursos</dt><dd class="jz-num">${ d.courses.length }</dd></div></dl>
		</div>
		<div class="jz-profile__actions">${ C.compareBtn( 'docentes', d.id, d.name ) }<a class="jz-btn jz-btn--primary" href="${ JZ.hash( 'publicar-resena', { docente: d.id, curso: courseId } ) }">${ i( 'edit' ) }<span>Publicar reseña</span></a></div>
	</div>
	<p class="jz-profile__bio">${ e( d.excerpt ) }</p>
</div></div>
<div class="jz-container jz-page-body">
	${ d.courses.length > 1 ? `<nav class="jz-tabs" aria-label="Ver evaluacion por curso"><ul role="list"><li><a href="#/${ e( path ) }" ${ ! courseId ? 'aria-current="page"' : '' }>Todos los cursos</a></li>${ d.courses.map( ( c ) => `<li><a href="${ JZ.hash( path, { curso: c.id } ) }" ${ c.id === courseId ? 'aria-current="page"' : '' }>${ e( c.title ) }</a></li>` ).join( '' ) }</ul></nav>` : '' }
	<div class="jz-profile-grid">
		<div class="jz-profile-grid__main">
			<section class="jz-panel" aria-labelledby="jz-huella-title"><h2 class="jz-panel__title" id="jz-huella-title">Huella de enseñanza</h2>
				<p class="jz-panel__sub">${ courseTitle ? `Promedio de reseñas publicadas en ${ e( courseTitle ) }.` : 'Promedio de reseñas publicadas en todos sus cursos.' } Toca una dimension para ver que significa.</p>
				${ has ? `${ C.huella( s ) }<p class="jz-panel__note">${ i( 'info' ) } Escala del 1 al 5. En carga de trabajo, un valor alto indica mas carga. Con menos de 3 reseñas mostramos Datos insuficientes.</p>` : C.empty( 'Aun no hay reseñas publicadas', 'Cuando haya reseñas, veras aqui sus siete dimensiones.', JZ.hash( 'publicar-resena', { docente: d.id } ), 'Se el primero en reseñar', 'layers' ) }
			</section>
			<section class="jz-panel" id="resenas" aria-labelledby="jz-reviews-title" tabindex="-1">
				<div class="jz-panel__head"><h2 class="jz-panel__title" id="jz-reviews-title">Lo que dicen sus estudiantes</h2><span class="jz-muted">${ JZ.plural( all.length, 'reseña', 'reseñas' ) }</span></div>
				<form class="jz-inline-filters" data-route-form="${ e( path ) }" data-keep="curso">
					<input type="hidden" name="curso" value="${ courseId || '' }">
					<div class="jz-field"><label for="jz-r-curso">Curso</label><select id="jz-r-curso" name="rcurso"><option value="0">Todos</option>${ d.courses.map( ( c ) => `<option value="${ c.id }" ${ c.id === rcurso ? 'selected' : '' }>${ e( c.title ) }</option>` ).join( '' ) }</select></div>
					<div class="jz-field"><label for="jz-r-ciclo">Ciclo</label><select id="jz-r-ciclo" name="rciclo"><option value="">Todos</option>${ JZ.periods.list( 10 ).map( ( p ) => `<option value="${ p }" ${ p === rciclo ? 'selected' : '' }>${ p }</option>` ).join( '' ) }</select></div>
					<div class="jz-field"><label for="jz-r-orden">Ordenar</label><select id="jz-r-orden" name="rorden"><option value="reciente">Mas recientes</option><option value="util" ${ rorden === 'util' ? 'selected' : '' }>Mas utiles</option></select></div>
					<button type="submit" class="jz-btn jz-btn--secondary jz-btn--sm">Filtrar</button>
				</form>
				${ page.length ? `<div class="jz-reviews" data-reviews>${ page.map( C.reviewItem ).join( '' ) }</div>${ pages > 1 ? `<nav class="jz-pagination" aria-label="Paginas de reseñas"><ul>${ rpag > 1 ? `<li><a href="${ JZ.hash( path, { ...rparams, rpag: rpag - 1 } ) }" data-scroll="resenas">Anteriores</a></li>` : '' }<li><span aria-current="page">Pagina ${ rpag } de ${ pages }</span></li>${ rpag < pages ? `<li><a href="${ JZ.hash( path, { ...rparams, rpag: rpag + 1 } ) }" data-scroll="resenas">Siguientes</a></li>` : '' }</ul></nav>` : '' }` : C.empty( 'No hay reseñas con estos filtros', 'Prueba con otro curso o ciclo.', '#/' + path, 'Ver todas las reseñas', 'chat' ) }
			</section>
		</div>
		<aside class="jz-profile-grid__side" aria-label="Detalles de la clase">
			${ has ? `<section class="jz-panel jz-panel--compact" aria-labelledby="jz-style-title"><h2 class="jz-panel__title" id="jz-style-title">Estilo de clase</h2>${ C.splitBar( s.teoria_pct ) }<p class="jz-panel__note">Proporcion aproximada del tiempo de clase segun las reseñas: teoria (explicaciones) y practica (ejercicios). No representa el peso de las notas.</p>${ s.herramientas_vivo >= 50 ? `<p>${ C.badge( 'Usa herramientas en vivo', 'info', 'check' ) }</p>` : '' }</section>
			<section class="jz-panel jz-panel--compact" aria-labelledby="jz-eval-title"><h2 class="jz-panel__title" id="jz-eval-title">Como evalua</h2>
				${ s.evaluaciones ? `<ul class="jz-facts" role="list">${ Object.entries( s.evaluaciones ).filter( ( [ k, v ] ) => v > 0 && k !== 'sorpresa' ).map( ( [ k, v ] ) => `<li><span>${ JZ.EVAL_LABELS[ k ] }</span><strong class="jz-num">${ v } %</strong></li>` ).join( '' ) }</ul><p class="jz-panel__note">Porcentaje de reseñas que mencionan cada tipo de evaluacion. No es el peso de la nota; los porcentajes pueden sumar mas de 100.</p>` : '' }
				${ s.trabajo ? `<h3 class="jz-panel__subtitle">Trabajos</h3><ul class="jz-facts" role="list">${ Object.entries( s.trabajo ).map( ( [ k, v ] ) => `<li><span>${ JZ.WORK_LABELS[ k ] }</span><strong class="jz-num">${ v } %</strong></li>` ).join( '' ) }</ul>` : '' }
				<ul class="jz-flags" role="list">${ flags.join( '' ) }</ul>
				<p class="jz-panel__note">Basado en ${ JZ.plural( s.count, 'reseña', 'reseñas' ) }.</p>
			</section>` : '' }
			<section class="jz-panel jz-panel--compact" aria-labelledby="jz-sec-title"><h2 class="jz-panel__title" id="jz-sec-title">Secciones ${ e( JZ.PERIOD ) }</h2>
				${ sections.length ? `<ul class="jz-section-list" role="list">${ sections.map( ( x ) => `<li><div><a href="#/cursos/${ e( x.courseObj.slug ) }"><strong>${ e( x.courseObj.title ) }</strong></a> <span class="jz-chip jz-chip--accent">${ e( x.code ) }</span><p class="jz-muted">${ e( x.schedule ) }</p></div>${ C.compareBtn( 'secciones', x.id, `${ x.code } - ${ d.name }`, x.course, x.courseObj.title ) }</li>` ).join( '' ) }</ul>` : '<p class="jz-muted">Sin secciones registradas en el ciclo actual.</p>' }
			</section>
		</aside>
	</div>
</div>` };
	};


}());
