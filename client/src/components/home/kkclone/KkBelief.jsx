export function KkBelief({ beliefText }) {
    return (
        <section className="kc-sec kc-sec--red kc-belief" id="kepercayaan">
            <div className="kc-in">
                <p className="kc-lbl">Kepercayaan Kami</p>
                <h2 className="kc-belief__title">Sentiasa Jadi</h2>
                <div className="kc-rot">
                    <span>dengan Mudah.</span>
                    <span>dengan Segar.</span>
                    <span>dengan Halal.</span>
                    <span>dengan Cepat.</span>
                    <span>&amp; Sentiasa Juara.</span>
                </div>
                <div className="kc-belief__copy">
                    <p>{beliefText || 'Tiada siapa lahir sebagai pakar. Kami buang teka-teki pembelian berkualiti — anda ambil pujian sahaja.'}</p>
                </div>
            </div>
        </section>
    );
}
