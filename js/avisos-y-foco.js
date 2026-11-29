(function () {
	'use strict';
	const JZ = window.JZ;

	const UI = (JZ.ui = {});
	
	const reduceMotion = () => document.documentElement.dataset.motion === 'reduce' || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	/* Avisos ----------------------------------------------------------------- */
	// ESTUDIO: Crea un aviso temporal, opcionalmente con un boton de accion.
	UI.toast = ( message, { type = 'info', duration = 5000, action } = {} ) => {
		const region = document.querySelector( '[data-toasts]' );
		const item = document.createElement( 'div' );
		item.className = 'jz-toast jz-toast--' + type;
		item.setAttribute( 'role', type === 'error' ? 'alert' : 'status' );
		const p = document.createElement( 'p' );
		p.textContent = message;
		item.appendChild( p );
		if ( action ) {
			const b = document.createElement( 'button' );
			b.type = 'button';
			b.textContent = action.label;
			b.addEventListener( 'click', () => {
				action.onClick();
				item.remove();
			} );
			item.appendChild( b );
			duration = Math.max( duration, 8000 );
		}
		region.appendChild( item );
		setTimeout( () => item.remove(), duration );
	};
	// ESTUDIO: Muestra un aviso de sesion necesaria y permite ir al ingreso.
	const loginToast = ( msg ) => UI.toast( msg, { type: 'error', action: { label: 'Iniciar sesion', onClick: () => JZ.go( 'ingresar', { volver: JZ.rutaActual() } ) } } );

	/* Foco en modales ---------------------------------------------------------- */
	const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
	const focusables = ( el ) => Array.from( el.querySelectorAll( FOCUSABLE ) ).filter( ( x ) => x.offsetParent !== null );
	// ESTUDIO: Mantiene el foco de Tab dentro de un dialogo abierto.
	function trap( container, ev ) {
		if ( ev.key !== 'Tab' ) {
			return;
		}
		const items = focusables( container );
		if ( ! items.length ) {
			return;
		}
		const first = items[ 0 ];
		const last = items[ items.length - 1 ];
		if ( ev.shiftKey && document.activeElement === first ) {
			ev.preventDefault();
			last.focus();
		} else if ( ! ev.shiftKey && document.activeElement === last ) {
			ev.preventDefault();
			first.focus();
		}
	}
	// ESTUDIO: Impide temporalmente interactuar con el contenido externo al dialogo.
	function inert( modal, on ) {
		const keep = modal.closest( 'body > *' ) || modal;
		Array.from( document.body.children ).forEach( ( el ) => {
			if ( el === keep || el.tagName === 'SCRIPT' ) {
				return;
			}
			if ( on && ! el.hasAttribute( 'inert' ) ) {
				el.setAttribute( 'inert', '' );
				el.dataset.jzInert = '1';
			} else if ( ! on && el.dataset.jzInert ) {
				el.removeAttribute( 'inert' );
				delete el.dataset.jzInert;
			}
		} );
	}

	UI.reduceMotion = reduceMotion;
	UI.focusables = focusables;
	UI.trap = trap;
	UI.inert = inert;
	UI.loginToast = loginToast;

}());
