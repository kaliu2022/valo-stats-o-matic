import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import { createCache } from '../../../utils/cache';

interface Font {
    family: string;
    category: string;
}

// Anyone can call this, so Google is only asked once a day
const cache = createCache<Font[]>(1, () => 24 * 60 * 60 * 1000);

async function loadFonts(): Promise<Font[]> {
    const response = await fetch(
        `https://www.googleapis.com/webfonts/v1/webfonts?key=${env.GOOGLE_FONTS_API_KEY}`
    );
    const data = await response.json();
    return data.items.map(({ family, category }: Font) => ({ family, category }));
}

export async function GET() {
    try {
        if (!env.GOOGLE_FONTS_API_KEY) throw new Error('GOOGLE_FONTS_API_KEY is not set');
        const fonts = await cache.get('fonts', loadFonts);

        return json({
            status: 200,
            fonts: fonts
        });
    } catch (error) {
        console.error('Error fetching fonts:', error);
        
        // Fallback to some basic fonts
        const fonts = [
            { family: 'Arial', category: 'sans-serif' }, 
            { family: 'Times New Roman', category: 'serif' }, 
            { family: 'Georgia', category: 'serif' }
        ]

        return json({
            status: 500,
            fonts: fonts,
            error: 'Failed to fetch Google Fonts'
        });
    }
}