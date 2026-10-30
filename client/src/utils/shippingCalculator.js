/**
 * Kalkulator Kos Penghantaran Pos DIN'O EMPIRE (Malaysia)
 * Menyokong 3 Kaedah Pengurusan Kos Pos:
 * 1. OWNER_TANGGUNG — 100% Pos Percuma (Pemilik tanggung sepenuhnya)
 * 2. BUYER_TANGGUNG — Kadar Penuh Zon (Pembeli tanggung sepenuhnya)
 * 3. KONGSI_SUBSIDI — Sama-sama Kongsi (Kos Pos Bersubsidi)
 *
 * Kadar Zon Asas:
 * - Kedah (Kilang / Setempat): RM 6.00 (Kadar Penuh) / RM 3.00 (Kongsi)
 * - Semenanjung Malaysia: RM 8.00 (Kadar Penuh) / RM 4.00 (Kongsi)
 * - Sabah, Sarawak & Labuan: RM 15.00 (Kadar Penuh) / RM 8.00 (Kongsi)
 */

/**
 * Hitung jumlah berat keseluruhan item dalam troli
 * @param {Array} cartItems - Senarai item dengan agirlik dan quantity
 * @returns {number} Jumlah berat dalam kg
 */
export const calculateTotalWeight = (cartItems = []) => {
    return cartItems.reduce((acc, item) => {
        const itemWeight = Number(item.agirlik || item.desi || 0.3);
        return acc + (itemWeight * (item.quantity || item.adet || 1));
    }, 0);
};

/**
 * Hitung kos pos berdasarkan model 3-Cara, jumlah belian, berat, dan pilihan Negeri
 * @param {Object} params
 * @param {number} params.cartTotal - Nilai keseluruhan troli (RM)
 * @param {number} params.totalWeight - Berat keseluruhan (kg)
 * @param {Object} params.settings - Tetapan sistem
 * @param {string} params.stateName - Nama Negeri di Malaysia
 * @returns {Object} { shippingFee, isFreeShipping, weightError, shippingModel, originalFee, subsidyAmount, shippingNote }
 */
