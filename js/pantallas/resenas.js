(function () {
	'use strict';
	const JZ = window.JZ;
	const C = JZ.c;
	const e = JZ.esc;
	const i = C.icon;
	const P = JZ.pages;
	const home = JZ.ayudasPantalla.home;
	const head = JZ.ayudasPantalla.head;
	const chipRemove = JZ.ayudasPantalla.chipRemove;
	/* Publicar / editar reseña (SIMULADO) ------------------------------------------------------- */
	// ESTUDIO: Formulario para publicar o editar una reseña simulada.
	P.publicar = ( r ) => {
		const user = JZ.user();
		const editId = r.params.get( 'editar' ) || '';
		const editing = editId ? JZ.store.get().reviews.find( ( x ) => x.id === editId ) : null;
		const title = editing ? 'Editar tu reseña' : 'Publica una reseña';
		const top = head( [ home, [ editing ? 'Editar reseña' : 'Publicar reseña' ] ], title, 'Valora siete dimensiones y cuenta brevemente tu experiencia. Te tomara menos de tres minutos.', true );
		const simNote = `<p class="jz-alert jz-alert--sim">${ i( 'monitor' ) }<span><strong>Almacenamiento local:</strong> la reseña se guarda solo en este navegador (localStorage).</span></p>`;
		if ( ! user ) {
			return { title: 'Publicar reseña - JZING', html: `${ top }<div class="jz-container jz-container--narrow jz-page-body">${ simNote }<div class="jz-panel jz-panel--center">${ i( 'user', 'jz-icon--xl' ) }<h2 class="jz-panel__title">Inicia sesion para reseñar</h2><p>Pedimos una cuenta para evitar reseñas duplicadas y poder moderar. Tu nombre no se mostrara publicamente.</p><p class="jz-actions-row"><a class="jz-btn jz-btn--primary" href="${ JZ.hash( 'ingresar', { volver: r.raw } ) }">Iniciar sesion</a></p></div></div>` };
		}
		if ( editId && ( ! editing || ! JZ.canEdit( editing ) ) ) {
			return { title: 'Editar reseña - JZING', html: `${ top }<div class="jz-container jz-container--narrow jz-page-body"><p class="jz-alert jz-alert--warning" role="alert">${ i( 'alert' ) }<span>No puedes editar esta reseña: no es tuya o vencio el plazo (hasta el final del ciclo siguiente).</span></p></div>` };
		}
		const v = editing ? {...editing, evals: JZ.normalizarEvaluaciones(editing.course, editing.evals)} : {};
		const preDoc = editing ? v.docente : Number( r.params.get( 'docente' ) || 0 );
		const preCur = editing ? v.course : Number( r.params.get( 'curso' ) || 0 );
		let preTarget = preDoc && preCur ? preDoc + ':' + preCur : '';
		const targets = JZ.reviewTargets();
		if ( preDoc && ! preCur ) {
			const t = targets.find( ( x ) => x.docente === preDoc );
			preTarget = t ? t.docente + ':' + t.course : '';
		}
		const req = '<span class="jz-req">(obligatorio)</span>';
		const yesNo = ( name, q, val ) => `<fieldset class="jz-fieldset jz-fieldset--inline" aria-describedby="jz-err-${ name }"><legend>${ q } ${ req }</legend><label class="jz-radio"><input type="radio" name="${ name }" value="1" required ${ val === 1 ? 'checked' : '' }> <span>Si</span></label><label class="jz-radio"><input type="radio" name="${ name }" value="0" ${ val === 0 ? 'checked' : '' }> <span>No</span></label><p class="jz-field-error" id="jz-err-${ name }" data-error-for="${ name }" hidden></p></fieldset>`;
		return { title: 'Publicar reseña - JZING', html: `${ top }
<div class="jz-container jz-container--narrow jz-page-body">${ simNote }
<div class="jz-alert jz-alert--error" role="alert" tabindex="-1" data-form-summary hidden>${ i( 'alert' ) }<div><p><strong>Revisa estos campos:</strong></p><ul data-form-summary-list></ul></div></div>
<form class="jz-form jz-review-form" novalidate data-review-form data-edit-id="${ e( editId ) }">
	<p class="jz-form__legend-note">Los campos marcados como (obligatorio) son necesarios.</p>
	<fieldset class="jz-step-block"><legend><span class="jz-step-block__num" aria-hidden="true">1</span>Paso 1 de 2: curso y docente</legend>
		<div class="jz-field"><label for="jz-target">Curso y docente ${ req }</label><select id="jz-target" name="target" required aria-describedby="jz-target-help jz-err-curso_id" ${ editing ? 'disabled' : '' }><option value="">- Selecciona -</option>${ targets.map( ( t ) => `<option value="${ t.docente }:${ t.course }" ${ preTarget === t.docente + ':' + t.course ? 'selected' : '' }>${ e( t.label ) }</option>` ).join( '' ) }</select><p class="jz-help" id="jz-target-help">Solo aparecen docentes con secciones registradas en cada curso.</p><p class="jz-field-error" id="jz-err-curso_id" data-error-for="curso_id" hidden></p></div>
		<div class="jz-field"><label for="jz-periodo">Ciclo en que llevaste el curso ${ req }</label><select id="jz-periodo" name="periodo" required aria-describedby="jz-err-periodo" ${ editing ? 'disabled' : '' }><option value="">- Selecciona -</option>${ JZ.periods.list( 10 ).map( ( p ) => `<option value="${ p }" ${ v.period === p ? 'selected' : '' }>${ p }</option>` ).join( '' ) }</select><p class="jz-field-error" id="jz-err-periodo" data-error-for="periodo" hidden></p></div>
	</fieldset>
	<fieldset class="jz-step-block"><legend><span class="jz-step-block__num" aria-hidden="true">2</span>Paso 2 de 2: tu experiencia</legend>
		<h2 class="jz-form__subtitle">Huella de enseñanza</h2><p class="jz-help">Del 1 al 5. Usa las flechas del teclado para cambiar el valor.</p>
		${ JZ.DIMS.map( ( d ) => `<fieldset class="jz-rating" aria-describedby="jz-dimdesc-${ d.key } jz-err-dim_${ d.key }"><legend class="jz-rating__legend">${ e( d.label ) } ${ req }</legend><p class="jz-help" id="jz-dimdesc-${ d.key }">${ e( d.description ) }</p><div class="jz-rating__scale"><span class="jz-rating__end" aria-hidden="true">${ e( d.low ) }</span>${ [ 1, 2, 3, 4, 5 ].map( ( n ) => `<label class="jz-rating__opt"><input type="radio" name="dim_${ d.key }" value="${ n }" ${ v.dims && v.dims[ d.key ] === n ? 'checked' : '' } required><span class="jz-num">${ n }</span>${ n === 1 ? `<span class="screen-reader-text">${ e( d.low ) }</span>` : n === 5 ? `<span class="screen-reader-text">${ e( d.high ) }</span>` : '' }</label>` ).join( '' ) }<span class="jz-rating__end" aria-hidden="true">${ e( d.high ) }</span></div><p class="jz-field-error" id="jz-err-dim_${ d.key }" data-error-for="dim_${ d.key }" hidden></p></fieldset>` ).join( '' ) }
		<h2 class="jz-form__subtitle">Organizacion de la clase</h2>
		${ yesNo( 'respeta_horario', 'El docente respetaba el horario de clase?', v.respeta ) }
		${ yesNo( 'fechas_anticipadas', 'Comunicaba las fechas de evaluacion con anticipacion?', v.fechas ) }
		<fieldset class="jz-fieldset"><legend>Tipos de evaluacion (marca todos los que hubo)</legend><p class="jz-help">Los tipos disponibles dependen del curso seleccionado.</p><div class="jz-checks" data-tipos-evaluacion>${ Object.entries( JZ.EVAL_LABELS ).map( ( [ k, l ] ) => `<label class="jz-check"><input type="checkbox" name="evaluaciones" value="${ k }" ${ v.evals && v.evals.includes( k ) ? 'checked' : '' }> <span>${ l }</span></label>` ).join( '' ) }</div></fieldset>
		<fieldset class="jz-fieldset jz-fieldset--inline" aria-describedby="jz-err-modalidad_trabajo"><legend>Los trabajos eran... ${ req }</legend>${ Object.entries( JZ.WORK_LABELS ).map( ( [ k, l ] ) => `<label class="jz-radio"><input type="radio" name="modalidad_trabajo" value="${ k }" required ${ v.trabajo === k ? 'checked' : '' }> <span>${ l }</span></label>` ).join( '' ) }<p class="jz-field-error" id="jz-err-modalidad_trabajo" data-error-for="modalidad_trabajo" hidden></p></fieldset>
		<div class="jz-field"><label for="jz-teoria">Proporcion aproximada de teoria ${ req }</label><div class="jz-range jz-range--wide"><input type="range" id="jz-teoria" name="teoria_pct" min="0" max="100" step="10" value="${ v.teoria != null ? v.teoria : 50 }" aria-describedby="jz-teoria-out" data-teoria-range><output id="jz-teoria-out" for="jz-teoria" class="jz-range__out" data-teoria-out></output></div></div>
		<label class="jz-check"><input type="checkbox" name="herramientas_vivo" value="1" ${ v.vivo ? 'checked' : '' }> <span>Usaba herramientas en vivo (por ejemplo, programacion o simulaciones en clase)</span></label>
		<div class="jz-field"><label for="jz-comentario">Comentario <span class="jz-req">(obligatorio, de 30 a 500 caracteres)</span></label><textarea id="jz-comentario" name="comentario" rows="5" minlength="30" maxlength="500" required aria-describedby="jz-comentario-help jz-comentario-count jz-err-comentario" data-comment>${ e( v.comment || '' ) }</textarea><p class="jz-help" id="jz-comentario-help">Describe como enseña y evalua. Evita insultos y datos personales (enlaces, correos o telefonos no estan permitidos).</p><p class="jz-counter" id="jz-comentario-count" data-comment-count aria-live="polite"></p><p class="jz-field-error" id="jz-err-comentario" data-error-for="comentario" hidden></p></div>
		<h2 class="jz-form__subtitle">Datos visibles (opcionales)</h2>
		<div class="jz-form__row"><div class="jz-field"><label for="jz-autor-carrera">Tu carrera</label><select id="jz-autor-carrera" name="autor_carrera" data-preview-carrera><option value="">Prefiero no indicarla</option>${ JZ.careers().map( ( c ) => `<option value="${ e( c.name ) }" ${ v.carrera === c.name ? 'selected' : '' }>${ e( c.name ) }</option>` ).join( '' ) }</select></div>
		<div class="jz-field"><label for="jz-autor-ciclo">Tu ciclo actual</label><select id="jz-autor-ciclo" name="autor_ciclo" data-preview-ciclo><option value="0">Prefiero no indicarlo</option>${ Array.from( { length: 12 }, ( _, n ) => `<option value="${ n + 1 }" ${ v.ciclo === n + 1 ? 'selected' : '' }>${ n + 1 }</option>` ).join( '' ) }</select></div></div>
		<div class="jz-privacy-preview" aria-live="polite">${ i( 'shield' ) }<p><strong>Esto veran los demas:</strong> <span data-preview-text>Estudiante (datos no indicados)</span>. Tu nombre y tu correo nunca se muestran; solo el equipo de moderacion puede ver tu identidad si la reseña es reportada.</p></div>
	</fieldset>
	<p class="jz-help">Tu reseña pasara por moderacion antes de publicarse. Una reseña por curso y ciclo.</p>
	<div class="jz-form__actions"><button type="submit" class="jz-btn jz-btn--primary jz-btn--lg" data-submit>${ editing ? 'Guardar cambios' : 'Publicar reseña' }</button><a class="jz-btn jz-btn--tertiary" href="#/">Cancelar</a></div>
</form></div>` };
	};

	/* Mis reseñas (SIMULADO) ----------------------------------------------------------------------- */
	// ESTUDIO: Listado de reseñas del usuario de prueba.
	P.misResenas = ( r ) => {
		const user = JZ.user();
		const top = head( [ home, [ 'Mis reseñas' ] ], 'Mis reseñas', '', true );
		const msgs = { enviada: [ 'success', 'Recibimos tu reseña. Se publicara cuando el equipo de moderacion la revise. Puedes consultar su estado en Mis reseñas.' ], editada: [ 'success', 'Guardamos los cambios de tu reseña. Vuelve a revision de moderacion.' ] };
		const m = msgs[ r.params.get( 'estado' ) ];
		const alert = m ? `<p class="jz-alert jz-alert--${ m[ 0 ] }" role="status">${ i( 'check' ) }<span>${ m[ 1 ] }</span></p>` : '';
		if ( ! user ) {
			return { title: 'Mis reseñas - JZING', html: `${ top }<div class="jz-container jz-container--narrow jz-page-body"><div class="jz-panel jz-panel--center"><h2 class="jz-panel__title">Inicia sesion para ver tus reseñas</h2><p><a class="jz-btn jz-btn--primary" href="${ JZ.hash( 'ingresar', { volver: 'mis-resenas' } ) }">Iniciar sesion</a></p></div></div>` };
		}
		const mine = JZ.allReviews().filter( ( x ) => x.author === user.id );
		const impact = mine.reduce( ( a, x ) => a + x.util, 0 );
		const st = { publish: [ 'success', 'Publicada', 'check' ], pending: [ 'warning', 'En revision', 'clock' ], oculta: [ 'error', 'Oculta por moderacion', 'alert' ] };
		const list = mine.length ? `<div class="jz-impact">${ i( 'thumb' ) }<p>${ impact ? `Tus reseñas fueron utiles para ${ JZ.plural( impact, 'estudiante', 'estudiantes' ) }.` : 'Aun nadie marco tus reseñas como utiles. Gracias por aportar.' }</p></div>
			<p class="jz-actions-row"><a class="jz-btn jz-btn--primary" href="#/publicar-resena">${ i( 'plus' ) }<span>Nueva reseña</span></a></p>
			<ul class="jz-my-reviews" role="list">${ mine.map( ( x ) => {
		const s = st[ x.status ] || st.pending;
		const c = JZ.courseSummary( x.course );
		const d = JZ.docenteSummary( x.docente );
		return `<li class="jz-panel jz-my-review" data-review-id="${ e( x.id ) }"><div class="jz-my-review__head"><div><h2 class="jz-my-review__title">${ e( c.title ) } - ${ e( d.name ) }</h2><p class="jz-muted">Ciclo ${ e( x.period ) }</p></div>${ C.badge( s[ 1 ], s[ 0 ], s[ 2 ] ) }</div>
				<p>${ e( x.comment ) }</p><p class="jz-my-review__meta"><span>${ i( 'thumb' ) } ${ JZ.plural( x.util, 'marca Util', 'marcas Util' ) }</span>${ x.editada ? '<span>Editada</span>' : '' }</p>
				<div class="jz-my-review__actions">${ JZ.canEdit( x ) ? `<a class="jz-btn jz-btn--secondary jz-btn--sm" href="${ JZ.hash( 'publicar-resena', { editar: x.id } ) }">${ i( 'edit' ) }<span>Editar</span></a>` : '<span class="jz-muted">Plazo de edicion vencido</span>' }<button type="button" class="jz-btn jz-btn--danger jz-btn--sm" data-review-delete="${ e( x.id ) }">${ i( 'trash' ) }<span>Eliminar</span></button></div></li>`;
	} ).join( '' ) }</ul>` : C.empty( 'Todavia no publicaste reseñas', 'Comparte como fue tu experiencia en un curso que llevaste. Ayudaras a otros estudiantes a elegir mejor.', '#/publicar-resena', 'Publicar mi primera reseña', 'chat' );
		return { title: 'Mis reseñas - JZING', html: `${ top }<div class="jz-container jz-container--narrow jz-page-body">${ alert }<p class="jz-alert jz-alert--sim">${ i( 'monitor' ) }<span>Tus reseñas se guardan en este navegador.</span></p>${ list }</div>` };
	};


}());
