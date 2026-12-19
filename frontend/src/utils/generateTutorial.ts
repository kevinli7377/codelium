import { API_BASE_URL } from './endpoint-config.ts';

export const generateTutorial = async (prompt: string) => {

    const response = await fetch(`${API_BASE_URL}/generateTutorial`, {
        method: 'POST',
        headers: {
            'Content-Type':'application/json',
        },
        body: JSON.stringify({prompt}),
    });

    const data = await response.json();
    if (!response.ok || data.error) {
        throw new Error(data.error || 'Tutorial generation failed');
    }
    return data;
}
