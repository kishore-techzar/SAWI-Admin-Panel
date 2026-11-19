/**
 * Helper to build full asset/image URL from backend relative paths (e.g. /uploads/...)
 * @param {string} path - Relative or absolute image path
 * @param {string|number} [cacheBuster] - Optional timestamp or version for cache-busting
 * @returns {string|null} - Formatted full image URL or null
 */
export const getImageUrl = (path, cacheBuster = null) => {
    if (!path || typeof path !== 'string') return null;

    let fullUrl = path;

    // If it's already an absolute or blob/data URL, return as-is
    if (
        path.startsWith('http://') ||
        path.startsWith('https://') ||
        path.startsWith('blob:') ||
        path.startsWith('data:')
    ) {
        fullUrl = path;
    } else {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
        // Remove trailing /api/v1 or /api/v1/ to get origin (e.g. http://localhost:5000)
        const backendOrigin = apiUrl.replace(/\/api\/v1\/?$/, '');
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        fullUrl = `${backendOrigin}${cleanPath}`;
    }

    if (cacheBuster && !fullUrl.startsWith('data:') && !fullUrl.startsWith('blob:')) {
        const separator = fullUrl.includes('?') ? '&' : '?';
        return `${fullUrl}${separator}t=${cacheBuster}`;
    }

    return fullUrl;
};
