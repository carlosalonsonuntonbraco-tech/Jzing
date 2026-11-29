(function () {
	'use strict';
	const JZ = window.JZ;

	const UI = JZ.ui;
	const reduceMotion = UI.reduceMotion;
	const focusables = UI.focusables;
	const trap = UI.trap;
	const inert = UI.inert;
	/* Menu hamburguesa ------------------------------------------------------------ */
	const DESKTOP = window.matchMedia( '(min-width: 64em)' );
	let menuApi = null;
	// ESTUDIO: Conecta el menu hamburguesa, su cierre y el ajuste al ancho disponible.
	UI.initNav = () => {
		const toggle = document.querySelector( '[data-menu-toggle]' );
		const menu = document.querySelector( '[data-mobile-menu]' );
		const panel = menu.querySelector( '[role="dialog"]' );
		let last = null;
		const onKey = ( ev ) => {
			if ( ev.key === 'Escape' ) {
				ev.preventDefault();
				close();
			} else {
				trap( panel, ev );
			}
		};
		// ESTUDIO: Abre el menu, cambia sus clases y guarda el foco anterior.
		function open() {
			last = document.activeElement;
			menu.hidden = false;
			void menu.offsetWidth;
			menu.classList.add( 'is-open' );
			toggle.setAttribute( 'aria-expanded', 'true' );
			document.body.classList.add( 'jz-lock' );
			inert( menu, true );
			const cur = panel.querySelector( '[aria-current="page"]' ) || focusables( panel )[ 0 ];
			requestAnimationFrame( () => cur && cur.focus() );
			document.addEventListener( 'keydown', onKey );
		}
		// ESTUDIO: Cierra el menu, restaura la interaccion y opcionalmente el foco.
		function close( { restore = true } = {} ) {
			if ( menu.hidden ) {
				return;
			}
			menu.classList.remove( 'is-open' );
			toggle.setAttribute( 'aria-expanded', 'false' );
			document.body.classList.remove( 'jz-lock' );
			inert( menu, false );
			document.removeEventListener( 'keydown', onKey );
			setTimeout( () => ( menu.hidden = true ), reduceMotion() ? 0 : 240 );
			if ( restore && last && document.contains( last ) ) {
				last.focus();
			}
		}
		toggle.addEventListener( 'click', () => ( menu.hidden ? open() : close() ) );
		menu.querySelectorAll( '[data-menu-close]' ).forEach( ( b ) => b.addEventListener( 'click', () => close() ) );
		menu.addEventListener( 'click', ( ev ) => {
			if ( ev.target.closest( 'a[href]' ) ) {
				close( { restore: false } );
			}
		} );
		// En la demo algunas acciones del menu son botones (p. ej. Salir) que cambian de ruta sin recargar.
		window.addEventListener( 'hashchange', () => close( { restore: false } ) );
		DESKTOP.addEventListener( 'change', ( ev ) => {
			if ( ev.matches && ! document.documentElement.classList.contains( 'jz-nav-compact' ) ) {
				close( { restore: false } );
			}
		} );
		// ESTUDIO: En escritorio la cabecera puede ocupar dos filas sin ocultar los enlaces.
		const root = document.documentElement;
		// ESTUDIO: El ancho de pantalla, no el rol, decide si se muestra el menu movil.
		const fit = () => {
			root.classList.remove( 'jz-nav-compact' );
			if (DESKTOP.matches && !menu.hidden) close({restore: false});
		};
		UI.checkFit = fit;
		fit();
		window.addEventListener( 'resize', () => requestAnimationFrame( fit ) );
		new MutationObserver( () => requestAnimationFrame( fit ) ).observe( root, { attributes: true, attributeFilter: [ 'data-scale', 'data-tracking', 'data-font' ] } );
		if ( document.fonts && document.fonts.ready ) {
			document.fonts.ready.then( fit );
		}
		menuApi = { close };
	};
	const closeMenu = () => menuApi && menuApi.close( { restore: false } );

	UI.closeMenu = closeMenu;

}());
