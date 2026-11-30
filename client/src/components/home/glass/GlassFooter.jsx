import { Link } from 'react-router-dom';

/**
 * Glass footer — ringkas, center, border atas.
 */
export function GlassFooter() {
    return (
        <footer className="gl-footer">
            <div className="fb">🦖 DIN'O EMPIRE</div>
            <div>Sentiasa Bersamamu · Always In Our Life · Sejak 2020</div>
            <div style={{ marginTop: 8 }}>Kilang Kuala Ketil, Kedah · Pos 24-48 Jam Seluruh Malaysia</div>
            <div style={{ marginTop: 14, display: 'flex', gap: 18, justifyContent: 'center' }}>
                <Link to="/kedai" style={{ color: 'var(--gl-accent)' }}>Kedai</Link>
                <Link to="/tentang" style={{ color: 'var(--gl-accent)' }}>Tentang Kami</Link>
                <Link to="/hubungi" style={{ color: 'var(--gl-accent)' }}>Hubungi</Link>
            </div>
        </footer>
    );
}
