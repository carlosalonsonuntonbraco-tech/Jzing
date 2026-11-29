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
	/* Portada ------------------------------------------------------------------ */
	// ESTUDIO: Portada con buscador, cifras, explicacion de uso y preguntas frecuentes.
	P.home = () => {
		const example = { dims: {} };
		[ 4.6, 4.1, 3.2, 3.6, 4.4, 3.8, 4.2 ].forEach( ( v, n ) => ( example.dims[ JZ.DIM_KEYS[ n ] ] = { avg: v, count: 38, enough: true } ) );
		const courses = JZ.courses();
		const docs = JZ.docentes();
		const faq = {
			Privacidad: [
				[ 'Mi nombre sera visible?', 'No. Las reseñas publicas muestran solo la carrera y el ciclo que indiques (puedes omitirlos). El panel local de moderacion puede consultar el autor; no es un sistema de privacidad real.' ],
				[ 'Que guardan mis preferencias de accesibilidad?', 'Solo ajustes visuales (tema, tamaño de letra, espaciado, tipografia), guardados en tu navegador. No se envian al servidor.' ],
			],
			Evaluaciones: [
				[ 'Como se calcula la huella de enseñanza?', 'Cada dimension es el promedio de las reseñas publicadas, en escala del 1 al 5. Si una dimension tiene menos de 3 reseñas, mostramos "Datos insuficientes" en lugar de un numero.' ],
				[ 'Que significa la confiabilidad?', 'Indica cuantas reseñas recientes respaldan la evaluacion: alta con 20 o mas de los dos ultimos ciclos, media de 8 a 19 y baja con menos de 8.' ],
				[ 'Por que no hay un ranking de mejores docentes?', 'Porque el docente ideal depende de cada estudiante: su horario, su ritmo y su forma de aprender. JZING muestra informacion por dimensiones para que tu decidas.' ],
			],
			Uso: [
				[ 'JZING reemplaza la matricula oficial?', 'No. JZING es un proyecto academico independiente y no es un servicio oficial de la UPC. La matricula se realiza en el sistema oficial de la universidad.' ],
				[ 'Como comparo secciones?', 'En la ficha de un curso, pulsa Comparar en dos o tres secciones y luego Comparar ahora. Puedes mostrar solo las diferencias y compartir el enlace.' ],
				[ 'Que hago si una reseña es ofensiva?', 'Usa el boton Reportar de la reseña y elige el motivo. Con tres reportes, la reseña se oculta hasta que moderacion la revise.' ],
			],
		};
		return { title: 'JZING - Elige la seccion que encaja contigo', html: `
<section class="jz-hero" aria-labelledby="jz-hero-title"><div class="jz-container jz-hero__grid">
	<div class="jz-hero__copy">
		<p class="jz-kicker"><span class="jz-highlight">Ingenieria - Ciclo ${ e( JZ.PERIOD ) }</span></p>
		<h1 id="jz-hero-title" class="jz-hero__title">Elige la seccion que encaja con tu forma de aprender y con tu horario</h1>
		<p class="jz-hero__text">Compara docentes, carga de trabajo y experiencias de otros estudiantes antes de matricularte. Sin rankings: tu decides con informacion por dimensiones.</p>
		${ C.searchForm( { id: 'jz-hero-search', size: 'lg', label: 'Que curso o docente buscas?' } ) }
		<div class="jz-hero__actions">
			<a class="jz-btn jz-btn--primary" href="#/cursos">${ i( 'book' ) }<span>Explorar cursos</span></a>
			<a class="jz-btn jz-btn--secondary" href="#/docentes">${ i( 'users' ) }<span>Ver docentes</span></a>
			<a class="jz-btn jz-btn--tertiary" href="#/inicio/como-funciona">Ver como funciona</a>
		</div>
		<ul class="jz-hero__trust" role="list"><li>${ i( 'check' ) }Sin rankings de "mejores" docentes</li><li>${ i( 'check' ) }Reseñas anonimas y moderadas</li></ul>
	</div>
	<aside class="jz-hero__card jz-card jz-card--raised" aria-labelledby="jz-example-title">
		<div class="jz-card__top"><span class="jz-chip jz-chip--accent">Seccion 2A</span>${ C.badge( 'Datos de ejemplo', 'demo', 'info' ) }</div>
		<h2 class="jz-card__title" id="jz-example-title">Asi se ve una huella de enseñanza</h2>
		<p class="jz-card__sub">Toca una dimension para ver que significa.</p>
		${ C.huella( example, { id: 'jz-example-huella' } ) }
		<p class="jz-card__caption">Valores del 1 al 5. En carga de trabajo, un valor alto significa mas carga.</p>
	</aside>
</div></section>
<section class="jz-band" aria-label="JZING en numeros"><div class="jz-container"><ul class="jz-band__stats" role="list">
	<li><strong class="jz-num">${ docs.length }</strong><span>docentes</span></li><li><strong class="jz-num">${ courses.length }</strong><span>cursos</span></li>
	<li><strong class="jz-num">${ JZ.publishedReviews().length }</strong><span>reseñas publicadas</span></li><li><strong class="jz-num">7</strong><span>dimensiones</span></li>
</ul></div></section>
<section class="jz-section" id="como-funciona" aria-labelledby="jz-how-title" tabindex="-1"><div class="jz-container">
	<p class="jz-eyebrow">Como funciona</p><h2 class="jz-section__title" id="jz-how-title">De la busqueda a una decision informada</h2>
	<ol class="jz-steps" role="list">
		<li class="jz-step"><span class="jz-step__num" aria-hidden="true">01</span>${ i( 'search' ) }<h3>Busca tu curso</h3><p>Escribe o dicta el nombre, el codigo o el docente. Veras las secciones del ciclo.</p></li>
		<li class="jz-step"><span class="jz-step__num" aria-hidden="true">02</span>${ i( 'layers' ) }<h3>Revisa la huella</h3><p>Siete dimensiones de enseñanza, como evalua y su confiabilidad segun las reseñas.</p></li>
		<li class="jz-step"><span class="jz-step__num" aria-hidden="true">03</span>${ i( 'columns' ) }<h3>Compara secciones</h3><p>Pon dos o tres secciones lado a lado y mira donde se diferencian mas.</p></li>
		<li class="jz-step"><span class="jz-step__num" aria-hidden="true">04</span>${ i( 'chat' ) }<h3>Comparte tu experiencia</h3><p>Al terminar el ciclo, deja una reseña por dimensiones para ayudar a otros.</p></li>
	</ol>
</div></section>
<section class="jz-section jz-section--alt" id="dimensiones" aria-labelledby="jz-dims-title" tabindex="-1"><div class="jz-container jz-split-section">
	<div><p class="jz-eyebrow">Siete dimensiones</p><h2 class="jz-section__title" id="jz-dims-title">Una huella de enseñanza, no una sola nota</h2><p class="jz-lead">Un puntaje unico no te dice si un docente explica con claridad o si su ritmo encaja contigo. Por eso cada evaluacion se separa en dimensiones y siempre ves cuantas reseñas la respaldan.</p></div>
	<dl class="jz-dims-list">${ JZ.DIMS.map( ( d ) => `<div class="jz-dims-list__item"><dt>${ e( d.label ) }</dt><dd>${ e( d.description ) }</dd></div>` ).join( '' ) }</dl>
</div></section>
<section class="jz-section" aria-labelledby="jz-trust-title"><div class="jz-container">
	<p class="jz-eyebrow">Reseñas responsables</p><h2 class="jz-section__title" id="jz-trust-title">Opiniones utiles, cuidando a estudiantes y docentes</h2>
	<ol class="jz-trust" role="list">
		<li>${ i( 'user' ) }<div><h3>Cuenta registrada</h3><p>Para reseñar necesitas iniciar sesion. Una reseña por curso y ciclo.</p></div></li>
		<li>${ i( 'shield' ) }<div><h3>Tu nombre no se muestra</h3><p>El publico solo ve la carrera y el ciclo que decidas indicar.</p></div></li>
		<li>${ i( 'flag' ) }<div><h3>Moderacion</h3><p>Las reseñas se revisan antes de publicarse y cualquiera puede reportar una reseña inapropiada.</p></div></li>
	</ol>
	<p class="jz-muted jz-trust__note">Importante: JZING no esta integrado con los sistemas de la UPC, por lo que no puede certificar que el autor llevo el curso. <a href="#/inicio/preguntas">Mi nombre sera visible?</a></p>
</div></section>
<section class="jz-section jz-section--alt" aria-labelledby="jz-quick-title"><div class="jz-container">
	<div class="jz-section__head"><div><p class="jz-eyebrow">Empieza a explorar</p><h2 class="jz-section__title" id="jz-quick-title">Cursos y docentes</h2></div><a class="jz-link-arrow" href="#/cursos">Ver todos los cursos${ i( 'arrow' ) }</a></div>
	<div class="jz-grid jz-grid--3">${ courses.slice( 0, 6 ).map( ( c ) => C.courseCard( c ) ).join( '' ) }</div>
	<div class="jz-section__head jz-section__head--spaced"><h3 class="jz-subtitle">Algunos docentes</h3><a class="jz-link-arrow" href="#/docentes">Ver todos los docentes${ i( 'arrow' ) }</a></div>
	<div class="jz-grid jz-grid--3">${ docs.slice( 0, 3 ).map( ( d ) => C.docenteCard( d, 'h4' ) ).join( '' ) }</div>
</div></section>
<section class="jz-section" id="preguntas" aria-labelledby="jz-faq-title" tabindex="-1"><div class="jz-container jz-container--narrow">
	<p class="jz-eyebrow">Preguntas frecuentes</p><h2 class="jz-section__title" id="jz-faq-title">Resolvemos tus dudas</h2>
	${ Object.entries( faq ).map( ( [ g, items ] ) => `<h3 class="jz-faq__group">${ g }</h3><div class="jz-faq">${ items.map( ( [ q, a ] ) => `<details class="jz-faq__item" name="jz-faq" data-faq><summary class="jz-faq__q"><span>${ q }</span>${ i( 'chevron' ) }</summary><div class="jz-faq__a"><p>${ a }</p></div></details>` ).join( '' ) }</div>` ).join( '' ) }
</div></section>
<section class="jz-section jz-cta" aria-labelledby="jz-cta-title"><div class="jz-container jz-cta__inner">
	<div><h2 class="jz-cta__title" id="jz-cta-title">Tienes dudas? Preguntale a JZING Assistant</h2><p>Busca docentes de un curso, pregunta que cursos dicta un profesor o como interpretar una evaluacion.</p><p class="jz-cta__sim">${ C.sim( 'Asistente simulado en esta demo' ) }</p></div>
	<div class="jz-cta__actions">
		<button type="button" class="jz-btn jz-btn--highlight" data-assistant-ask="Hola">${ i( 'chat' ) }<span>Abrir el asistente</span></button>
		<button type="button" class="jz-chip jz-chip--button" data-assistant-ask="Busca docentes de Base de Datos">Busca docentes de Base de Datos</button>
		<button type="button" class="jz-chip jz-chip--button" data-assistant-ask="Como interpreto las evaluaciones?">Como interpreto las evaluaciones?</button>
	</div>
</div></section>` };
	};


}());
