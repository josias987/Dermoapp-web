import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { assetPath } from '../lib/sitePaths';

export function LoginPage() {
  const { authenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && authenticated) return <Navigate to="/admin" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="auth-screen">
    <div className="auth-decoration auth-decoration-one" aria-hidden="true" />
    <div className="auth-decoration auth-decoration-two" aria-hidden="true" />
    <Link className="auth-back" to="/"><ArrowLeft size={17} /> Volver al sitio</Link>
    <div className="auth-layout">
      <section className="auth-story">
        <div className="auth-story-brand"><img src={assetPath('/assets/logo-dermoapp.png')} alt="" /><span>Dermo<span>App</span></span></div>
        <p className="auth-overline">GESTIÓN DEL CONTENIDO</p>
        <h1>La historia de DermoApp, siempre al día.</h1>
        <p>Actualiza la información, las capturas y el video de presentación desde un mismo espacio.</p>
        <div className="auth-preview"><img src={assetPath('/assets/catalogo-cliente.png')} alt="Vista de la página informativa de DermoApp" /><span className="auth-preview-tag"><span /> Vista pública</span></div>
      </section>
      <section className="auth-card" aria-labelledby="login-title">
        <div className="auth-lock-icon"><LockKeyhole size={20} /></div>
        <p className="auth-overline">ACCESO DE ADMINISTRACIÓN</p>
        <h2 id="login-title">Bienvenido</h2>
        <p className="auth-card-lead">Ingresa con la cuenta administradora para continuar.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Correo electrónico</label>
          <div className="auth-input-wrap"><Mail size={17} /><input id="admin-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" placeholder="admin@dominio.com" required /></div>
          <label htmlFor="admin-password">Contraseña</label>
          <div className="auth-input-wrap"><KeyRound size={17} /><input id="admin-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Tu contraseña" required /><button type="button" className="password-visibility" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting || loading}>{submitting ? 'Validando acceso…' : <>Entrar al panel <ArrowRight size={17} /></>}</button>
        </form>
        <div className="auth-assurance"><ShieldCheck size={15} /><span>Sesión privada y protegida</span></div>
      </section>
    </div>
    <footer className="auth-footer">DERMOAPP · SITIO INFORMATIVO</footer>
  </main>;
}
