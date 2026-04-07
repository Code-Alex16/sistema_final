import "../pages/login.css";

function AuthLayout({ children }) {
  const logosrc = '/logos/MSP.png'
  return (
    <div className="login-page">
      <div className="login-page__overlay" />

      <div className="login-container">
        <section className="login-brand">
          <img
            src={logosrc}
            alt="Ministerio de Salud Pública"
            className="login-logo"
          />

          <div className="login-copy">
            <h1>
              Sistema
              <br />
              Administrativo
            </h1>
            <p>Gestión de pantallas</p>
          </div>
        </section>

        <section className="login-panel">
          {children}
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;