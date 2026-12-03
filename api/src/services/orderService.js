import { config } from '../config.js';
import prisma from '../prisma.js';
import { PaymentService } from './paymentService.js';

function clientError(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
}

export function generateOrderNumber() {
    let value = '';
    while (value.length < 10) {
        for (const byte of crypto.getRandomValues(new Uint8Array(16))) {
            for (const hex of byte.toString(16).padStart(2, '0')) {
                if (value.length < 10 && (value.length === 0 ? /[1-9]/ : /[0-9]/).test(hex)) {
                    value += hex;
                }
            }
        }
    }
    return value;
}

async function awardPoints(db, eposta, amount, orderNumber) {
    if (!eposta || amount <= 0) return;
    const points = Math.floor(amount);
    if (points <= 0) return;
    const client = db || prisma;

    try {
        await client.points.upsert({
            where: { eposta },
            update: {
                baki: { increment: points },
                jumlahDiperoleh: { increment: points }
            },
            create: {
                eposta,
                baki: points,
                jumlahDiperoleh: points
            }
        });

        await client.pointsLog.create({
            data: {
                eposta,
                jumlah: points,
                jenis: 'DAPAT',
                nota: `Order ${orderNumber}`,
                rujukan: orderNumber
            }
        });

        await client.siparis.updateMany({
            where: { siparisNumarasi: orderNumber },
            data: { pointsEarned: points }
        });
    } catch (err) {
        console.error('[Points] Failed to award points:', err.message);
    }
}


export class OrderService {
    constructor(orderRepository, productService, paymentService, emailService) {
        this.orderRepository = orderRepository;
        this.productService = productService;
        this.paymentService = paymentService;
        this.emailService = emailService;
    }

    async getAllOrdersForAdmin() {
        return this.orderRepository.findAllForAdmin();
    }

    /**
     * Padam pesanan secara kekal (admin sahaja).
     * Padam rekod berkaitan (kalemler, sejarah) dahulu elak ralat foreign key.
     */
    async adminDeleteOrder(id) {
        const existing = await this.orderRepository.getOrderById(id);
        if (!existing) throw new Error('Pesanan tidak dijumpai.');
        return this.orderRepository.hardDeleteOrder(id);
    }

    async getOrderByIdWithDetails(id) {
        return this.orderRepository.getOrderByIdWithDetails(id);
    }

    async updateOrder(id, data) {
        const existing = await this.orderRepository.getOrderById(id);
        if (!existing) throw new Error('Pesanan tidak dijumpai.');

        if (data.durum && data.durum !== existing.durum) {
            try {
                await this.orderRepository.createOrderHistory({
                    siparisId: id,
                    eskiDurum: existing.durum,
                    yeniDurum: data.durum,
                    not: data.not || 'Status dikemaskini',
                    islemYapan: 'ADMIN'
                });
            } catch (err) {
                console.warn('[AuditHistory] Failed to log order status history:', err.message);
            }
        }

        const updatePayload = {};
        if (data.durum !== undefined) updatePayload.durum = data.durum;
        if (data.odemeDurumu !== undefined) updatePayload.odemeDurumu = data.odemeDurumu;
        if (data.kargoTakipNo !== undefined) updatePayload.kargoTakipNo = data.kargoTakipNo;
        if (data.kargoFirmasi !== undefined) updatePayload.kargoFirmasi = data.kargoFirmasi;
        if (data.faturaDurumu !== undefined) updatePayload.faturaDurumu = data.faturaDurumu;
        if (data.faturaNo !== undefined) updatePayload.faturaNo = data.faturaNo;

        return this.orderRepository.updateOrderDetails(id, updatePayload);
    }

