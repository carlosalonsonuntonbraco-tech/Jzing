(function () {
	'use strict';
	const JZ = window.JZ;
	const C = JZ.c;
	const e = JZ.esc;
	const UI = JZ.ui;
	const voiceSession = UI.voiceSession;
	/* Buscador con sugerencias (combobox ARIA) -------------------------------------------- */
	let searchIndex = 0;
	// ESTUDIO: Conecta todos los buscadores de la pantalla con sugerencias, teclado y voz.
	UI.bindSearch = ( root ) => root.querySelectorAll( '[data-search]' ).forEach( ( box ) => {
		// ESTUDIO: Localiza los elementos HTML mediante sus atributos data-search.
		const input = box.querySelector( '[data-search-input]' );
		const panel = box.querySelector( '[data-search-panel]' );
		const list = box.querySelector( '[data-search-list]' );
		const status = box.querySelector( '[data-search-status]' );
		const interp = box.querySelector( '[data-search-interp]' );
		const all = box.querySelector( '[data-search-all]' );
		const voice = box.querySelector( '[data-voice]' );
		const type = box.dataset.searchType || 'todo';
		const idx = ++searchIndex;
		// ESTUDIO: Lista de sugerencias, indice seleccionado y temporizador de espera.
		let options = [];
		let active = -1;
		let timer = 0;
		// ESTUDIO: Actualiza el mensaje de estado y las clases visuales.
		const setStatus = ( t, s = '' ) => {
			status.textContent = t;
			status.classList.toggle( 'is-error', s === 'error' );
			status.classList.toggle( 'is-listening', s === 'listening' );
		};
		// ESTUDIO: Muestra el panel y comunica su apertura mediante ARIA.
		const openP = () => {
			panel.hidden = false;
			input.setAttribute( 'aria-expanded', 'true' );
		};
		// ESTUDIO: Cancela sugerencias pendientes, oculta el panel y borra la seleccion anterior.
		const closeP = () => {
			clearTimeout( timer );
			panel.hidden = true;
			input.setAttribute( 'aria-expanded', 'false' );
			input.removeAttribute( 'aria-activedescendant' );
			active = -1;
			options.forEach( ( o ) => o.setAttribute( 'aria-selected', 'false' ) );
		};
		// ESTUDIO: Actualiza la sugerencia activa y desplaza hasta ella.
		const hl = ( n ) => {
			options.forEach( ( o, k ) => o.setAttribute( 'aria-selected', k === n ? 'true' : 'false' ) );
			active = n;
			if ( n >= 0 && options[ n ] ) {
				input.setAttribute( 'aria-activedescendant', options[ n ].id );
				options[ n ].scrollIntoView( { block: 'nearest' } );
			} else {
				input.removeAttribute( 'aria-activedescendant' );
			}
		};
		// ESTUDIO: Busca coincidencias y genera las sugerencias de cursos y docentes.
		function suggest( q, force ) {
			clearTimeout( timer );
			if ( ! box.isConnected ) {
				return;
			}
			q = q.trim();
			if ( ! force && q.length < 3 ) {
				closeP();
				setStatus( q ? 'Escribe al menos 3 caracteres para ver sugerencias.' : '' );
				return;
			}
			// ESTUDIO: Llama a la logica compartida de logica-datos.js, con un maximo de seis resultados por tipo.
			const r = JZ.search( q, type, 6 );
			const parts = [];
			let n = 0;
			if ( r.cursos.length ) {
				parts.push( '<li class="jz-search__group" role="presentation">Cursos</li>' );
				r.cursos.forEach( ( c ) => parts.push( `<li role="option" id="jz-opt-${ idx }-${ n++ }" class="jz-search__option" data-url="#/cursos/${ e( c.slug ) }" aria-selected="false"><span class="jz-search__badge">${ C.icon( 'book' ) }</span><span><strong>${ e( c.title ) }</strong><small>${ e( c.code ) } - ${ JZ.plural( c.sections.length, 'seccion', 'secciones' ) }</small></span></li>` ) );
			}
			if ( r.docentes.length ) {
				parts.push( '<li class="jz-search__group" role="presentation">Docentes</li>' );
				r.docentes.forEach( ( d ) => parts.push( `<li role="option" id="jz-opt-${ idx }-${ n++ }" class="jz-search__option" data-url="#/docentes/${ e( d.slug ) }" aria-selected="false"><span class="jz-avatar jz-avatar--md" aria-hidden="true">${ e( d.initials ) }</span><span><strong>${ e( d.name ) }</strong><small>${ e( d.courses.map( ( c ) => c.title ).slice( 0, 3 ).join( ', ' ) ) }</small></span></li>` ) );
			}
			if ( ! n ) {
				parts.push( `<li class="jz-search__empty" role="presentation">${ e( r.message ) }</li>` );
			}
			list.innerHTML = JZ.enlacesHTML( parts.join( '' ) );
			options = Array.from( list.querySelectorAll( '[role="option"]' ) );
			active = -1;
			interp.textContent = r.label ? 'Interpretamos: ' + r.label : '';
			if ( all ) {
				all.href = JZ.enlace( JZ.hash( 'buscar', { q } ) );
				all.hidden = ! n;
			}
			openP();
			setStatus( n ? `${ JZ.plural( n, 'sugerencia', 'sugerencias' ) }. Usa las flechas para elegir.` : r.message );
		}
		// ESTUDIO: Al escribir, cierra las sugerencias antiguas y espera 200 ms antes de buscar de nuevo.
		input.addEventListener( 'input', ( ev ) => {
			clearTimeout( timer );
			closeP();
			if ( ! ev.isComposing ) {
				timer = setTimeout( () => suggest( input.value ), 200 );
			}
		} );
		// ESTUDIO: Espera que termine la composicion de caracteres antes de sugerir.
		input.addEventListener( 'compositionend', () => {
			clearTimeout( timer );
			closeP();
			timer = setTimeout( () => suggest( input.value ), 200 );
		} );
		// ESTUDIO: Gestiona flechas, Enter y Escape sin interferir con la composicion de texto.
		input.addEventListener( 'keydown', ( ev ) => {
			if ( ev.isComposing ) {
				return;
			}
			if ( ev.key === 'ArrowDown' ) {
				if ( panel.hidden && input.value.trim().length >= 3 ) {
					suggest( input.value );
				}
				if ( ! panel.hidden ) {
					ev.preventDefault();
					hl( Math.min( options.length - 1, active + 1 ) );
				}
			} else if ( ev.key === 'ArrowUp' && ! panel.hidden ) {
				ev.preventDefault();
				hl( Math.max( -1, active - 1 ) );
			// ESTUDIO: Enter guarda la opcion seleccionada antes de cerrar el panel.
			} else if ( ev.key === 'Enter' ) {
				ev.preventDefault();
				clearTimeout( timer );
				const selected = ! panel.hidden && active >= 0 ? options[ active ] : null;
				closeP();
				if ( selected ) {
					location.href = JZ.enlace( selected.dataset.url );
				} else if ( input.form ) {
					// ESTUDIO: Reutiliza el evento submit del boton Buscar cuando no se eligio una sugerencia.
					input.form.requestSubmit();
				}
			// ESTUDIO: Escape cierra el panel y cancela el temporizador pendiente.
			} else if ( ev.key === 'Escape' ) {
				if ( ! panel.hidden ) {
					ev.preventDefault();
				}
				closeP();
			}
		} );
		// ESTUDIO: Al enviar el formulario cierra las sugerencias. El signo ?. evita llamar si no hay formulario.
		input.form?.addEventListener( 'submit', closeP );
		list.addEventListener( 'click', ( ev ) => {
			const o = ev.target.closest( '[role="option"]' );
			if ( o ) {
				location.href = JZ.enlace( o.dataset.url );
			}
		} );
		document.addEventListener( 'click', ( ev ) => ! box.contains( ev.target ) && closeP() );
		box.addEventListener( 'focusout', ( ev ) => ev.relatedTarget && ! box.contains( ev.relatedTarget ) && closeP() );
		if ( voice ) {
			const label = voice.querySelector( '[data-voice-label]' );
			// ESTUDIO: Conecta la captura de voz con el campo de busqueda.
			const s = voiceSession( {
				onStart() {
					closeP();
					voice.setAttribute( 'aria-pressed', 'true' );
					label.textContent = 'Detener busqueda por voz';
					setStatus( 'Escuchando... di, por ejemplo: profesores de Calculo.', 'listening' );
				},
				onInterim: ( t ) => ( input.value = t ),
				// ESTUDIO: Coloca el texto reconocido en el campo para que el usuario lo revise antes de buscar.
				onResult( t ) {
					input.value = t;
					suggest( t, true );
					setStatus( `Entendimos: ${ t }. Puedes corregir el texto y volver a buscar.` );
					input.focus();
				},
				onError: ( m ) => setStatus( m, 'error' ),
				onEnd( got ) {
					voice.setAttribute( 'aria-pressed', 'false' );
					label.textContent = 'Buscar por voz';
					if ( ! got && status.classList.contains( 'is-listening' ) ) {
						setStatus( 'No escuchamos nada. Pulsa el microfono e intentalo de nuevo.', 'error' );
					}
				},
			} );
			if ( ! s.ok ) {
				voice.classList.add( 'is-unsupported' );
			}
			voice.addEventListener( 'click', () => ( s.active() ? s.stop() : s.start() ) );
		}
	} );


}());
