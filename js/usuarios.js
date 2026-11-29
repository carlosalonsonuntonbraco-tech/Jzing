(function () {
	'use strict';
	const JZ = window.JZ;
	const C = JZ.c;

	const UI = JZ.ui;
	// Cuenta de prueba local: no usar contraseñas reales.
	function buscarCuenta(correo) {
		return JZ.store.get().cuentas.find(function (cuenta) { return cuenta.correo === correo; });
	}
	function mostrarError(formulario, mensaje) {
		const error = formulario.querySelector('[role="alert"]');
		error.textContent = mensaje;
		error.hidden = false;
	}
	function aviso(mensaje) {
		try { sessionStorage.setItem('jzing:aviso', mensaje); } catch (error) {}
	}
	// ESTUDIO: Guarda la cuenta con id unico. Todos los registros nuevos son estudiantes.
	// El evento submit evita que el formulario mande informacion por internet.
	document.addEventListener('submit', function (evento) {
		const formulario = evento.target.closest('[data-formulario-registro], [data-formulario-acceso]');
		if (!formulario) return;
		evento.preventDefault();
		const boton = formulario.querySelector('button[type="submit"]');
		if (boton.disabled) return;
		boton.disabled = true;
		formulario.querySelector('[role="alert"]').hidden = true;
		const estado = JZ.store.get();
		const registro = formulario.hasAttribute('data-formulario-registro');
		const volver = formulario.dataset.volver || '';
		try {
			if (registro) {
				const nombre = formulario.querySelector('#nombre-registro').value.trim();
				const correo = formulario.querySelector('#correo-registro').value.trim().toLowerCase();
				const clave = formulario.querySelector('#clave-registro').value;
				const confirmacion = formulario.querySelector('#confirmar-registro').value;
				if (!nombre || !correo || clave.length < 8 || clave.length > 128) throw new Error('Completa los campos y usa una contraseña de al menos 8 caracteres.');
				if (clave !== confirmacion) throw new Error('Las contraseñas no coinciden.');
				if (buscarCuenta(correo) || correo === 'estudiante@jzing.test' || correo === 'moderador@jzing.test') throw new Error('Ese correo ya tiene una cuenta. Inicia sesion con ella.');
				const cuenta = {id: "usuario-" + Date.now(), nombre, correo, clave};
				estado.cuentas.push(cuenta);
				if (!JZ.store.save()) { estado.cuentas.pop(); throw new Error('No se pudo guardar la cuenta. Habilita el almacenamiento del navegador.'); }
				formulario.reset();
				aviso('Cuenta creada. Ya puedes iniciar sesion.');
				JZ.go('ingresar', volver ? {volver:volver} : {});
			} else {
				const correo = formulario.querySelector('#correo-acceso').value.trim().toLowerCase();
				const campoClave = formulario.querySelector('#clave-acceso');
				const clave = campoClave.value;
				let usuario = null;
				if (correo === 'estudiante@jzing.test' && clave === 'Jzing2026') usuario = JZ.USERS.estudiante;
				if (correo === 'moderador@jzing.test' && clave === 'Jzing2026') usuario = JZ.USERS.moderador;
				const cuenta = buscarCuenta(correo);
				if (cuenta && cuenta.clave === clave) usuario = {id:cuenta.id, name:cuenta.nombre, role:'estudiante'};
				campoClave.value = '';
				if (!usuario) { campoClave.focus(); throw new Error('Correo o contraseña incorrectos.'); }
				const anterior = estado.user;
				estado.user = usuario;
				if (!JZ.store.save()) { estado.user = anterior; throw new Error('No se pudo guardar la sesion en este navegador.'); }
				aviso('Iniciaste sesion como ' + usuario.name + '.');
				JZ.navegar(volver || (usuario.role === 'moderador' ? 'moderacion' : ''));
			}
		} catch (error) {
			mostrarError(formulario, error.message || 'No se pudo completar la operacion.');
		} finally { boton.disabled = false; }
	});
	// ESTUDIO: Conserva el destino original al alternar entre acceso y registro.
	document.addEventListener('click', function (evento) {
		const enlace = evento.target.closest('[data-enlace-registro], [data-enlace-acceso]');
		if (!enlace) return;
		const formulario = document.querySelector('[data-formulario-registro], [data-formulario-acceso]');
		if (formulario && formulario.dataset.volver) {
			evento.preventDefault();
			JZ.go(enlace.hasAttribute('data-enlace-registro') ? 'registrar' : 'ingresar', {volver:formulario.dataset.volver});
		}
	});
	// ESTUDIO: Detecta el cierre de sesion y el reinicio de los datos locales.
	document.addEventListener('click', function (ev) {
		const t = ev.target;
		if ( t.closest( '[data-logout]' ) ) {
			JZ.store.get().user = null;
			JZ.store.save();
			UI.renderAccount();
			try { sessionStorage.setItem('jzing:aviso', 'Cerraste sesion.'); } catch (error) {}
			JZ.navegar( '' );
		} else if ( t.closest( '[data-demo-reset]' ) ) {
			// eslint-disable-next-line no-alert
			if ( window.confirm( 'Reiniciar la demostracion? Se borran las cuentas registradas, la sesion, las reseñas creadas, marcas, reportes y el comparador de este navegador.' ) ) {
				JZ.reinicioDemo = true;
				JZ.store.reset();
				try { sessionStorage.removeItem('jzing:chat'); } catch (error) {}
				location.reload();
			}
		}
	} );

	/* Cuenta en la cabecera ---------------------------------------------------------------- */
	// ESTUDIO: Actualiza los controles de cuenta segun la sesion simulada.
	UI.renderAccount = () => {
		const u = JZ.user();
		const html = u
			? `<a class="jz-btn jz-btn--ghost jz-btn--sm" href="#/mis-resenas">${ C.icon( 'user' ) }<span>Mis reseñas</span></a>${ u.role === 'moderador' ? '<a class="jz-btn jz-btn--ghost jz-btn--sm" href="#/moderacion"><span>Moderacion</span></a>' : '' }<button type="button" class="jz-btn jz-btn--tertiary jz-btn--sm" data-logout>${ C.icon( 'logout' ) }<span>Salir</span></button>`
			: '<a class="jz-btn jz-btn--secondary jz-btn--sm" href="#/ingresar">Iniciar sesion</a><a class="jz-btn jz-btn--primary jz-btn--sm" href="#/registrar">Crear cuenta</a>';
		document.querySelectorAll( '[data-account]' ).forEach( ( el ) => ( el.innerHTML = JZ.enlacesHTML( html ) ) );
		if ( UI.checkFit ) {
			requestAnimationFrame( UI.checkFit );
		}
	};


}());