    async processCheckout(checkoutData, { sessionEmail = null } = {}) {
        const { items, guestInfo: customerInfo, pointsToRedeem = 0, couponCode } = checkoutData;
        const db = this.orderRepository?.prisma || prisma;

        let subTotal = 0;
        let totalWeight = 0;
        const indexItems = [];

        // Validate box bundle discount if requested
        let boxSubtotal = 0;
        const resolvedProducts = new Map();
        for (const item of items) {
            const product = await this.productService.getProductById(item.id);
            if (!product || product.aktif === false) {
                throw clientError('Produk tidak lagi dijual.');
            }
            resolvedProducts.set(item.id, product);
            if (item.boxDiscountPercent) {
                const catalogPrice = Number(product.indirimliFiyat || product.fiyat);
                boxSubtotal += catalogPrice * Number(item.quantity || 1);
            }
        }

        let eligibleBoxDiscount = 0;
        if (boxSubtotal >= 150) eligibleBoxDiscount = 15;
        else if (boxSubtotal >= 100) eligibleBoxDiscount = 10;
        else if (boxSubtotal >= 50) eligibleBoxDiscount = 5;

        const quantityByProduct = new Map();
        for (const item of items) {
            const product = resolvedProducts.get(item.id);

            const requested = (quantityByProduct.get(product.id) || 0) + item.quantity;
            quantityByProduct.set(product.id, requested);
            if (requested > Number(product.stokAdedi || 0)) {
                throw clientError(`${product.ad} stok tidak mencukupi.`);
            }

            const catalogPrice = Number(product.indirimliFiyat || product.fiyat);
            let unitPrice = catalogPrice;
            if (item.boxDiscountPercent && eligibleBoxDiscount > 0) {
                const appliedDiscount = Math.min(Number(item.boxDiscountPercent), eligibleBoxDiscount);
                unitPrice = Number((catalogPrice * (1 - appliedDiscount / 100)).toFixed(2));
            }

            const productColors = Array.isArray(product.renkSecenekleri)
                ? product.renkSecenekleri.filter(Boolean)
                : [];
            let selectedColor = typeof item.selectedColor === 'string' ? item.selectedColor.trim() : '';
            if (selectedColor === 'Standard' && !productColors.includes('Standard')) {
                selectedColor = '';
            }

            if (productColors.length > 0 && !selectedColor) {
                selectedColor = productColors[0];
            }

            if (productColors.length > 0 && selectedColor && !productColors.includes(selectedColor)) {
                throw clientError(`Warna untuk ${product.ad} tidak sah.`);
            }

            const finalColorName = selectedColor || 'Standard';

            subTotal += unitPrice * item.quantity;
            totalWeight += Number(product.agirlik || 1) * item.quantity;

            indexItems.push({
                urunId: product.id,
                secilenRenk: finalColorName,
                adet: item.quantity,
                iadeyeUygunMuSnapshot: product.iadeImkaniVar !== false,
                fiyat: unitPrice,
                urunAdSnapshot: product.ad,
                urunFiyatSnapshot: unitPrice,
                toplamFiyat: unitPrice * item.quantity
            });
        }

        if (totalWeight > 100) {
            throw clientError('Berat melebihi had 100kg. Sila hubungi kami.');
        }

        let settings = await db.sistemAyarlari.findUnique({ where: { id: 'global-settings' } }).catch(() => null);
        const state = (customerInfo.city || '').toLowerCase().trim();
        const isKedah = state.includes('kedah');
        const isBorneo = state.includes('sabah') || state.includes('sarawak') || state.includes('labuan');

        // Baca model penghantaran & kadar kongsi dari kargoFiyatListesi (diset melalui dashboard admin).
        let shippingModel = (settings?.kargoPolitikaTuru || 'BUYER_TANGGUNG').toUpperCase();
        if (shippingModel === 'UCRETSIZ') shippingModel = 'OWNER_TANGGUNG';
        if (shippingModel === 'SABIT_UCRET') shippingModel = 'BUYER_TANGGUNG';

        let kongsiKadar = { kadarKedah: 3.00, kadarSemenanjung: 4.00, kadarBorneo: 8.00 };
        try {
            const parsedList = typeof settings?.kargoFiyatListesi === 'string'
                ? JSON.parse(settings.kargoFiyatListesi || '{}')
                : (settings?.kargoFiyatListesi || {});
            if (parsedList?.kongsi && typeof parsedList.kongsi === 'object') {
                kongsiKadar = { ...kongsiKadar, ...parsedList.kongsi };
            }
        } catch { /* abaikan JSON rosak */ }

        let shippingFee = Number(settings?.posSemenanjung ?? settings?.kargoSabitUcret ?? 8.00);
        if (isKedah) shippingFee = Number(settings?.posKedah ?? 6.00);
        else if (isBorneo) shippingFee = Number(settings?.posBorneo ?? 15.00);

        const fullZoneFee = shippingFee;
        const freeShippingLimit = Number(settings?.freeShippingMin ?? settings?.ucretsizKargoAltLimit ?? 100.00);

        // Model penghantaran (sepadan dengan client/src/utils/shippingCalculator.js):
        // OWNER_TANGGUNG — kilang tanggung 100% kos pos
        // KONGSI_SUBSIDI — pembeli bayar kadar subsidi (flat mengikut zon)
        // BUYER_TANGGUNG (lalai) — pembeli bayar kadar penuh zon
        if (shippingModel === 'OWNER_TANGGUNG') {
            shippingFee = 0.00;
        } else if (shippingModel === 'KONGSI_SUBSIDI') {
            const sharedBuyerRate = isKedah ? Number(kongsiKadar.kadarKedah ?? 3.00)
                : isBorneo ? Number(kongsiKadar.kadarBorneo ?? 8.00)
                : Number(kongsiKadar.kadarSemenanjung ?? 4.00);
            const layakPosPercuma = freeShippingLimit > 0 && subTotal >= freeShippingLimit && !isBorneo;
            shippingFee = layakPosPercuma ? 0.00 : Math.min(sharedBuyerRate, fullZoneFee);
        } else {
            // BUYER_TANGGUNG: pos percuma melebihi had (Semenanjung & Kedah sahaja)
            if (freeShippingLimit > 0 && subTotal >= freeShippingLimit && !isBorneo) shippingFee = 0.00;
        }

        let couponDiscount = 0;
        if (couponCode && typeof couponCode === 'string') {
            const cleanCode = couponCode.trim().toUpperCase();
            // Baca kupon yang ditadbir melalui dashboard (kargoFiyatListesi.coupons) dahulu;
            // fallback senarai statik hanya untuk keserasian lama.
            let dynamicCoupons = [];
            try {
                const parsedList = typeof settings?.kargoFiyatListesi === 'string'
                    ? JSON.parse(settings.kargoFiyatListesi || '{}')
                    : (settings?.kargoFiyatListesi || {});
                if (Array.isArray(parsedList?.coupons)) dynamicCoupons = parsedList.coupons;
            } catch { /* abaikan JSON rosak */ }
            const matched = dynamicCoupons.find(cp => cp?.code && cp.code.toUpperCase() === cleanCode && cp.aktif !== false);
            let pct = matched ? Number(matched.percent || 0) : 0;
            pct = Math.min(Math.max(pct, 0), 90); // cap: ralat tetapan admin tidak boleh beri 100%+
            if (pct <= 0) {
                const legacyCoupons = { 'TIKTOK10': 10, 'WELCOME10': 10, 'DINO10': 10, 'KILANG15': 15 };
                pct = legacyCoupons[cleanCode] || 0;
            }
            if (pct > 0) {
                couponDiscount = Number(((subTotal * pct) / 100).toFixed(2));
            }
        }

        shippingFee = Number(shippingFee.toFixed(2));
        let toplamTutar = Math.max(0, subTotal - couponDiscount + shippingFee);

        let pointsUsed = 0;
        // Tebusan mata hanya untuk pemilik akaun yang log masuk — email sesi mesti
        // sepadan dengan email checkout, jika tidak sesiapa boleh bakar mata orang lain.
        const ownsPoints = sessionEmail && customerInfo.email
            && sessionEmail.toLowerCase() === customerInfo.email.toLowerCase();
        if (pointsToRedeem > 0 && ownsPoints) {
            const pts = await db.points.findUnique({ where: { eposta: customerInfo.email.toLowerCase() } });
            if (pts && pts.baki >= pointsToRedeem) {
                pointsUsed = Math.min(pointsToRedeem, Math.floor(toplamTutar));
                toplamTutar = Math.max(0, toplamTutar - pointsUsed);
            }
        }

        const { isCorporate, companyName, taxOffice, taxNumber } = checkoutData.invoiceInfo || {};

        const siparisNumarasi = generateOrderNumber();

        const fullNameParts = customerInfo.name.trim().split(' ');
        const soyad = fullNameParts.length > 1 ? fullNameParts.pop() : '';
        const ad = fullNameParts.join(' ');

        let rawPhone = customerInfo.phone.replace(/\D/g, '');
        if (rawPhone.startsWith('0060')) rawPhone = rawPhone.substring(4);
        else if (rawPhone.startsWith('60')) rawPhone = rawPhone.substring(2);
        else if (rawPhone.startsWith('0')) rawPhone = rawPhone.substring(1);
        rawPhone = '+60' + rawPhone;

        const ulke = 'Malaysia';
        const takipTokeni = crypto.randomUUID();

        const orderData = {
            toplamTutar,
            kargoUcreti: shippingFee,
            durum: 'BEKLEMEDE',
            siparisNumarasi: siparisNumarasi,
            takipTokeni: takipTokeni,
            ad: ad || customerInfo.name,
            soyad: soyad,
            eposta: customerInfo.email,
            telefon: rawPhone,
            adres: customerInfo.address,
            sehir: customerInfo.city,
            ilce: customerInfo.district,
            postaKodu: customerInfo.zipCode,
            ulke: ulke,
            kurumsalMi: !!isCorporate,
            sirketAdi: companyName || null,
            vergiDairesi: taxOffice || null,
            vergiNumarasi: taxNumber || null,
            pointsEarned: -pointsUsed,
            kalemler: { create: indexItems }
        };

        const siparis = await this.orderRepository.createOrder(orderData);

        return {
            status: 'pending_payment',
            orderId: siparis.id,
            orderNumber: siparis.siparisNumarasi,
            total: siparis.toplamTutar,
            pointsUsed,
            message: 'Pesanan berjaya dicipta, menunggu pembayaran'
        };
    }

