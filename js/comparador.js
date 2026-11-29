(function () {
	'use strict';
	const JZ = window.JZ;

	const e = JZ.esc;
	const UI = JZ.ui;
	/* Comparador ------------------------------------------------------------------------- */
	const CKEY = 'jzing:compare';
	const MAX = 3;
	const cLoad = () => {
		try {
			const d = JSON.parse( localStorage.getItem( CKEY ) || 'null' );
			if ( d && Array.isArray( d.items ) ) {
				return d;
			}
		} catch ( x ) {}
		return { type: '', courseId: 0, courseName: '', items: [] };
	};
	const cStore = ( s ) => {
		try {
			localStorage.setItem( CKEY, JSON.stringify( s ) );
		} catch ( x ) {}
		UI.renderCompare();
	};
	const noun = ( type, n ) => ( type === 'docentes' ? ( n === 1 ? 'docente' : 'docentes' ) : n === 1 ? 'seccion' : 'secciones' );
	const cUrl = ( s ) => JZ.hash( 'comparar', s.items.length ? { tipo: s.type, ids: s.items.map( ( x ) => x.id ).join( ',' ) } : {} );
	// ESTUDIO: Actualiza la bandeja de comparacion con las opciones seleccionadas.
	UI.renderCompare = () => {
		const s = cLoad();
		document.querySelectorAll( '[data-compare-add]' ).forEach( ( b ) => {
			const on = s.type === b.dataset.type && s.items.some( ( x ) => String( x.id ) === b.dataset.id );
			b.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
			b.querySelector( '[data-compare-text]' ).textContent = on ? 'En el comparador' : 'Comparar';
		} );
		const tray = document.querySelector( '[data-compare-tray]' );
		const show = s.items.length > 0 && ! document.querySelector( '[data-compare-page]' );
		tray.hidden = ! show;
		document.body.classList.toggle( 'has-compare-tray', show );
		if ( show ) {
			tray.querySelector( '[data-compare-count]' ).textContent = `Comparador - ${ s.items.length } de ${ MAX } ${ noun( s.type, MAX ) }`;
			tray.querySelector( '[data-compare-items]' ).textContent = ( s.courseName ? s.courseName + ': ' : '' ) + s.items.map( ( x ) => x.label ).join( ' - ' );
			const go = tray.querySelector( '[data-compare-go]' );
			go.href = JZ.enlace( cUrl( s ) );
			go.setAttribute( 'aria-disabled', s.items.length < 2 ? 'true' : 'false' );
		}
	};
	// ESTUDIO: Quita una opcion de la comparacion.
	function cRemove( id ) {
		const s = cLoad();
		s.items = s.items.filter( ( x ) => String( x.id ) !== String( id ) );
		if ( ! s.items.length ) {
			Object.assign( s, { type: '', courseId: 0, courseName: '' } );
		}
		cStore( s );
		return s;
	}
	// ESTUDIO: Agrega una opcion y comprueba las restricciones del comparador.
	function cAdd( b ) {
		let s = cLoad();
		const item = { id: Number( b.dataset.id ), label: b.dataset.label };
		const type = b.dataset.type;
		const courseId = Number( b.dataset.course || 0 );
		const courseName = b.dataset.courseName || '';
		const fresh = () => {
			cStore( { type, courseId, courseName, items: [ item ] } );
			UI.toast( `Nueva comparacion: agregaste ${ item.label }.`, { type: 'success' } );
		};
		if ( s.items.length && ( s.type !== type || ( type === 'secciones' && s.courseId !== courseId ) ) ) {
			UI.toast( s.type !== type ? 'Tu comparador tiene otro tipo de elementos.' : `Solo puedes comparar secciones del mismo curso (tienes secciones de ${ s.courseName || 'otro curso' }).`, { type: 'error', action: { label: 'Empezar de nuevo', onClick: fresh } } );
			return;
		}
		if ( s.items.length >= MAX ) {
			UI.toast( `El comparador admite como maximo ${ MAX } ${ noun( type, MAX ) }. Quita uno para agregar otro.`, { type: 'error' } );
			return;
		}
		s = { type, courseId, courseName, items: [ ...s.items, item ] };
		cStore( s );
		UI.toast( `Agregaste ${ item.label } al comparador (${ s.items.length } de ${ MAX }).${ s.items.length < 2 ? ' Agrega al menos uno mas para comparar.' : '' }` );
	}
	async function copy( text ) {
		try {
			await navigator.clipboard.writeText( text );
			return true;
		} catch ( x ) {
			const a = document.createElement( 'textarea' );
			a.value = text;
			a.style.position = 'fixed';
			a.style.opacity = '0';
			document.body.appendChild( a );
			a.select();
			const ok = document.execCommand && document.execCommand( 'copy' );
			a.remove();
			return !! ok;
		}
	}
	// ESTUDIO: Conecta los controles de la pantalla de comparacion.
	UI.bindComparePage = ( root ) => {
		const page = root.querySelector( '[data-compare-page]' );
		if ( ! page ) {
			return;
		}
		const ids = page.dataset.ids.split( ',' ).filter( Boolean );
		const table = page.querySelector( '.jz-compare' );
		if ( ids.length && table ) {
			const names = Array.from( table.querySelectorAll( 'thead .jz-compare__name' ) ).map( ( a ) => a.textContent.trim() );
			const kick = Array.from( table.querySelectorAll( 'thead .jz-chip' ) ).map( ( c ) => c.textContent.trim() );
			cStore( { type: page.dataset.type, courseId: Number( page.dataset.courseId || 0 ), courseName: page.dataset.courseName || '', items: ids.map( ( id, n ) => ( { id: Number( id ), label: page.dataset.type === 'secciones' ? `${ kick[ n ] } - ${ names[ n ] }` : names[ n ] } ) ) } );
		} else {
			const s = cLoad();
			const resume = page.querySelector( '[data-compare-resume]' );
			if ( resume && s.items.length ) {
				resume.innerHTML = `<a class="jz-btn jz-btn--primary" href="${ e( JZ.enlace(cUrl(s)) ) }">Ver tu comparacion guardada (${ JZ.plural( s.items.length, noun( s.type, 1 ), noun( s.type, 2 ) ) })</a>`;
				resume.hidden = false;
			}
		}
		page.querySelectorAll( '[data-compare-remove]' ).forEach( ( l ) => l.addEventListener( 'click', () => cRemove( l.dataset.compareRemove ) ) );
		const only = page.querySelector( '[data-only-diff]' );
		if ( only ) {
			only.addEventListener( 'change', () => {
				table.classList.toggle( 'only-diff', only.checked );
				UI.toast( only.checked ? `Se ocultaron ${ table.querySelectorAll( 'tr[data-diff="0"]' ).length } filas con valores similares (diferencia menor a 0,5).` : 'Se muestran todas las filas.' );
			} );
		}
		const share = root.querySelector( '[data-share]' );
		if ( share ) {
			share.querySelector( '[data-share-copy]' ).addEventListener( 'click', async () => {
				const ok = await copy( share.dataset.shareUrl );
				UI.toast( ok ? 'Enlace copiado. En esta demo solo abre la comparacion en una computadora que tenga la demo.' : 'No pudimos copiar. Copia la direccion desde la barra del navegador.', { type: ok ? 'success' : 'error' } );
			} );
		}
	};

	/* Acciones globales por delegacion --------------------------------------------------------- */
	document.addEventListener( 'click', ( ev ) => {
		const t = ev.target;
		let b;
		if ( ( b = t.closest( '[data-compare-add]' ) ) ) {
			if ( b.getAttribute( 'aria-pressed' ) === 'true' ) {
				cRemove( b.dataset.id );
				UI.toast( `Quitaste ${ b.dataset.label } del comparador.` );
			} else {
				cAdd( b );
			}
		} else if ( t.closest( '[data-compare-clear]' ) ) {
			cStore( { type: '', courseId: 0, courseName: '', items: [] } );
			UI.toast( 'Vaciaste el comparador.' );
		} else if ( ( b = t.closest( '[data-compare-go]' ) ) && b.getAttribute( 'aria-disabled' ) === 'true' ) {
			ev.preventDefault();
			UI.toast( 'Agrega al menos dos opciones para comparar.', { type: 'error' } );
		}
	} );

}());
