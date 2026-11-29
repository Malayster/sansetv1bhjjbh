import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Controller for managing Category HTTP requests.
 * CategoryController
 */
export class CategoryController {
    /**
     * Initializes a new instance of CategoryController.
     * @param {import('../services/categoryService.js').CategoryService} categoryService - Kategori servisi.
     */
    constructor(categoryService) {
        this.categoryService = categoryService;
    }

    /**
     * Handles request to get all categories.
     *
     * @param {import('express').Request} req - Express request object.
     * @param {import('express').Response} res - Express response object.
     * @param {import('express').NextFunction} next - Express next fonksiyonu.
     */
    getCategories = asyncHandler(async (req, res, next) => {
        const categories = await this.categoryService.getAllCategories();
        res.json(categories);
    });

    /**
     * Admin panel category listing.
     */
    adminGetCategories = asyncHandler(async (req, res, next) => {
        const categories = await this.categoryService.getAllCategoriesForAdmin();
        res.json({ status: 'success', data: categories });
    });

    /**
     * Admin panel category creation.
     */
    adminCreateCategory = asyncHandler(async (req, res, next) => {
        const body = req.body;
        const slug = body.ad.toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

        const cat = await this.categoryService.createCategory({
            ad: body.ad,
            slug: slug,
            resim: body.resim || null,
            sira: parseInt(body.sira || 0, 10),
            aktif: body.aktif !== false
        });

        res.json({ status: 'success', data: cat });
    });

    /**
     * Admin panel category update.
     */
    adminUpdateCategory = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        const body = req.body;

        const data = {};
        if (body.ad !== undefined) {
            data.ad = body.ad;
            data.slug = body.ad.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
        if (body.resim !== undefined) data.resim = body.resim;
        if (body.resimUrl !== undefined) data.resim = body.resimUrl; // nama medan sambungan lama
        if (body.sira !== undefined) data.sira = parseInt(body.sira, 10);
        if (body.aktif !== undefined) data.aktif = body.aktif !== false;

        const cat = await this.categoryService.updateCategory(id, data);
        res.json({ status: 'success', data: cat });
    });

    /**
     * Admin panel category delete.
     */
    adminDeleteCategory = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        await this.categoryService.deleteCategory(id);
        res.json({ status: 'success', message: 'Kategori telah dipadam.' });
    });
}
