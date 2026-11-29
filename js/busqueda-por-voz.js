(function () {
	'use strict';
	const JZ = window.JZ;

	const e = JZ.esc;
	const UI = JZ.ui;
	/* Voz (Web Speech API) ----------------------------------------------------------- */
	// ESTUDIO: Detecta la API de reconocimiento de voz disponible en el navegador.
	const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
	// ESTUDIO: Mensajes para errores de permisos, red, idioma y ausencia de microfono.
	const VOICE_MSG = {
		unsupported: 'Tu navegador no admite la busqueda por voz. Prueba con Chrome, Edge o Safari, o escribe tu busqueda.',
		insecure: 'La busqueda por voz requiere una conexion segura (HTTPS). Escribe tu busqueda mientras tanto.',
		'not-allowed': 'No tenemos permiso para usar el microfono. Activalo en la configuracion del navegador o escribe tu busqueda.',
		'service-not-allowed': 'El navegador bloqueo el servicio de voz. Escribe tu busqueda.',
		'no-speech': 'No escuchamos nada. Pulsa el microfono e intentalo de nuevo.',
		'audio-capture': 'No encontramos un microfono. Conecta uno o escribe tu busqueda.',
		network: 'El reconocimiento de voz necesita conexion a internet. Revisa tu conexion o escribe tu busqueda.',
		'language-not-supported': 'El español (Peru) no esta disponible en este navegador. Escribe tu busqueda.',
		default: 'No pudimos reconocer tu voz. Intentalo de nuevo o escribe tu busqueda.',
	};
	// ESTUDIO: Crea una sesion de reconocimiento; comprueba soporte y contexto seguro.
	function voiceSession( h ) {
		if ( ! Rec ) {
			return { start: () => h.onError( VOICE_MSG.unsupported ), stop() {}, active: () => false, ok: false };
		}
		if ( ! window.isSecureContext ) {
			return { start: () => h.onError( VOICE_MSG.insecure ), stop() {}, active: () => false, ok: false };
		}
		let rec = null;
		let active = false;
		let text = '';
		return {
			ok: true,
			active: () => active,
			stop: () => rec && active && rec.stop(),
			start() {
				rec = new Rec();
				// ESTUDIO: Selecciona español de Peru para el reconocimiento.
				rec.lang = 'es-PE';
				// ESTUDIO: Permite recibir transcripciones parciales mientras la persona habla.
				rec.interimResults = true;
				rec.continuous = false;
				text = '';
				rec.onstart = () => {
					active = true;
					h.onStart();
				};
				// ESTUDIO: Acumula transcripciones finales y muestra texto provisional.
				rec.onresult = ( ev ) => {
					let interim = '';
					for ( let n = ev.resultIndex; n < ev.results.length; n++ ) {
						if ( ev.results[ n ].isFinal ) {
							text += ev.results[ n ][ 0 ].transcript;
						} else {
							interim += ev.results[ n ][ 0 ].transcript;
						}
					}
					if ( interim ) {
						h.onInterim( ( text + interim ).trim() );
					}
				};
				// ESTUDIO: Traduce los errores de reconocimiento a mensajes legibles.
				rec.onerror = ( ev ) => ev.error !== 'aborted' && h.onError( VOICE_MSG[ ev.error ] || VOICE_MSG.default );
				// ESTUDIO: Finaliza la captura y entrega el texto definitivo al buscador.
				rec.onend = () => {
					active = false;
					if ( text.trim() ) {
						h.onResult( text.trim() );
					}
					h.onEnd( !! text.trim() );
				};
				try {
					rec.start();
				} catch ( x ) {
					h.onError( VOICE_MSG.default );
				}
			},
		};
	}

	UI.voiceSession = voiceSession;

}());