    async initiatePayment(orderId, cardInfo = {}, buyerInfo = {}) {
        const siparis = await this.orderRepository.getOrderById(orderId);

        if (!siparis) throw new Error('Pesanan tidak dijumpai.');
        if (siparis.durum !== 'BEKLEMEDE') throw new Error('Pesanan ini tidak layak untuk pembayaran.');

        try {
            const buyer = {
                name: siparis.ad,
                surname: siparis.soyad,
                ad: siparis.ad,
                soyad: siparis.soyad,
                fullName: `${siparis.ad || ''} ${siparis.soyad || ''}`.trim() || buyerInfo?.fullName || 'Pelanggan',
                email: siparis.eposta || buyerInfo?.email,
                eposta: siparis.eposta || buyerInfo?.email,
                phone: siparis.telefon || buyerInfo?.phone,
                telefon: siparis.telefon || buyerInfo?.phone,
                cardNumber: cardInfo?.cardNumber,
                cardExpMonth: cardInfo?.cardExpMonth,
                cardExpYear: cardInfo?.cardExpYear,
                cardCvc: cardInfo?.cardCvc,
                cardHolderName: cardInfo?.cardHolderName,
                ip: buyerInfo?.ip || '127.0.0.1'
            };

            const paymentResult = await this.paymentService.startPaymentProcess(siparis, siparis.kalemler || [], buyer);

            if (paymentResult.status !== 'success') {
                return {
                    status: 'failure',
                    errorMessage: paymentResult.errorMessage || 'Pembayaran gagal dimulakan.'
                };
            }

            const tokenValue = paymentResult.dekontId || paymentResult.paymentId;
            if (tokenValue) {
                await this.orderRepository.updatePaymentToken(siparis.id, tokenValue);
            }

            return {
                status: 'success',
                ucdHtml: paymentResult.ucdHtml,
                paymentUrl: paymentResult.paymentUrl,
                billCode: paymentResult.billCode,
                orderId: siparis.id
            };
        } catch (error) {
            console.error('[Payment Strategy] Error initiating payment:', error);
            return { status: 'failure', errorMessage: error.message || 'Pembayaran gagal dimulakan.' };
        }
    }

