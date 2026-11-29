(function () {
	'use strict';
	const JZ = window.JZ;

	const e = JZ.esc;
	const UI = JZ.ui;
	const reduceMotion = UI.reduceMotion;
	/* JZING Assistant (SIMULADO; en el proyecto real es Botpress Webchat) ------------------------ */
	// ESTUDIO: Conecta la ventana del asistente, mensajes, sugerencias y formulario.
	UI.initAssistant = () => {
		const fab = document.getElementById( 'jzing-assistant-toggle' );
		const chat = document.querySelector( '[data-chat]' );
		const log = chat.querySelector( '[data-chat-log]' );
		const form = chat.querySelector( '[data-chat-form]' );
		const input = form.elements.mensaje;
		const sugg = chat.querySelector( '[data-chat-suggestions]' );
		let ctx = { docente: 0 };
		let started = false;
		// ESTUDIO: sessionStorage conserva el chat al navegar entre archivos HTML en la misma pestaña.
		function guardarChat() {
			if (window.JZ.reinicioDemo) return;
			try { sessionStorage.setItem('jzing:chat', JSON.stringify({ctx: ctx, started: started, html: log.innerHTML, sugerencias: sugg.innerHTML, abierto: !chat.hidden})); } catch (error) {}
		}
		try {
			const anterior = JSON.parse(sessionStorage.getItem('jzing:chat') || 'null');
			if (anterior) {
				ctx = anterior.ctx; started = anterior.started;
				log.innerHTML = anterior.html; sugg.innerHTML = anterior.sugerencias;
				log.querySelectorAll('.jz-chat__typing').forEach(function (el) { el.remove(); });
				if (anterior.abierto) { chat.hidden = false; fab.setAttribute('aria-expanded', 'true'); fab.setAttribute('aria-label','Cerrar JZING Assistant'); }
			}
		} catch (error) {}
		window.addEventListener('pagehide', guardarChat);
		// ESTUDIO: Agrega un mensaje al historial visual del chat.
		function addMsg( who, html ) {
			const m = document.createElement( 'div' );
			m.className = 'jz-chat__msg jz-chat__msg--' + who;
			m.innerHTML = `<span class="screen-reader-text">${ who === 'bot' ? 'JZING Assistant dice:' : 'Tu:' }</span>${ html }`;
			log.appendChild( m );
			log.scrollTop = log.scrollHeight;
		}
		// ESTUDIO: Actualiza los botones de preguntas sugeridas.
		function setSugg( list ) {
			sugg.innerHTML = list.map( ( s ) => `<button type="button" class="jz-chat__chip" data-chat-ask="${ e( s ) }">${ e( s ) }</button>` ).join( '' );
		}
		// ESTUDIO: Envia el texto al motor local y representa su respuesta.
		function respond( text ) {
			addMsg( 'user', `<p>${ e( text ) }</p>` );
			const typing = document.createElement( 'div' );
			typing.className = 'jz-chat__msg jz-chat__msg--bot jz-chat__typing';
			typing.innerHTML = '<span></span><span></span><span></span><span class="screen-reader-text">Escribiendo...</span>';
			log.appendChild( typing );
			log.scrollTop = log.scrollHeight;
			const page = JZ.currentRoute && JZ.currentRoute.path[ 0 ] === 'docentes' && JZ.currentRoute.path[ 1 ] ? JZ.docente( JZ.currentRoute.path[ 1 ] ) : null;
			if ( page && /\b(este|esta)\s+(profesor|profesora|docente|profe)/i.test( text ) && ! ctx.docente ) {
				ctx.docente = page.id;
			}
			setTimeout( () => {
				typing.remove();
				const r = JZ.assistantRespond( text, ctx );
				ctx = r.ctx;
				const body = e( r.text ).replace( /\n/g, '<br>' );
				const links = r.links.length ? `<ul class="jz-chat__links">${ r.links.map( ( [ t, u ] ) => `<li><a href="${ e( JZ.enlace( u ) ) }">${ e( t ) }</a></li>` ).join( '' ) }</ul>` : '';
				addMsg( 'bot', `<p>${ body }</p>${ links }` );
				setSugg( r.suggestions.length ? r.suggestions : JZ.assistantSuggestions );
			}, reduceMotion() ? 0 : 450 );
		}
		const onKey = ( ev ) => {
			if ( ev.key === 'Escape' ) {
				ev.preventDefault();
				close();
			}
		};
		// ESTUDIO: Abre el asistente y permite enviar una pregunta inicial.
		function open( ask ) {
			chat.hidden = false;
			fab.setAttribute( 'aria-expanded', 'true' );
			fab.setAttribute( 'aria-label', 'Cerrar JZING Assistant' );
			if ( ! started ) {
				started = true;
				addMsg( 'bot', '<p>Hola. Soy <strong>JZING Assistant</strong>. Puedo buscar cursos y docentes, mostrar evaluaciones por dimensiones y explicarte como comparar secciones.</p>' );
				setSugg( JZ.assistantSuggestions );
			}
			document.addEventListener( 'keydown', onKey );
			if ( ask && ask !== 'Hola' ) {
				respond( ask );
			}
			requestAnimationFrame( () => input.focus() );
		}
		function close() {
			chat.hidden = true;
			fab.setAttribute( 'aria-expanded', 'false' );
			fab.setAttribute( 'aria-label', 'Abrir JZING Assistant' );
			document.removeEventListener( 'keydown', onKey );
			fab.focus();
		}
		if (!chat.hidden) document.addEventListener('keydown', onKey);
		fab.addEventListener( 'click', () => ( chat.hidden ? open() : close() ) );
		chat.querySelector( '[data-chat-close]' ).addEventListener( 'click', close );
		form.addEventListener( 'submit', ( ev ) => {
			ev.preventDefault();
			const v = input.value.trim();
			if ( v ) {
				input.value = '';
				respond( v );
			}
		} );
		document.addEventListener( 'click', ( ev ) => {
			const b = ev.target.closest( '[data-chat-ask], [data-assistant-ask]' );
			if ( b ) {
				const q = b.dataset.chatAsk || b.dataset.assistantAsk;
				if ( chat.hidden ) {
					open( q );
				} else {
					respond( q );
				}
			}
		} );
	};

}());
