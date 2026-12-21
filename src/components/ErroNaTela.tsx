import { Component, type ReactNode } from "react";

/** Se alguma tela quebrar, mostra o erro (em vez da janela branca) e um botão para recomeçar do início. */
export default class ErroNaTela extends Component<{ children: ReactNode }, { erro: Error | null }> {
  state = { erro: null as Error | null };
  static getDerivedStateFromError(erro: Error) { return { erro }; }
  componentDidCatch(erro: Error, info: { componentStack?: string | null }) { console.error("Prumo: erro na tela", erro, info.componentStack); }
  render() {
    const { erro } = this.state;
    if (!erro) return this.props.children;
    return (
      <div style={{ padding: 32, fontFamily: "system-ui, sans-serif", color: "#1b1e24", maxWidth: 900 }}>
        <h1 style={{ fontSize: 22, marginBottom: 8 }}>O Prumo encontrou um erro nesta tela.</h1>
        <p style={{ fontSize: 14, marginBottom: 16 }}>Tire um print desta tela e mande para o Claude.</p>
        <pre style={{ whiteSpace: "pre-wrap", background: "#f3f1ec", padding: 16, borderRadius: 8, fontSize: 12.5 }}>{String(erro?.stack || erro)}</pre>
        <button style={{ marginTop: 16, padding: "8px 16px", borderRadius: 6, border: "1px solid #b8975e", background: "#fff8dc", cursor: "pointer" }}
          onClick={() => { try { sessionStorage.clear(); } catch { /* */ } location.hash = ""; location.reload(); }}>
          Recomeçar na tela inicial
        </button>
      </div>
    );
  }
}