    async initiateParamPayment(orderId, cardInfo, buyerInfo) {
        return this.initiatePayment(orderId, cardInfo, buyerInfo);
    }

    async completePayment(callbackData, provider) {
        const result = await this.paymentService.verifyCallback(callbackData, provider);

        if (result.status !== 'success') {
            return {
                status: 'failure',
                errorMessage: result.errorMessage || 'Payment verification failed.',
                orderNumber: result.siparisNumarasi
            };
        }

        const siparis = await this.orderRepository.getOrderByNumber(result.siparisNumarasi);
        if (!siparis) throw new Error('Order not found for the given payment.');

        const odemeId = PaymentService.paymentReference(provider, result.paymentId);
        const paid = {
            status: 'success',
            orderId: siparis.id,
            orderNumber: siparis.siparisNumarasi,
            trackingToken: siparis.takipTokeni
        };

        const alreadyRecorded = (order) => (order.odemeDurumu === 'SUCCESS'
            ? paid
            : { status: 'failure', errorMessage: 'Order was cancelled.', orderNumber: siparis.siparisNumarasi, final: true });
        if (siparis.odemeId === odemeId) return alreadyRecorded(siparis);

        const rejectWithRefund = async (errorMessage) => {
            console.error('[Payment] %s Order: %s, payment: %s', errorMessage, siparis.siparisNumarasi, odemeId);
            await this._refundUnappliedPayment(odemeId, result.amount ?? siparis.toplamTutar, errorMessage);
            return { status: 'failure', errorMessage, orderNumber: siparis.siparisNumarasi, final: true };
        };

        if (siparis.durum !== 'BEKLEMEDE' || siparis.odemeDurumu === 'SUCCESS') {
            return rejectWithRefund('Order is no longer awaiting payment.');
        }

        if (!result.amountBoundAtInit) {
            const amount = Number(result.amount);
            if (!Number.isFinite(amount) || amount + 0.005 < Number(siparis.toplamTutar)) {
                return rejectWithRefund('Paid amount does not match the order total.');
            }
        }

        const db = this.orderRepository?.prisma || prisma;
        const epostaLc = (siparis.eposta || '').toLowerCase();

        // Tebusan points ditolak secara ATOMIK sebelum order ditanda dibayar —
        // beberapa checkout selari tidak boleh double-spend baki yang sama.
        if (siparis.pointsEarned < 0) {
            const needed = Math.abs(siparis.pointsEarned);
            const held = await db.points.updateMany({
                where: { eposta: epostaLc, baki: { gte: needed } },
                data: { baki: { decrement: needed }, jumlahDigunakan: { increment: needed } }
            });
            if (held.count !== 1) {
                return await rejectWithRefund('Baki points tidak mencukupi untuk pengesahan pesanan ini.');
            }
            await db.pointsLog.create({
                data: { eposta: epostaLc, jumlah: -needed, jenis: 'GUNA', nota: siparis.siparisNumarasi }
            }).catch(() => {});
        }

        const claimed = await this.orderRepository.markOrderPaid(siparis.id, odemeId);
        if (!claimed) {
            const current = await this.orderRepository.getOrderById(siparis.id);
            if (current?.odemeId === odemeId) return alreadyRecorded(current);
            return rejectWithRefund('Order is no longer awaiting payment.');
        }

        await this.orderRepository.adjustStock(siparis.kalemler, -1);

        await awardPoints(db, epostaLc, Number(siparis.toplamTutar), siparis.siparisNumarasi);

        const freshOrder = await this.orderRepository.getOrderById(siparis.id);
        if (freshOrder) {
            await this.emailService.sendOrderConfirmation(freshOrder.eposta, freshOrder.ad, {
                id: freshOrder.id,
                orderNumber: freshOrder.siparisNumarasi,
                trackingToken: freshOrder.takipTokeni,
                total: freshOrder.toplamTutar,
                items: freshOrder.kalemler
            });
            await this.emailService.sendSellerNewOrderNotification(freshOrder);
        }

        return paid;
    }

