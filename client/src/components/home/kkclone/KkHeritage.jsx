export function KkHeritage() {
    return (
        <section className="kc-sec kc-sec--white" id="perjalanan">
            <div className="kc-in">
                <p className="kc-lbl">Team di sebalik kegemaran anda</p>
                <h2 className="kc-h2">Sejak 2020. Akar Malaysia, peluang baharu.</h2>
                <p className="kc-sub">Kilang yang sama, janji yang sama. Sentiasa Bersamamu · Always in Our Life.</p>
                <div style={{ marginTop: 24, display: 'grid', gap: 12 }}>
                    {['2020 · Mula beroperasi di Kuala Ketil', '2022 · Pek Keluarga diperkenalkan', '2024 · Merch rasmi & kedai dalam talian'].map((t, i) => (
                        <div key={i} className="kc-art" style={{ flexDirection: 'row', justifyContent: 'flex-start', textAlign: 'left' }}><b>{t}</b></div>
                    ))}
                </div>
            </div>
        </section>
    );
}
