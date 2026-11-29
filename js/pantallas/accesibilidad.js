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
	/* Accesibilidad ----------------------------------------------------------------------------------- */
	// ESTUDIO: Declaracion y explicacion de las opciones de accesibilidad.
	P.accesibilidad = () => ( { title: 'Accesibilidad - JZING', html: `${ head( [ home, [ 'Accesibilidad' ] ], 'Accesibilidad', '', true ) }
<div class="jz-container jz-container--narrow jz-page-body"><article class="jz-prose">
	<p>JZING busca cumplir las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA. Esta declaracion describe lo que ya ofrecemos y como reportar problemas.</p>
	<p><button type="button" class="jz-btn jz-btn--primary" data-a11y-open aria-controls="jz-a11y-panel" aria-expanded="false">${ i( 'a11y' ) }<span>Abrir el panel de accesibilidad</span></button></p>
	<h2>Opciones disponibles</h2>
	<ul><li>Panel de accesibilidad: alto contraste, modo oscuro, fondos de lectura (crema, azul suave, gris), tamaño de texto, espaciado entre letras, interlineado, tipografias alternativas, subrayado de enlaces y reduccion de animaciones.</li><li>Navegacion completa con teclado, enlace para saltar al contenido e indicadores de foco visibles.</li><li>La huella de enseñanza siempre muestra el valor numerico y el texto; la informacion nunca depende solo del color.</li><li>Busqueda por voz opcional, con alternativa completa por teclado.</li></ul>
	<h2>Sobre la lectura amigable para dislexia</h2>
	<p>No existe una combinacion de colores o una tipografia que funcione igual para todas las personas con dislexia, y ninguna opcion de este panel es un tratamiento. Por eso ofrecemos ajustes que puedes combinar segun te resulte mas comodo leer.</p>
	<h2>Privacidad de tus preferencias</h2>
	<p>Tus ajustes se guardan solo en tu navegador (localStorage). No se envian al servidor ni se asocian a tu cuenta, y no registramos informacion sobre discapacidades.</p>
</article></div>` } );


}());