    async _refundUnappliedPayment(odemeId, amount, reason) {
        try {
            await this.paymentService.cancelPayment(odemeId, reason, Number(amount));
        } catch (error) {
            console.error('[Payment Refund Failed] Manual refund needed for %s:', odemeId, error);
        }
    }

    async cancelOrder(token, reason) {
        const order = await this.orderRepository.getOrderByTrackingToken(token);
        if (!order) throw new Error('Order not found.');
        if (order.durum === 'IPTAL_EDILDI') throw new Error('Order is already canceled.');
        if (['KARGOLANDI', 'TESLIM_EDILDI', 'TAMAMLANDI'].includes(order.durum)) {
            throw new Error('Shipped or completed orders cannot be canceled.');
        }

        const hasNonReturnableItems = Array.isArray(order.kalemler)
            && order.kalemler.some((line) => line.iadeyeUygunMuSnapshot === false || line.urun?.iadeImkaniVar === false);
        if (hasNonReturnableItems) {
            throw new Error('This order contains non-returnable items and cannot be canceled.');
        }

        let refundStatus = 'NONE';
        if (order.odemeDurumu === 'SUCCESS') {
            if (!order.odemeId) throw new Error('Payment reference missing.');
            try {
                await this.paymentService.cancelPayment(order.odemeId, reason, Number(order.toplamTutar));
                refundStatus = 'SUCCESS';
            } catch (error) {
                // Provider tiada refund automatik (cth. ToyyibPay) — pesanan tetap
                // dibatalkan; balik tunai diproses manual oleh admin.
                refundStatus = 'MANUAL';
            }
        }

        await this.orderRepository.cancelOrder(order.id, { refunded: refundStatus === 'SUCCESS' });
        if (order.odemeDurumu === 'SUCCESS') {
            await this.orderRepository.adjustStock(order.kalemler, 1);
        }

        // Pulangkan points yang telah ditolak semasa pengesahan bayaran
        if (order.odemeDurumu === 'SUCCESS' && order.pointsEarned < 0 && order.eposta) {
            const db = this.orderRepository?.prisma || prisma;
            const amt = Math.abs(order.pointsEarned);
            const epostaLc = order.eposta.toLowerCase();
            await db.points.updateMany({
                where: { eposta: epostaLc },
                data: { baki: { increment: amt }, jumlahDigunakan: { decrement: amt } }
            }).catch(() => {});
        }

        if (order.eposta) {
            await this.emailService.sendCancellationNotification(order.eposta, order.ad, {
                orderNumber: order.siparisNumarasi,
                refundStatus,
                trackingToken: token
            });
        }

        return { status: 'success', message: 'Order successfully canceled.' };
    }

