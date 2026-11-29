(function () {
	'use strict';
	const JZ = window.JZ;
	const C = JZ.c;
	const e = JZ.esc;
	const i = C.icon;
	JZ.pages = {};
	const home = [ 'Inicio', '#/' ];

	// ESTUDIO: Genera el encabezado comun de una pantalla.
	const head = ( crumbs, title, lead = '', narrow = false, extra = '' ) => `<div class="jz-page-head"><div class="jz-container${ narrow ? ' jz-container--narrow' : '' }">${ C.crumbs( crumbs ) }<h1 class="jz-page-title">${ title }</h1>${ lead ? `<p class="jz-lead">${ lead }</p>` : '' }${ extra }</div></div>`;
	// ESTUDIO: Genera una etiqueta que permite retirar un filtro.
	const chipRemove = ( text, href ) => `<li><a class="jz-chip jz-chip--removable" href="${ e( href ) }">${ e( text ) }${ i( 'close' ) }<span class="screen-reader-text">Quitar filtro</span></a></li>`;
	// ESTUDIO: Construye una ruta hash y codifica los parametros para que los enlaces sean validos.
	JZ.hash = ( path, params ) => {
		const q = new URLSearchParams();
		Object.entries( params || {} ).forEach( ( [ k, v ] ) => {
			if ( v !== '' && v != null && v !== 0 && v !== '0' ) {
				q.set( k, v );
			}
		} );
		const s = q.toString();
		return '#/' + path + ( s ? '?' + s : '' );
	};

	JZ.ayudasPantalla = { home, head, chipRemove };

}());
