const normalizePath = (path: string): string => {
    const parts: string[] = [];
    path.split('/').forEach((part) => {
        if (part === '..') {
          if (parts.length > 0) {
            parts.pop();
          }
        } else if (part !== '.' && part !== '') {
          parts.push(part);
        }
    });
    return parts.join('/');
};

export default normalizePath;