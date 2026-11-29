(function () {
	'use strict';
	const JZ = window.JZ;

	const e = JZ.esc;
	const UI = JZ.ui;
	const reduceMotion = UI.reduceMotion;
	const focusables = UI.focusables;
	const trap = UI.trap;
	const inert = UI.inert;
	const closeMenu = UI.closeMenu;
	/* Panel de accesibilidad ------------------------------------------------------- */
	// ESTUDIO: Clave localStorage de las preferencias de accesibilidad.
	const AKEY = 'jzing:a11y';
	// ESTUDIO: Valores predeterminados de tema, fondo, tamaño, espaciado y tipografia.
	const DEF = { theme: 'light', tint: 'none', scale: '1', tracking: 'normal', leading: 'normal', font: 'poppins', motion: '', links: '' };
	const SCALE = [ '90 %', '100 %', '112 %', '125 %', '150 %' ];
	const FONTS = { atkinson: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap', lexend: 'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600&display=swap' };
	// ESTUDIO: Recupera preferencias JSON guardadas y combina con los valores iniciales.
	const readPrefs = () => {
		try {
			return { ...DEF, ...JSON.parse( localStorage.getItem( AKEY ) || '{}' ) };
		} catch ( x ) {
			return { ...DEF };
		}
	};
	// ESTUDIO: Aplica atributos data a html para activar las reglas de css/accesibilidad.css y carga fuentes opcionales.
	function applyPrefs( p ) {
		const root = document.documentElement;
		Object.keys( DEF ).forEach( ( k ) => ( p[ k ] && p[ k ] !== DEF[ k ] ? root.setAttribute( 'data-' + k, p[ k ] ) : root.removeAttribute( 'data-' + k ) ) );
		if ( FONTS[ p.font ] && ! document.querySelector( `link[data-jz-font="${ p.font }"]` ) ) {
			const l = document.createElement( 'link' );
			l.rel = 'stylesheet';
			l.href = FONTS[ p.font ];
			l.dataset.jzFont = p.font;
			document.head.appendChild( l );
		}
	}
	// ESTUDIO: Inicializa el panel de lectura y accesibilidad.
	UI.initA11y = () => {
		const wrap = document.querySelector( '[data-a11y-panel]' );
		const form = wrap.querySelector( '[data-a11y-form]' );
		const panel = wrap.querySelector( '[role="dialog"]' );
		const status = wrap.querySelector( '[data-a11y-status]' );
		const scale = form.elements.scale;
		const out = form.querySelector( '#jz-a11y-scale-out' );
		let prefs = readPrefs();
		let opener = null;
		applyPrefs( prefs );
		// ESTUDIO: Sincroniza los controles del formulario con las preferencias activas.
		function sync() {
			[ 'theme', 'tint', 'tracking', 'leading', 'font' ].forEach( ( n ) => {
				const f = form.querySelector( `input[name="${ n }"][value="${ prefs[ n ] }"]` );
				if ( f ) {
					f.checked = true;
				}
			} );
			scale.value = prefs.scale;
			out.textContent = SCALE[ Number( prefs.scale ) ] || '100 %';
			scale.setAttribute( 'aria-valuetext', out.textContent );
			form.elements.motion.checked = prefs.motion === 'reduce';
			form.elements.links.checked = prefs.links === 'underline';
			form.querySelectorAll( 'input[name="tint"]' ).forEach( ( x ) => ( x.disabled = prefs.theme !== 'light' ) );
		}
		// ESTUDIO: Actualiza preferencias, guarda solo diferencias y refresca la interfaz.
		function update( patch, msg ) {
			prefs = { ...prefs, ...patch };
			applyPrefs( prefs );
			const diff = {};
			Object.keys( prefs ).forEach( ( k ) => {
				if ( prefs[ k ] && prefs[ k ] !== DEF[ k ] ) {
					diff[ k ] = prefs[ k ];
				}
			} );
			try {
				localStorage.setItem( AKEY, JSON.stringify( diff ) );
			} catch ( x ) {}
			sync();
			status.textContent = msg || '';
		}
		// ESTUDIO: Escucha cambios de controles de lectura como radios e interruptores.
		form.addEventListener( 'change', ( ev ) => {
			const t = ev.target;
			if ( t.type === 'radio' ) {
				update( { [ t.name ]: t.value }, 'Preferencia guardada: ' + t.closest( 'label' ).textContent.trim() );
			} else if ( t.name === 'motion' ) {
				update( { motion: t.checked ? 'reduce' : '' }, t.checked ? 'Animaciones reducidas' : 'Animaciones activadas' );
			} else if ( t.name === 'links' ) {
				update( { links: t.checked ? 'underline' : '' }, t.checked ? 'Enlaces subrayados' : 'Subrayado desactivado' );
			}
		} );
		scale.addEventListener( 'input', () => update( { scale: scale.value }, 'Tamaño del texto: ' + SCALE[ Number( scale.value ) ] ) );
		form.querySelectorAll( '[data-scale-step]' ).forEach( ( b ) => b.addEventListener( 'click', () => {
			const n = Math.min( 4, Math.max( 0, Number( prefs.scale ) + Number( b.dataset.scaleStep ) ) );
			update( { scale: String( n ) }, 'Tamaño del texto: ' + SCALE[ n ] );
		} ) );
		form.querySelector( '[data-a11y-reset]' ).addEventListener( 'click', () => update( { ...DEF }, 'Se restablecieron las preferencias predeterminadas' ) );
		const onKey = ( ev ) => {
			if ( ev.key === 'Escape' ) {
				ev.preventDefault();
				close();
			} else {
				trap( panel, ev );
			}
		};
		// ESTUDIO: Abre el panel de accesibilidad y mueve el foco al formulario.
		function open( trigger ) {
			closeMenu();
			opener = trigger || document.activeElement;
			sync();
			wrap.hidden = false;
			void wrap.offsetWidth;
			wrap.classList.add( 'is-open' );
			document.body.classList.add( 'jz-lock' );
			inert( wrap, true );
			document.querySelectorAll( '[data-a11y-open]' ).forEach( ( b ) => b.setAttribute( 'aria-expanded', 'true' ) );
			requestAnimationFrame( () => ( form.querySelector( 'input:checked' ) || panel ).focus() );
			document.addEventListener( 'keydown', onKey );
		}
		// ESTUDIO: Cierra el panel de accesibilidad y devuelve el foco al control que lo abrio.
		function close() {
			wrap.classList.remove( 'is-open' );
			document.body.classList.remove( 'jz-lock' );
			inert( wrap, false );
			document.querySelectorAll( '[data-a11y-open]' ).forEach( ( b ) => b.setAttribute( 'aria-expanded', 'false' ) );
			document.removeEventListener( 'keydown', onKey );
			setTimeout( () => ( wrap.hidden = true ), reduceMotion() ? 0 : 240 );
			const t = opener && document.contains( opener ) && opener.offsetParent !== null ? opener : document.querySelector( '.jz-a11y-trigger' );
			if ( t ) {
				t.focus();
			}
		}
		document.addEventListener( 'click', ( ev ) => {
			const b = ev.target.closest( '[data-a11y-open]' );
			if ( b ) {
				open( b );
			}
		} );
		wrap.querySelectorAll( '[data-a11y-close]' ).forEach( ( b ) => b.addEventListener( 'click', close ) );
	};


}());
