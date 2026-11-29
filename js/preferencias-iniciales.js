(function () {
    const raiz = document.documentElement;
    raiz.classList.remove('no-js');
    raiz.classList.add('js');
    try {
        const preferencias = JSON.parse(localStorage.getItem('jzing:a11y') || '{}');
        const claves = ['theme','tint','scale','tracking','leading','font','motion','links'];
        for (const clave of claves) {
            if (preferencias[clave]) raiz.setAttribute('data-' + clave, String(preferencias[clave]));
        }
    } catch (error) {}
}());
