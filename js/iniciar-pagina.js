/* Navegación y contenido del index. */
(function () {
    'use strict';
    const JZ = window.JZ;
    const UI = JZ.ui;
    const contenido = document.getElementById('contenido');
    const parametrosURL = new URLSearchParams(location.search);
    const pantalla = parametrosURL.get('pagina') || 'inicio';
    const ficha = parametrosURL.get('id');
    document.body.dataset.pantalla = pantalla;

    function leerPagina() {
        const parametros = new URLSearchParams(location.search);
        const partes = pantalla === 'inicio' ? [] : [pantalla];
        if (ficha) partes.push(ficha);
        parametros.delete('pagina');
        parametros.delete('id');
        const consulta = parametros.toString();
        return {path: partes, params: parametros, raw: partes.join('/') + (consulta ? '?' + consulta : '')};
    }

    // ESTUDIO: Compatibilidad con enlaces #/ antiguos publicados de la V2.
    if (location.hash.startsWith('#/')) {
        location.replace(JZ.enlace(location.hash));
        return;
    }
    JZ.currentRoute = leerPagina();
    JZ.rutaActual = function () { return JZ.currentRoute.raw; };

    // ESTUDIO: Marca la opcion de navegacion correspondiente al documento actual.
    function marcarMenu() {
        const seccion = pantalla === 'inicio' ? '' : pantalla;
        const enlaces = document.querySelectorAll('.jz-nav__list a');
        for (const enlace of enlaces) {
            const activo = enlace.dataset.nav === seccion;
            if (activo) enlace.setAttribute('aria-current', 'page');
            else enlace.removeAttribute('aria-current');
            enlace.parentElement.classList.toggle('current-menu-item', activo);
        }
        if (pantalla === 'inicio') document.querySelector('.jz-header .jz-brand').setAttribute('aria-current','page');
    }

    // ESTUDIO: Selecciona la funcion que actualiza contenido variable de esta pagina.
    function contenidoVariable() {
        const paginas = JZ.pages;
        const ruta = JZ.currentRoute;
        switch (pantalla) {
            case 'inicio': return paginas.home(ruta);
            case 'cursos': return ficha ? paginas.curso(ruta) : paginas.cursos(ruta);
            case 'docentes': return ficha ? paginas.docente(ruta) : paginas.docentes(ruta);
            case 'comparar': return paginas.comparar(ruta);
            case 'buscar': return paginas.buscar(ruta);
            case 'publicar-resena': return paginas.publicar(ruta);
            case 'mis-resenas': return paginas.misResenas(ruta);
            case 'ingresar':
            case 'registrar':
                return {title: pantalla === 'ingresar' ? 'Iniciar sesion - JZING' : 'Crear cuenta - JZING',
                    html: document.getElementById('pantalla-' + pantalla).innerHTML};
            case 'moderacion': return paginas.moderacion(ruta);
            case 'accesibilidad': return paginas.accesibilidad(ruta);
            case 'acerca-demo': return paginas.demo(ruta);
            default: return paginas.notFound(ruta);
        }
    }

    function conectarControles() {
        UI.bindSearch(contenido);
        UI.bindFaq(contenido);
        UI.bindComparePage(contenido);
        UI.bindReviewForm(contenido);
        UI.renderCompare();
    }

    // ESTUDIO: innerHTML solo reemplaza el contenido que depende de datos o filtros.
    JZ.render = function () {
        const resultado = contenidoVariable();
        contenido.innerHTML = JZ.enlacesHTML(resultado.html);
        document.title = resultado.title;
        const formulario = contenido.querySelector('[data-formulario-registro], [data-formulario-acceso]');
        if (formulario) formulario.dataset.volver = JZ.currentRoute.params.get('volver') || '';
        conectarControles();
    };
    JZ.go = function (ruta, parametros) {
        location.href = JZ.enlace(JZ.hash(ruta, parametros));
    };

    // ESTUDIO: Enter y Buscar comparten el evento submit del formulario.
    document.addEventListener('submit', function (evento) {
        const formulario = evento.target.closest('[data-route-form]');
        if (!formulario) return;
        evento.preventDefault();
        const parametros = {};
        for (const [nombre, valor] of new FormData(formulario)) {
            const texto = String(valor).trim();
            if (texto !== '' && texto !== '0') parametros[nombre] = texto;
        }
        const ruta = formulario.dataset.routeForm;
        if (ruta === 'buscar' && !parametros.q) {
            formulario.querySelector('[name="q"]').focus();
            return;
        }
        let destino = JZ.enlace(JZ.hash(ruta, parametros));
        if (ruta.startsWith('docentes/') && formulario.querySelector('[name="rcurso"]')) destino += '#resenas';
        location.href = destino;
    });

    // ESTUDIO: Un enlace interno puede llevar directamente a una seccion concreta.
    document.addEventListener('click', function (evento) {
        const enlace = evento.target.closest('a[href]');
        if (!enlace || evento.defaultPrevented) return;
        const destino = enlace.getAttribute('href');
        if (enlace.dataset.scroll && !destino.includes('#')) {
            enlace.setAttribute('href', destino + '#' + enlace.dataset.scroll);
            return;
        }
        if (!destino.startsWith('#') || destino.startsWith('#/')) return;
        const elemento = document.getElementById(destino.slice(1));
        if (elemento) {
            evento.preventDefault();
            if (!elemento.hasAttribute('tabindex')) elemento.setAttribute('tabindex','-1');
            elemento.scrollIntoView();
            elemento.focus({preventScroll: true});
        }
    });

    // ESTUDIO: Convierte iconos del encabezado y conecta funciones de cada archivo JS.
    for (const icono of document.querySelectorAll('[data-icon]')) {
        icono.outerHTML = JZ.c.icon(icono.dataset.icon, icono.dataset.iconClass || '');
    }
    marcarMenu();
    UI.initNav();
    UI.initA11y();
    UI.initAssistant();
    UI.renderAccount();

    // Cada sección se genera una sola vez en el contenido principal.
    JZ.render();
    if (location.hash) {
        const elemento = document.getElementById(location.hash.slice(1));
        if (elemento) elemento.scrollIntoView();
    }
    // Recuperar estado local al volver con el boton Atras del navegador.
    window.addEventListener('pageshow', function (evento) { if (evento.persisted) location.reload(); });
    try {
        const aviso = sessionStorage.getItem('jzing:aviso');
        if (aviso) { sessionStorage.removeItem('jzing:aviso'); UI.toast(aviso, {type:'success'}); }
    } catch (error) {}
}());
