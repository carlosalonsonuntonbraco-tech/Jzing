(function () {
	'use strict';
	const JZ = window.JZ;

	const UI = JZ.ui;
	/* Desplegables y preguntas frecuentes --------------------------------------------- */
	document.addEventListener( 'click', ( ev ) => {
		const b = ev.target.closest( '.jz-huella__info, [data-jz-disclosure]' );
		if ( ! b ) {
			return;
		}
		const p = document.getElementById( b.getAttribute( 'aria-controls' ) );
		if ( p ) {
			const open = b.getAttribute( 'aria-expanded' ) === 'true';
			b.setAttribute( 'aria-expanded', open ? 'false' : 'true' );
			p.hidden = open;
		}
	} );
	// ESTUDIO: Conecta las preguntas frecuentes de la pantalla actual.
	UI.bindFaq = ( root ) => {
		const faqs = Array.from( root.querySelectorAll( '[data-faq]' ) );
		faqs.forEach( ( item ) => item.addEventListener( 'toggle', () => {
			if ( item.open ) {
				faqs.forEach( ( o ) => o !== item && ( o.open = false ) );
			}
		} ) );
	};


}());
