import { supabase } from './supabase';

export const PRIVATE_BUCKET = 'vennext-files';
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_PDF_BYTES = 20 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function validatePrivateFile(
    file: Pick<File, 'type' | 'size'>,
    folder: 'profiles' | 'startups' | 'deals',
): void {
    const isImage = (IMAGE_TYPES as readonly string[]).includes(file.type);
    const isPdf = file.type === 'application/pdf';

    if (folder === 'profiles' && !isImage) {
        throw new Error('Choose a JPG, PNG or WebP image.');
    }
    if (folder === 'startups' && !isImage && !isPdf) {
        throw new Error('Choose a JPG, PNG, WebP image or PDF file.');
    }
    if (folder === 'deals' && !isPdf) {
        throw new Error('Choose a PDF file.');
    }

    const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
        throw new Error(isPdf ? 'Choose a PDF file up to 20 MB.' : 'Choose an image up to 2 MB.');
    }
}

export async function uploadPrivateFile(
    file: File,
    folder: 'profiles' | 'startups' | 'deals',
): Promise<{ path: string; originalName: string; contentType: string; sizeBytes: number }> {
    validatePrivateFile(file, folder);

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    const userId = sessionData.session?.user.id;
    if (!userId) throw new Error('Sign in before uploading files.');

    const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '-');
    const path = `${userId}/${folder}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabase.storage.from(PRIVATE_BUCKET).upload(path, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
    });
    if (error) throw error;

    return {
        path,
        originalName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
    };
}
