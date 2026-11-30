/**
 * Belief — klon v5-belief: latar merah, split dua lajur (kiri: label+judul+rot,
 * kanan: lead + copy + butang ghost), pad 144px.
 */
export function BeliefSection({ beliefText }) {
    return (
        <section className="kk2-belief">
            <div className="kk2-in kk2-split kk2-split--wide">
                <div>
                    <p className="kk2-lbl">Kepercayaan Kami</p>
                    <h2 className="kk2-belief__title">Sentiasa Jadi</h2>
                    <div className="kk2-rot">
                        <span>dengan Mudah.</span>
                        <span>dengan Segar.</span>
                        <span>dengan Halal.</span>
                        <span>dengan Cepat.</span>
                        <span>& Sentiasa Juara.</span>
                    </div>
                </div>
                <div className="kk2-belief__copy kk2-reveal is-in">
                    <p className="kk2-belief__lead">Tiada siapa lahir sebagai pakar.</p>
                    <p>{beliefText || "Kami buang teka-teki pembelian berkualiti — anda ambil pujian sahaja."}</p>
                    <a href="#terlaris" className="kk2-btn kk2-btn--ghost">Cari Kegemaran Anda</a>
                </div>
            </div>
        </section>
    );
}
