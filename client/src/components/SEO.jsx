import { Helmet } from 'react-helmet-async';
import { useSettings } from '../context/SettingsContext';

/**
 * SEO Component
 * Manages meta tags, Open Graph, Twitter Cards, and structured data
 * Implements Single Responsibility Principle - only handles SEO-related head tags
 *
 * @param {Object} props - SEO properties
 * @param {string} props.title - Page title
 * @param {string} props.description - Page description
 * @param {string} props.keywords - Comma-separated keywords
 * @param {string} props.ogType - Open Graph type (website, product, article, etc.)
 * @param {string} props.ogImage - Open Graph image URL
 * @param {string} props.canonical - Canonical URL
 * @param {Object} props.structuredData - JSON-LD structured data object
 * @param {boolean} props.noindex - Whether to prevent indexing (defaults to false -> index, follow)
 */
export const SEO = ({
    title,
    description,
    keywords,
    ogType = 'website',
    ogImage,
    canonical,
    structuredData,
    noindex = false
}) => {
    const { settings } = useSettings();
    const siteTitle = settings.siteAdi || "DIN'O EMPIRE";
    const fullTitle = title ? `${title} | ${siteTitle}` : siteTitle;
    const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://dinoempire.my';
    const defaultDescription = settings.hakkindaMetni || "DIN'O EMPIRE - Penghantaran Pantas, Kilang Kuala Ketil & Barangan Terpilih Malaysia.";
    const defaultKeywords = "dino empire, kilang kuala ketil, tepung goreng, sos char koey teow, toyyibpay, malaysia";

    const resolveImageUrl = (img) => {
        if (!img) return `${siteUrl}/images/og-image.png`;
        if (img.startsWith('http')) return img;
        return `${settings.cdnUrl || 'https://cdn.dinoempire.my'}/${img}`;
    };

    const metaDescription = description || defaultDescription;
    const metaKeywords = keywords || defaultKeywords;
    const metaImage = resolveImageUrl(ogImage);
    const metaUrl = canonical || (typeof window !== 'undefined' ? window.location.href : siteUrl);

    return (
        <Helmet>
            {/* Basic Meta Tags */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            <meta name="keywords" content={metaKeywords} />

            {/* Canonical URL */}
            {canonical && <link rel="canonical" href={canonical} />}

            {/* Robots */}
            <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />

            {/* Open Graph Tags */}
            <meta property="og:type" content={ogType} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:image" content={metaImage} />
            <meta property="og:url" content={metaUrl} />
            <meta property="og:site_name" content={siteTitle} />
            <meta property="og:locale" content="ms_MY" />

            {/* Twitter Card Tags */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={metaDescription} />
            <meta name="twitter:image" content={metaImage} />

            {/* Structured Data (JSON-LD) — '<' diescape supaya kandungan '}' dalam
                string tidak boleh memecahkan <script> (JSON injection XSS) */}
            {structuredData && (
                <script type="application/ld+json">
                    {JSON.stringify(structuredData).replace(/</g, '\\u003c')}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;