    async getOrderByTrackingToken(token) {
        return this.orderRepository.getOrderByTrackingToken(token);
    }

    async findOrderByQuery(query) {
        return this.orderRepository.findOrderByQuery(query);
    }

    /** Pesanan milik pelanggan (dashboard akaun) — ringkas tetapi lengkap untuk paparan + resit. */
    async findOrdersByEmail(eposta) {
        const db = this.orderRepository?.prisma || prisma;
        const list = await db.siparis.findMany({
            where: { eposta: (eposta || '').toLowerCase() },
            include: { kalemler: true },
            orderBy: { olusturulmaTarihi: 'desc' },
            take: 50
        });
        return list.map(o => ({
            id: o.id,
            siparisNumarasi: o.siparisNumarasi,
            takipTokeni: o.takipTokeni,
            durum: o.durum,
            odemeDurumu: o.odemeDurumu,
            toplamTutar: o.toplamTutar,
            kargoUcreti: o.kargoUcreti,
            pointsEarned: o.pointsEarned,
            kargoTakipNo: o.kargoTakipNo || null,
            kargoFirmasi: o.kargoFirmasi || null,
            olusturulmaTarihi: o.olusturulmaTarihi,
            kalemler: (o.kalemler || []).map(k => ({
                urunId: k.urunId,
                urunAd: k.urunAdSnapshot,
                adet: k.adet,
                toplamFiyat: k.toplamFiyat,
                secilenRenk: k.secilenRenk || null
            }))
        }));
    }

    async getInstallmentOptions(bin, amount) {
        return this.paymentService.getInstallmentOptions(bin, amount);
    }
}