export const calculateShippingFee = ({ cartTotal = 0, totalWeight = 0, settings = {}, stateName = '' }) => {
    let weightError = false;
    if (totalWeight > 100) {
        weightError = true;
    }

    const normalizedState = (stateName || '').toLowerCase().trim();
    const isKedah = normalizedState.includes('kedah');
    const isBorneo = normalizedState.includes('sabah') ||
                     normalizedState.includes('sarawak') ||
                     normalizedState.includes('labuan');

    // 1. Tentukan Kadar Penuh Asas Mengikut Zon
    let fullZoneFee = 8.00;
    if (isKedah) {
        fullZoneFee = Number(settings?.posKedah ?? 6.00);
    } else if (isBorneo) {
        fullZoneFee = Number(settings?.posBorneo ?? 15.00);
    } else {
        fullZoneFee = Number(settings?.posSemenanjung ?? settings?.kargoSabitUcret ?? 8.00);
    }

    // 2. Kenal pasti Model Penghantaran (kargoPolitikaTuru)
    // Nilai mungkin: 'OWNER_TANGGUNG', 'BUYER_TANGGUNG', 'KONGSI_SUBSIDI', atau legasi 'SABIT_UCRET', 'UCRETSIZ'
    let rawModel = (settings?.kargoPolitikaTuru || 'BUYER_TANGGUNG').toUpperCase();
    if (rawModel === 'UCRETSIZ') rawModel = 'OWNER_TANGGUNG';
    if (rawModel === 'SABIT_UCRET') rawModel = 'BUYER_TANGGUNG';

    const freeShippingLimit = Number(settings?.freeShippingMin ?? settings?.ucretsizKargoAltLimit ?? 100.00);

    let shippingFee = fullZoneFee;
    let isFreeShipping = false;
    let subsidyAmount = 0.00;
    let shippingNote = '';

    // ==========================================
    // CARA 1: OWNER TANGGUNG SEPENUHNYA (100% FREE SHIPPING)
    // ==========================================
    if (rawModel === 'OWNER_TANGGUNG') {
        shippingFee = 0.00;
        isFreeShipping = true;
        subsidyAmount = fullZoneFee;
        shippingNote = 'Penghantaran Percuma Ditanggung Kilang';
    }
    // ==========================================
    // CARA 3: SAMA-SAMA KONGSI (KOS POS BERSUBSIDI)
    // ==========================================
    else if (rawModel === 'KONGSI_SUBSIDI') {
        // Kadar flat subsidi pembeli
        let sharedBuyerRate = 4.00;
        if (isKedah) {
            sharedBuyerRate = Number(settings?.kongsiKadarKedah ?? 3.00);
        } else if (isBorneo) {
            sharedBuyerRate = Number(settings?.kongsiKadarBorneo ?? 8.00);
        } else {
            sharedBuyerRate = Number(settings?.kongsiKadarSemenanjung ?? 4.00);
        }

        // Semak jika layak pos percuma automatik (belian melebihi had minima)
        if (freeShippingLimit > 0 && cartTotal >= freeShippingLimit && !isBorneo) {
            shippingFee = 0.00;
            isFreeShipping = true;
            subsidyAmount = fullZoneFee;
            shippingNote = 'Tahniah! Pesanan anda layak Pos Percuma!';
        } else {
            shippingFee = Math.min(sharedBuyerRate, fullZoneFee);
            subsidyAmount = Math.max(0, fullZoneFee - shippingFee);
            shippingNote = `Diskaun Subsidi Pos dari Kilang: RM ${subsidyAmount.toFixed(2)}`;
        }
    }
    // ==========================================
    // CARA 2: BUYER TANGGUNG (KADAR PENUH MENGIKUT ZON)
    // ==========================================
    else {
        // Kelayakan pos percuma melebihi had belanja minima (Semenanjung & Kedah sahaja)
        if (freeShippingLimit > 0 && cartTotal >= freeShippingLimit && !isBorneo) {
            shippingFee = 0.00;
            isFreeShipping = true;
            subsidyAmount = fullZoneFee;
            shippingNote = 'Tahniah! Pesanan anda layak Pos Percuma!';
        } else {
            shippingFee = fullZoneFee;
            isFreeShipping = false;
            subsidyAmount = 0.00;
            shippingNote = isBorneo ? 'Kadar Kurier Borneo (Sabah & Sarawak)' : 'Kadar Pos Semenanjung Malaysia';
        }
    }

    return {
        shippingFee: Number(shippingFee.toFixed(2)),
        originalFee: Number(fullZoneFee.toFixed(2)),
        subsidyAmount: Number(subsidyAmount.toFixed(2)),
        isFreeShipping,
        shippingModel: rawModel,
        shippingNote,
        weightError
    };
};

/**
 * Mesej makluman kelayakan pos percuma
 * @param {Object} shippingInfo
 * @param {number} cartTotal
 * @param {Object} settings
 * @returns {string|null}
 */
export const getShippingMessage = (shippingInfo, cartTotal = 0, settings = {}) => {
    if (shippingInfo?.isFreeShipping) {
        return '✓ Tahniah! Anda menikmati Penghantaran Percuma!';
    }

    const rawModel = (settings?.kargoPolitikaTuru || 'BUYER_TANGGUNG').toUpperCase();
    if (rawModel === 'OWNER_TANGGUNG' || rawModel === 'UCRETSIZ') {
        return '✓ Penghantaran Percuma untuk semua pesanan hari ini!';
    }

    const freeLimit = Number(settings?.freeShippingMin ?? settings?.ucretsizKargoAltLimit ?? 100.00);
    if (freeLimit <= 0) return null;

    const diff = freeLimit - cartTotal;
    if (diff > 0) {
        return `Tambah lagi RM ${diff.toFixed(2)} untuk nikmati Penghantaran Percuma!`;
    }

    return null;
};
