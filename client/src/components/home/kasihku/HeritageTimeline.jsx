/**
 * Heritage — "Sejak 2020" + timeline 7 era.
 */
export function HeritageTimeline({ timeline = [] }) {
    return (
        <section className="kk2-sec kk2-sec--white">
            <div className="kk2-in">
                <div className="kk2-since">
                    <p className="kk2-since__year"><span className="kk2-script">Sejak</span><b>2020</b></p>
                    <p className="kk2-since__count"><b>6 tahun</b> <span>menuju ke arah 10 tahun</span></p>
                </div>
                <p className="kk2-lbl">Sentiasa Bersamamu · Always In Our Life</p>
                <h2 className="kk2-h2">Akar kilang.<br />Peluang baharu.</h2>
                <p className="kk2-lede">Kilang yang sama, janji yang sama — kualiti tanpa kompromi.</p>
                <div className="kk2-tl2">
                    <h3 className="kk2-h2" style={{ fontSize: 'clamp(1.125rem,2vw,1.375rem)', margin: '36px 0 18px' }}>Perjalanan kami setakat ini</h3>
                    <ol className="kk2-tl2__eras">
                        {timeline.map((e, i) => (
                            <li key={i} className={i === 5 ? 'is-now' : (i === 6 ? 'is-future' : '')}>
                                <span className="kk2-tl2__yr">{e.yr}</span>
                                <p className="kk2-tl2__t">{e.t}</p>
                                <p className="kk2-tl2__b">{e.b}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
