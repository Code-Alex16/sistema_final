import "./PerfilPage.css";

export default function PerfilPage() {
    const usuario = {
        nombre: "Administrador",
        usuario: "admin.msp",
        correo: "admin@msp.gob.ec",
        rol: "Administrador del sistema",
        area: "Gestión de pantallas",
        ultimoAcceso: "23/03/2026 16:20",
    };

    return (
        <section className="perfil-page">
            <header className="perfil-page__header">
                <h1>Perfil</h1>
                <p>Información del usuario actualmente logeado.</p>
            </header>

            <div className="perfil-page__card">
                <div className="perfil-page__avatar-block">
                    <div className="perfil-page__avatar">
                        <div className="perfil-page__avatar-inner" />
                    </div>

                    <div>
                        <h2>{usuario.nombre}</h2>
                        <p>{usuario.rol}</p>
                    </div>
                </div>

                <div className="perfil-page__grid">
                    <div className="perfil-page__field">
                        <span>Nombre</span>
                        <div>{usuario.nombre}</div>
                    </div>

                    <div className="perfil-page__field">
                        <span>Usuario</span>
                        <div>{usuario.usuario}</div>
                    </div>

                    <div className="perfil-page__field">
                        <span>Correo</span>
                        <div>{usuario.correo}</div>
                    </div>

                    <div className="perfil-page__field">
                        <span>Rol</span>
                        <div>{usuario.rol}</div>
                    </div>

                    <div className="perfil-page__field">
                        <span>Área</span>
                        <div>{usuario.area}</div>
                    </div>

                    <div className="perfil-page__field">
                        <span>Último acceso</span>
                        <div>{usuario.ultimoAcceso}</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
