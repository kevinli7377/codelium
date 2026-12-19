import { API_BASE_URL } from './endpoint-config.ts';

export const uploadAndProcess = async (zipfile: File) => {
    const formData = new FormData();
    formData.append('file', zipfile);

    const response = await fetch(`${API_BASE_URL}/uploadAndProcess`, {
        method: 'POST',
        body: formData
    });

    const data = await response.json();
    if (!response.ok || data.error) {
        throw new Error(data.error || 'Upload failed');
    }
    return data;
}
