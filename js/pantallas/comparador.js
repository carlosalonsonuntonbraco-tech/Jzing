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
	/* Comparador -------------------------------------------------------------------------- */
	// ESTUDIO: Pantalla que organiza las opciones y atributos en columnas.
	P.comparar = ( r ) => {
		const type = r.params.get( 'tipo' ) === 'docentes' ? 'docentes' : 'secciones';
		const ids = ( r.params.get( 'ids' ) || '' ).split( ',' ).map( Number ).filter( Boolean );
		const data = JZ.compare( type, ids );
		const cols = data.items.map( ( it ) => ( type === 'secciones'
			? { id: it.id, title: it.docenteObj.name, kicker: `Seccion ${ it.code }`, url: `#/docentes/${ it.docenteObj.slug }?curso=${ it.course }`, schedule: it.schedule, stats: it.stats, rel: it.rel }
			: { id: it.id, title: it.name, kicker: it.courses.map( ( c ) => c.title ).join( ', ' ), url: `#/docentes/${ it.slug }`, schedule: '', stats: it.stats, rel: it.rel } ) );
		const n = cols.length;
		const best = {};
		const diffs = {};
		let biggest = { key: '', gap: 0 };
		JZ.DIMS.forEach( ( d ) => {
			const vals = {};
			cols.forEach( ( c, x ) => {
				if ( c.stats.dims[ d.key ].avg != null ) {
					vals[ x ] = c.stats.dims[ d.key ].avg;
				}
			} );
			const arr = Object.values( vals );
			diffs[ d.key ] = false;
			if ( arr.length >= 2 ) {
				const gap = Math.max( ...arr ) - Math.min( ...arr );
				diffs[ d.key ] = gap >= 0.5;
				const target = JZ.higherIsBetter( d.key ) ? Math.max( ...arr ) : Math.min( ...arr );
				if ( gap > 0 ) {
					best[ d.key ] = Object.keys( vals ).filter( ( k ) => vals[ k ] === target ).map( Number );
				}
				if ( gap > biggest.gap ) {
					biggest = { key: d.key, gap };
				}
			}
		} );
		const idsStr = cols.map( ( c ) => c.id ).join( ',' );
		const share = new URL( JZ.enlace(JZ.hash( 'comparar', { tipo: type, ids: idsStr } )), location.href ).href;
		const first = data.items[ 0 ];
		const lead = type === 'secciones' && first ? `${ e( first.courseObj.title ) } - Ciclo ${ e( first.period ) }` : n ? 'Huella global de cada docente (todos sus cursos).' : '';
		const dimLabel = Object.fromEntries( JZ.DIMS.map( ( d ) => [ d.key, d.label ] ) );
		const row = ( label, cells, diff = 1 ) => `<tr data-diff="${ diff }"><th scope="row" class="jz-compare__attr">${ label }</th>${ cells }</tr>`;
		const shareHtml = n >= 2 ? `<div class="jz-share" data-share data-share-url="${ e( share ) }"><button type="button" class="jz-btn jz-btn--secondary jz-btn--sm" data-share-copy>${ i( 'copy' ) }<span>Copiar enlace</span></button><a class="jz-btn jz-btn--secondary jz-btn--sm" href="https://wa.me/?text=${ encodeURIComponent( 'Mira esta comparacion en JZING: ' + share ) }" target="_blank" rel="noopener noreferrer">${ i( 'whatsapp' ) }<span>Enviar por WhatsApp</span><span class="screen-reader-text"> (se abre en una pestaña nueva)</span></a></div>` : '';
		return { title: 'Comparar - JZING', html: `
<div class="jz-page-head"><div class="jz-container">${ C.crumbs( [ home, [ 'Comparar' ] ] ) }<div class="jz-page-head__row"><div><h1 class="jz-page-title">${ type === 'docentes' ? 'Compara docentes' : 'Compara secciones' }</h1>${ lead ? `<p class="jz-lead">${ lead }</p>` : '' }</div>${ shareHtml }</div></div></div>
<div class="jz-container jz-page-body" data-compare-page data-type="${ type }" data-ids="${ idsStr }" data-course-id="${ type === 'secciones' && first ? first.course : 0 }" data-course-name="${ type === 'secciones' && first ? e( first.courseObj.title ) : '' }">
${ data.error ? `<p class="jz-alert jz-alert--warning" role="alert">${ i( 'alert' ) }<span>${ e( data.error ) }</span></p>` : '' }
${ ! n ? `<div data-compare-empty>${ C.empty( 'Tu comparador esta vacio', 'Abre un curso y pulsa Comparar en dos o tres secciones del mismo curso. Tambien puedes comparar docentes desde su tarjeta.', '#/cursos', 'Explorar cursos', 'columns' ) }<p class="jz-compare-resume" data-compare-resume hidden></p></div>` : `
	${ n === 1 ? `<p class="jz-alert jz-alert--info" role="status">${ i( 'info' ) }<span>Agrega al menos otra opcion para comparar.</span></p>` : '' }
	${ biggest.key && n >= 2 ? `<p class="jz-compare-summary">${ i( 'star' ) }<span>La mayor diferencia esta en ${ e( dimLabel[ biggest.key ] ) }: ${ JZ.num( biggest.gap ) } puntos entre la opcion mas alta y la mas baja.</span></p>` : '' }
	<div class="jz-compare-tools"><label class="jz-switch" for="jz-only-diff"><input type="checkbox" id="jz-only-diff" role="switch" data-only-diff aria-controls="jz-compare-table"><span class="jz-switch__track" aria-hidden="true"></span><span>Mostrar solo diferencias</span></label><p class="jz-muted">${ i( 'star', 'jz-icon--best' ) } Resaltado = valor mas alto de la fila (en carga de trabajo, la menor carga).</p></div>
	<div class="jz-compare-scroll" tabindex="0" role="region" aria-labelledby="jz-compare-caption"><table class="jz-compare" id="jz-compare-table" style="--cols:${ n }">
		<caption id="jz-compare-caption" class="screen-reader-text">Comparacion lado a lado. Cada fila compara el mismo atributo.</caption>
		<thead><tr><th scope="col" class="jz-compare__attr">Criterio</th>${ cols.map( ( c ) => `<th scope="col"><span class="jz-chip jz-chip--accent">${ e( c.kicker ) }</span><a class="jz-compare__name" href="${ e( c.url ) }">${ e( c.title ) }</a><a class="jz-compare__remove" href="${ JZ.hash( 'comparar', { tipo: type, ids: cols.filter( ( x ) => x.id !== c.id ).map( ( x ) => x.id ).join( ',' ) } ) }" data-compare-remove="${ c.id }">${ i( 'close' ) }<span>Quitar</span><span class="screen-reader-text"> ${ e( c.title ) }</span></a></th>` ).join( '' ) }</tr></thead>
		<tbody>
		${ type === 'secciones' ? row( 'Horario', cols.map( ( c ) => `<td>${ e( c.schedule ) }</td>` ).join( '' ) ) : '' }
		${ row( 'Confiabilidad', cols.map( ( c ) => `<td>${ c.stats.count ? C.reliability( c.rel ) : C.badge( 'Sin reseñas', 'neutral' ) }<small class="jz-muted jz-block">${ JZ.plural( c.stats.count, 'reseña', 'reseñas' ) }</small></td>` ).join( '' ) ) }
		${ row( 'Apta para quienes trabajan', cols.map( ( c ) => `<td>${ c.stats.apta_trabajo ? i( 'check' ) + ' Si' : 'No / sin datos' }</td>` ).join( '' ) ) }
		${ JZ.DIMS.map( ( d ) => row( e( d.label ), cols.map( ( c, x ) => {
			const cell = c.stats.dims[ d.key ];
			const isBest = best[ d.key ] && best[ d.key ].includes( x );
			return `<td class="${ isBest ? 'is-best' : '' }">${ cell.enough ? `<span class="jz-compare__value"><strong class="jz-num">${ JZ.num( cell.avg ) }</strong><span class="screen-reader-text"> de 5</span>${ isBest ? `<span class="jz-best">${ i( 'star' ) }${ d.key === 'carga' ? 'Menor carga' : 'Mayor valor' }</span>` : '' }</span><span class="jz-minibar" aria-hidden="true"><span style="width:${ Math.round( ( cell.avg / 5 ) * 100 ) }%"></span></span>` : '<span class="jz-muted">Datos insuficientes</span>' }</td>`;
		} ).join( '' ), diffs[ d.key ] ? 1 : 0 ) ).join( '' ) }
		${ row( 'Teoria / practica', cols.map( ( c ) => `<td>${ c.stats.teoria_pct != null ? `${ c.stats.teoria_pct } % / ${ c.stats.practica_pct } %` : 'Sin datos' }</td>` ).join( '' ) ) }
		${ row( 'Respeta el horario', cols.map( ( c ) => `<td>${ c.stats.respeta_horario != null ? c.stats.respeta_horario + ' %' : 'Sin datos' }</td>` ).join( '' ) ) }
		</tbody></table></div>
	<p class="jz-muted jz-compare-note">El enlace compartido muestra la comparacion en modo lectura y no contiene datos personales.</p>
	<div class="jz-compare-actions">${ type === 'secciones' && first ? `<a class="jz-btn jz-btn--secondary" href="#/cursos/${ e( first.courseObj.slug ) }">Volver al curso</a>` : '' }<a class="jz-btn jz-btn--tertiary" href="#/cursos">Explorar otros cursos</a></div>` }
</div>` };
	};


}());
