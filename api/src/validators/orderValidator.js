import { z } from 'zod';

const phoneRegex = /^(?:(?:\+?60|0060|0)?[1-9][0-9]{7,10})$/; // Format nombor telefon Malaysia (mobile 01x & talian tetap)
const taxNumberRegex = /^[0-9]{9,12}$/;

export const checkoutSchema = z.object({
    items: z.array(z.object({
        id: z.string().max(64),
        quantity: z.coerce.number().int().positive().max(9999),
        name: z.string().max(200).optional(),
        price: z.coerce.number().optional(),
        boxDiscountPercent: z.coerce.number().optional(),
        selectedColor: z.string().trim().min(1).max(50).optional()
    })).nonempty("Troli pesanan tidak boleh kosong").max(100, "Troli melebihi had 100 baris"),

    pointsToRedeem: z.coerce.number().int().nonnegative().max(100000).optional(),
    couponCode: z.string().trim().max(30).optional(),

    guestInfo: z.object({
        name: z.string().min(2, "Nama penuh sekurang-kurangnya 2 aksara").max(100),
        email: z.string().email("Sila masukkan alamat e-mel yang sah").max(254),
        phone: z.string().regex(phoneRegex, "Sila masukkan nombor telefon Malaysia yang sah (cth: 0123456789)").max(20),
        address: z.string().min(8, "Sila masukkan alamat lengkap sekurang-kurangnya 8 aksara").max(300),
        city: z.string().min(2, "Sila pilih Negeri").max(100),
        district: z.string().min(2, "Sila pilih Daerah / Bandar").max(100),
        zipCode: z.string().min(3, "Sila masukkan poskod yang sah").max(10)
    }),

    invoiceInfo: z.object({
        isCorporate: z.boolean(),
        companyName: z.string().optional(),
        taxOffice: z.string().optional(),
        taxNumber: z.string().optional()
    }).optional().refine((data) => {
        if (!data || !data.isCorporate) return true;
        // If corporate, these are required
        return data.companyName && data.taxNumber;
    }, {
        message: "Untuk invois korporat, Nama Syarikat dan No. Pendaftaran/Cukai diperlukan",
        path: ["companyName"]
    })
});
