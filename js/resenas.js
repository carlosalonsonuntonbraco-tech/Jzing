(function () {
	'use strict';
	const JZ = window.JZ;

	const UI = JZ.ui;
	const loginToast = UI.loginToast;
	/* Reseñas (SIMULADAS con localStorage) ---------------------------------------------------- */
	// ESTUDIO: Conecta el formulario de reseñas, validaciones y guardado local.
	UI.bindReviewForm = ( root ) => {
		const form = root.querySelector( '[data-review-form]' );
		if ( ! form ) {
			return;
		}
		const summary = root.querySelector( '[data-form-summary]' );
		const sumList = root.querySelector( '[data-form-summary-list]' );
		const range = form.querySelector( '[data-teoria-range]' );
		const rOut = form.querySelector( '[data-teoria-out]' );
		const comment = form.querySelector( '[data-comment]' );
		const counter = form.querySelector( '[data-comment-count]' );
		const editId = form.dataset.editId;
		// ESTUDIO: Muestra solo los tipos de evaluacion que corresponden al curso elegido.
		function actualizarTipos() {
			const curso = form.elements.target.value.split(':')[1];
			const permitidos = curso ? JZ.tiposEvaluacion(curso) : [];
			for (const campo of form.querySelectorAll('[name="evaluaciones"]')) {
				const visible = permitidos.includes(campo.value);
				campo.disabled = !visible;
				campo.closest('label').hidden = !visible;
				if (!visible) campo.checked = false;
			}
		}
		form.elements.target.addEventListener('change', actualizarTipos);
		actualizarTipos();
		const syncRange = () => {
			rOut.textContent = `${ range.value } % teoria - ${ 100 - range.value } % practica`;
			range.setAttribute( 'aria-valuetext', rOut.textContent );
		};
		const syncCounter = () => {
			const n = comment.value.trim().length;
			counter.textContent = `${ n } de 500 caracteres${ n < 30 ? ' (minimo 30)' : '' }`;
			counter.classList.toggle( 'is-invalid', n > 0 && ( n < 30 || n > 500 ) );
		};
		const syncPreview = () => {
			const bits = [ form.elements.autor_carrera.value, Number( form.elements.autor_ciclo.value ) ? `ciclo ${ form.elements.autor_ciclo.value }` : '' ].filter( Boolean );
			form.querySelector( '[data-preview-text]' ).textContent = bits.length ? `Estudiante de ${ bits.join( ', ' ) }` : 'Estudiante (datos no indicados)';
		};
		range.addEventListener( 'input', syncRange );
		comment.addEventListener( 'input', syncCounter );
		form.elements.autor_carrera.addEventListener( 'change', syncPreview );
		form.elements.autor_ciclo.addEventListener( 'change', syncPreview );
		syncRange();
		syncCounter();
		syncPreview();
		const fieldFor = ( k ) => ( k === 'curso_id' ? form.elements.target : k.startsWith( 'dim_' ) ? form.querySelector( `input[name="${ k }"]` ) : k === 'periodo' ? form.elements.periodo : k === 'comentario' ? comment : form.querySelector( `input[name="${ k }"]` ) );
		form.addEventListener( 'submit', ( ev ) => {
			ev.preventDefault();
			form.querySelectorAll( '[data-error-for]' ).forEach( ( x ) => {
				x.hidden = true;
				x.textContent = '';
			} );
			form.querySelectorAll( '[aria-invalid]' ).forEach( ( x ) => x.removeAttribute( 'aria-invalid' ) );
			form.querySelectorAll( '.jz-rating.is-invalid' ).forEach( ( x ) => x.classList.remove( 'is-invalid' ) );
			sumList.innerHTML = '';
			const fd = new FormData( form );
			const st = JZ.store.get();
			const existing = editId ? st.reviews.find( ( r ) => r.id === editId ) : null;
			const [ doc, cur ] = ( existing ? `${ existing.docente }:${ existing.course }` : form.elements.target.value || ':' ).split( ':' );
			const dims = {};
			JZ.DIM_KEYS.forEach( ( k ) => ( dims[ k ] = Number( fd.get( 'dim_' + k ) || 0 ) ) );
			const data = {
				docente: Number( doc ) || 0, course: Number( cur ) || 0, period: existing ? existing.period : fd.get( 'periodo' ) || '', dims,
				respeta: fd.get( 'respeta_horario' ) === null ? '' : Number( fd.get( 'respeta_horario' ) ),
				fechas: fd.get( 'fechas_anticipadas' ) === null ? '' : Number( fd.get( 'fechas_anticipadas' ) ),
				vivo: fd.get( 'herramientas_vivo' ) ? 1 : 0, evals: fd.getAll( 'evaluaciones' ), trabajo: fd.get( 'modalidad_trabajo' ) || '',
				teoria: Number( fd.get( 'teoria_pct' ) ), comment: String( fd.get( 'comentario' ) || '' ).trim(),
				carrera: fd.get( 'autor_carrera' ) || '', ciclo: Number( fd.get( 'autor_ciclo' ) || 0 ),
			};
			const errors = JZ.validateReview( data, !! existing );
			if ( errors.length ) {
				errors.forEach( ( er ) => {
					const holder = form.querySelector( `[data-error-for="${ er.key }"]` );
					const f = fieldFor( er.key );
					if ( holder ) {
						holder.textContent = er.message;
						holder.hidden = false;
					}
					if ( f ) {
						const g = f.closest( '.jz-rating' );
						if ( g ) {
							g.classList.add( 'is-invalid' );
						} else {
							f.setAttribute( 'aria-invalid', 'true' );
						}
					}
					const li = document.createElement( 'li' );
					if ( f && f.id ) {
						const a = document.createElement( 'a' );
						a.href = '#' + f.id;
						a.textContent = er.message;
						a.addEventListener( 'click', ( x ) => {
							x.preventDefault();
							f.focus();
						} );
						li.appendChild( a );
					} else {
						li.textContent = er.message;
						if ( er.key === 'general' ) {
							li.innerHTML += ' <a href="index.html?pagina=mis-resenas">Ir a Mis reseñas</a>';
						}
					}
					sumList.appendChild( li );
				} );
				summary.hidden = false;
				summary.focus();
				return;
			}
			if ( existing ) {
				Object.assign( existing, data, { status: 'pending', editada: true } );
			} else {
				st.reviews.push( { ...data, id: 'demo-' + st.seq++, author: JZ.user().id, status: 'pending', util: 0, date: new Date().toISOString().slice( 0, 10 ), editada: false } );
			}
			JZ.store.save();
			JZ.go( 'mis-resenas', { estado: existing ? 'editada' : 'enviada' } );
		} );
	};

	// ESTUDIO: Abre el formulario de reporte y guarda el motivo simulado.
	function reportDialog( id, button ) {
		const dialog = document.querySelector( '[data-report-dialog]' );
		const form = dialog.querySelector( 'form' );
		const err = dialog.querySelector( '[data-report-error]' );
		form.reset();
		err.hidden = true;
		dialog.showModal();
		form.onsubmit = ( ev ) => {
			ev.preventDefault();
			const reason = form.querySelector( 'input[name="motivo"]:checked' );
			if ( ! reason ) {
				err.textContent = 'Elige un motivo para el reporte.';
				err.hidden = false;
				form.querySelector( 'input[name="motivo"]' ).focus();
				return;
			}
			const st = JZ.store.get();
			const rep = st.reports[ id ] || { count: 0, reasons: [] };
			rep.count++;
			rep.reasons.push( reason.value );
			st.reports[ id ] = rep;
			let hidden = false;
			if ( rep.count >= 3 ) {
				st.hidden[ id ] = true;
				hidden = true;
			}
			JZ.store.save();
			dialog.close();
			button.disabled = true;
			button.querySelector( 'span' ).textContent = 'Reportada';
			UI.toast( hidden ? 'Gracias. La reseña alcanzo 3 reportes y se oculto hasta su revision.' : 'Gracias. Enviamos tu reporte al equipo de moderacion (simulado: aparece en el panel de Moderacion de esta demo).', { type: 'success', duration: 7000 } );
			if ( hidden ) {
				button.closest( '[data-review-id]' ).remove();
			}
		};
		dialog.querySelector( '[data-report-cancel]' ).onclick = () => dialog.close();
		dialog.onclose = () => button.isConnected && button.focus();
	}

	// ESTUDIO: Detecta votos, reportes, eliminacion y moderacion.
	document.addEventListener('click', function (ev) {
		const t = ev.target;
		let b;
		if ( ( b = t.closest( '[data-review-helpful]' ) ) ) {
			if ( ! JZ.user() ) {
				loginToast( 'Inicia sesion para marcar reseñas como utiles.' );
				return;
			}
			const id = b.closest( '[data-review-id]' ).dataset.reviewId;
			const st = JZ.store.get();
			const on = ! st.helpful[ id ];
			if ( on ) {
				st.helpful[ id ] = true;
			} else {
				delete st.helpful[ id ];
			}
			JZ.store.save();
			const cnt = b.querySelector( '[data-helpful-count]' );
			cnt.textContent = Number( cnt.textContent ) + ( on ? 1 : -1 );
			b.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
			UI.toast( on ? 'Marcaste esta reseña como util.' : 'Quitaste tu marca de Util.' );
		} else if ( ( b = t.closest( '[data-review-report]' ) ) ) {
			if ( ! JZ.user() ) {
				loginToast( 'Inicia sesion para reportar una reseña.' );
				return;
			}
			reportDialog( b.closest( '[data-review-id]' ).dataset.reviewId, b );
		} else if ( ( b = t.closest( '[data-review-delete]' ) ) ) {
			// eslint-disable-next-line no-alert
			if ( window.confirm( 'Eliminar esta reseña? Esta accion la retira de la plataforma y recalcula la evaluacion del docente.' ) ) {
				const st = JZ.store.get();
				st.reviews = st.reviews.filter( ( r ) => r.id !== b.dataset.reviewDelete );
				JZ.store.save();
				UI.toast( 'Eliminamos tu reseña.', { type: 'success' } );
				JZ.render();
			}
		} else if ( ( b = t.closest( '[data-moderate]' ) ) ) {
			const st = JZ.store.get();
			const id = b.dataset.id;
			const local = st.reviews.find( ( r ) => r.id === id );
			const act = b.dataset.moderate;
			if ( act === 'approve' ) {
				if ( local ) {
					local.status = 'publish';
				}
				delete st.hidden[ id ];
			} else if ( act === 'keep' ) {
				delete st.reports[ id ];
				delete st.hidden[ id ];
			} else {
				st.hidden[ id ] = true;
			}
			JZ.store.save();
			UI.toast( { approve: 'Reseña aprobada y publicada: ya cuenta en la huella del docente.', keep: 'Reseña mantenida; reportes cerrados.', hide: 'Reseña ocultada. En el proyecto real se avisa al autor por correo.' }[ act ], { type: 'success' } );
			JZ.render();
		}
	});

}());
