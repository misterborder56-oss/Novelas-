document.addEventListener("DOMContentLoaded", () => {

    /* ===== TEMA CLARO / OSCURO ===== */
    const temaBtn = document.getElementById("temaBtn");

    if (localStorage.getItem("tema") === "claro") {
        document.body.classList.add("claro");
    }

    temaBtn.addEventListener("click", () => {
        document.body.classList.toggle("claro");
        localStorage.setItem(
            "tema",
            document.body.classList.contains("claro") ? "claro" : "oscuro"
        );
    });

    /* ===== CAPÍTULOS ===== */
    const capitulos = document.querySelectorAll(".capitulo");
    const selector = document.getElementById("selectorCapitulos");
    const titulo = document.getElementById("tituloCapitulo");
    const siguienteBtn = document.getElementById("siguienteBtn");

    const textoReseña = document.getElementById("textoReseña");
    const estrellas = document.querySelectorAll(".estrellas span");
    const guardarReseña = document.getElementById("guardarReseña");

    const lista = document.getElementById("listaComentarios");
    const nuevo = document.getElementById("nuevoComentario");
    const publicar = document.getElementById("publicarComentario");

    let actual = "1";
    let puntuacion = 0;
    let bloqueado = false;

    /* ===== ÍNDICE AUTOMÁTICO ===== */
    capitulos.forEach(cap => {
        const opt = document.createElement("option");
        opt.value = cap.dataset.id;
        opt.textContent = cap.dataset.titulo;
        selector.appendChild(opt);
    });

    function ocultarTodo(){
        capitulos.forEach(c => c.style.display = "none");
    }

    function mostrarCapitulo(id){
        ocultarTodo();
        const cap = document.querySelector(`.capitulo[data-id="${id}"]`);
        if (!cap) return;

        cap.style.display = "block";
        titulo.textContent = cap.dataset.titulo;
        selector.value = id;
        actual = id;

        localStorage.setItem("ultimoCapitulo", id);
        cargarReseña(id);
        cargarComentarios(id);
    }

    mostrarCapitulo(localStorage.getItem("ultimoCapitulo") || "1");

    selector.addEventListener("change", () => {
        mostrarCapitulo(selector.value);
    });

    siguienteBtn.addEventListener("click", () => {
        let next = parseInt(actual) + 1;
        if (next <= capitulos.length) {
            mostrarCapitulo(next.toString());
        }
    });

    /* ===== RESEÑAS ===== */
    estrellas.forEach(e => {
        e.onclick = () => {
            if (bloqueado) return;
            puntuacion = e.dataset.star;
            marcar();
        };
    });

    function marcar(){
        estrellas.forEach(e =>
            e.classList.toggle("activa", e.dataset.star <= puntuacion)
        );
    }

    guardarReseña.onclick = () => {
        if (!textoReseña.value || puntuacion == 0) return;
        localStorage.setItem(
            "reseña_" + actual,
            JSON.stringify({ texto: textoReseña.value, estrellas: puntuacion })
        );
        bloquear();
    };

    function cargarReseña(id){
        const data = JSON.parse(localStorage.getItem("reseña_" + id));
        bloqueado = false;
        textoReseña.disabled = false;
        guardarReseña.disabled = false;
        guardarReseña.textContent = "Guardar reseña";
        textoReseña.value = "";
        puntuacion = 0;
        marcar();

        if (data){
            textoReseña.value = data.texto;
            puntuacion = data.estrellas;
            marcar();
            bloquear();
        }
    }

    function bloquear(){
        bloqueado = true;
        textoReseña.disabled = true;
        guardarReseña.disabled = true;
        guardarReseña.textContent = "🔒 Reseña guardada";
    }

    /* ===== COMENTARIOS ===== */
    function cargarComentarios(id){
        lista.innerHTML = "";
        const comentarios = JSON.parse(localStorage.getItem("comentarios_" + id)) || [];
        comentarios.forEach(t => {
            const d = document.createElement("div");
            d.className = "comentario";
            d.textContent = t;
            lista.appendChild(d);
        });
    }

    publicar.onclick = () => {
        if (!nuevo.value) return;
        const key = "comentarios_" + actual;
        const comentarios = JSON.parse(localStorage.getItem(key)) || [];
        comentarios.push(nuevo.value);
        localStorage.setItem(key, JSON.stringify(comentarios));
        nuevo.value = "";
        cargarComentarios(actual);
    };

});