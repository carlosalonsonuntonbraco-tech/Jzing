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
	/* Moderacion (SIMULADO) ------------------------------------------------------------------------- */
	// ESTUDIO: Panel de moderacion local de reseñas.
	P.moderacion = ( r ) => {
		const top = head( [ home, [ 'Moderacion' ] ], 'Moderacion de reseñas', 'Revisa que las reseñas respeten las normas: sin insultos, sin datos personales y relacionadas con la enseñanza.' );
		if ( ! JZ.isMod() ) {
			return { title: 'Moderacion - JZING', html: `${ top }<div class="jz-container jz-page-body"><p class="jz-alert jz-alert--warning" role="alert">${ i( 'alert' ) }<span>Esta seccion es solo para el equipo de moderacion.</span></p><p><a class="jz-btn jz-btn--primary" href="${ JZ.hash( 'ingresar', { volver: 'moderacion' } ) }">Entrar como moderador</a></p></div>` };
		}
		const vista = [ 'pendientes', 'reportadas', 'ocultas' ].includes( r.params.get( 'vista' ) ) ? r.params.get( 'vista' ) : 'pendientes';
		const all = JZ.allReviews();
		const st = JZ.store.get();
		const lists = {
			pendientes: all.filter( ( x ) => x.status === 'pending' ),
			reportadas: all.filter( ( x ) => st.reports[ x.id ] && x.status === 'publish' ),
			ocultas: all.filter( ( x ) => x.status === 'oculta' ),
		};
		const labels = { pendientes: 'Pendientes de revision', reportadas: 'Reportadas', ocultas: 'Ocultas' };
		const items = lists[ vista ];
		const rows = items.map( ( x ) => {
			const c = JZ.courseSummary( x.course );
			const d = JZ.docenteSummary( x.docente );
			const rep = st.reports[ x.id ];
			const actions = [];
			if ( x.status !== 'publish' ) {
				actions.push( `<button type="button" class="jz-btn jz-btn--primary jz-btn--sm" data-moderate="approve" data-id="${ e( x.id ) }">Aprobar y publicar</button>` );
			}
			if ( rep ) {
				actions.push( `<button type="button" class="jz-btn jz-btn--secondary jz-btn--sm" data-moderate="keep" data-id="${ e( x.id ) }">Mantener y cerrar reportes</button>` );
			}
			if ( x.status !== 'oculta' ) {
				actions.push( `<button type="button" class="jz-btn jz-btn--danger jz-btn--sm" data-moderate="hide" data-id="${ e( x.id ) }">Ocultar</button>` );
			}
			return `<li class="jz-panel jz-my-review"><div class="jz-my-review__head"><div><h2 class="jz-my-review__title">${ e( d.name ) } - ${ e( c.title ) } - ${ e( x.period ) }</h2><p class="jz-muted">Autor (visible solo para moderacion): ${ x.author ? e( JZ.nombreAutor(x.author) ) : 'Cuenta demo ficticia' }</p></div>${ rep ? C.badge( JZ.plural( rep.count, 'reporte', 'reportes' ), 'warning', 'flag' ) : '' }</div>
				<p>${ e( x.comment ) }</p><p class="jz-muted">${ JZ.DIMS.map( ( dd ) => `${ dd.short } ${ x.dims[ dd.key ] }` ).join( ' - ' ) }</p>
				${ rep ? `<p class="jz-muted">Motivos: ${ e( rep.reasons.map( ( k ) => JZ.REPORT_REASONS[ k ] ).join( '; ' ) ) }</p>` : '' }
				<div class="jz-my-review__actions">${ actions.join( '' ) }</div></li>`;
		} ).join( '' );
		return { title: 'Moderacion - JZING', html: `${ top }<div class="jz-container jz-page-body">
			<p class="jz-alert jz-alert--sim">${ i( 'monitor' ) }<span><strong>Panel simulado.</strong> Las decisiones se guardan solo en este navegador.</span></p>
			<nav class="jz-tabs" aria-label="Vistas de moderacion"><ul role="list">${ Object.keys( labels ).map( ( k ) => `<li><a href="${ JZ.hash( 'moderacion', { vista: k } ) }" ${ k === vista ? 'aria-current="page"' : '' }>${ labels[ k ] } (${ lists[ k ].length })</a></li>` ).join( '' ) }</ul></nav>
			${ items.length ? `<ul class="jz-my-reviews" role="list">${ rows }</ul>` : C.empty( 'No hay reseñas en esta vista', vista === 'pendientes' ? 'Entra como estudiante, publica una reseña y vuelve aqui para aprobarla.' : 'Nada que revisar por ahora.', '', '', 'shield' ) }
		</div>` };
	};


}());
