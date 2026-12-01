const DEF_FAQ = [
    { q: "Adakah produk DIN'O EMPIRE halal?", a: 'Ya. Semua produk diproses bersih mengikut piawaian ketat Halal di Kilang Kuala Ketil, Kedah.' },
    { q: 'Di mana saya boleh beli?', a: 'Terus di kedai dalam talian ini. Pos 24-48 jam ke seluruh Malaysia.' },
    { q: 'Apa itu Pek Kilang & Pek Keluarga?', a: 'Pek Kilang jimat 35% tanpa orang tengah. Pek Keluarga saiz besar dua kali ganda.' },
    { q: 'Boleh beli borong untuk perniagaan?', a: 'Boleh. Hubungi halaman Hubungi untuk harga borong — balasan dalam 3 hari bekerja.' }
];
export function KkFaq({ faq }) {
    const FAQ = (faq && faq.length) ? faq : DEF_FAQ;
    return (
        <section className="kc-sec kc-sec--grey" id="faq">
            <div className="kc-in">
                <p className="kc-lbl">Baik untuk tahu</p>
                <h2 className="kc-h2">Soalan yang sering ditanya</h2>
                <div style={{ marginTop: 15 }}>
                    {FAQ.map((f, i) => (
                        <details key={i} className="kc-faq-item"><summary>{f.q}</summary><p>{f.a}</p></details>
                    ))}
                </div>
            </div>
        </section>
    );
}
