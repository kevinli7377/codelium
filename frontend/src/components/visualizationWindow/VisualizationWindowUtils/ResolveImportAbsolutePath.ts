import normalizePath from "./NormalizePath";

const resolveImportAbsolutePath = (currentFilePath: string, importRelativePath: string): string => {
    const currentDir = currentFilePath.substring(0, currentFilePath.lastIndexOf('/'));
    const combinedPath = `${currentDir}/${importRelativePath}`;
    const resolvedPath = normalizePath(combinedPath);
    return resolvedPath;
};

export default resolveImportAbsolutePath;