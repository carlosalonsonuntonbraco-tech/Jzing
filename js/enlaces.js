(function () {
    'use strict';
    const JZ = window.JZ;
    // ESTUDIO: Separa el nombre de pantalla, el identificador y los filtros.
    JZ.leerRuta = function (ruta) {
        const texto = String(ruta).replace(/^#\/?/, '');
        const posicion = texto.indexOf('?');
        const camino = posicion === -1 ? texto : texto.slice(0, posicion);
        const consulta = posicion === -1 ? '' : texto.slice(posicion + 1);
        const partes = [];
        for (const parte of camino.split('/')) {
            if (parte) {
                try { partes.push(decodeURIComponent(parte)); }
                catch (error) { partes.push(parte); }
            }
        }
        return {path: partes, params: new URLSearchParams(consulta), raw: texto};
    };

    // Todas las secciones usan el mismo index.html.
    JZ.enlace = function (ruta) {
        if (!String(ruta).startsWith('#/')) return ruta;
        const datos = JZ.leerRuta(ruta);
        const pagina = datos.path[0] || 'inicio';
        const id = datos.path[1];
        if (pagina !== 'inicio') datos.params.set('pagina', pagina);
        if ((pagina === 'cursos' || pagina === 'docentes') && id) datos.params.set('id', id);
        const consulta = datos.params.toString();
        const ancla = pagina === 'inicio' && id ? '#' + encodeURIComponent(id) : '';
        return 'index.html' + (consulta ? '?' + consulta : '') + ancla;
    };

    // ESTUDIO: Convierte los enlaces de las plantillas reutilizadas de V2.
    // esc evita que los valores introducidos por el usuario se interpreten como HTML.
    JZ.enlacesHTML = function (html) {
        return html.replace(/(href|data-url)="(#\/[^"<>]*)"/g, function (todo, atributo, ruta) {
            return atributo + '="' + JZ.esc(JZ.enlace(ruta.replace(/&amp;/g, '&'))) + '"';
        });
    };

    // ESTUDIO: location.href abre la sección seleccionada en el index.
    JZ.navegar = function (ruta) { location.href = JZ.enlace('#/' + ruta); };
}());
