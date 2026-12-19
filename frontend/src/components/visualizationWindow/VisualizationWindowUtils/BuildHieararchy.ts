import FileData from "../../../interfaces/FileData";

const buildHierarchy = (
  fileAnalysis: { [key: string]: any },
  filepathCode: any
): FileData => {
  const roots: { [key: string]: FileData } = {};

  for (const path in fileAnalysis) {
    const pathParts = path.split("/");

    // Skip the first two components of the path
    const relevantPathParts = pathParts.slice(1);

    if (relevantPathParts.length === 0) {
      continue; // No relevant path parts to process
    }

    const rootName = relevantPathParts[0];

    // Initialize the top-level node if it doesn't exist
    if (!roots[rootName]) {
      roots[rootName] = { name: rootName, children: [] };
    }

    let currentLevel = roots[rootName];

    // Build the hierarchy under the top-level node
    for (let i = 1; i < relevantPathParts.length; i++) {
      const part = relevantPathParts[i];
      let existingPath = currentLevel.children!.find(
        (child) => child.name === part
      );

      if (!existingPath) {
        existingPath = { name: part, children: [] };
        currentLevel.children!.push(existingPath);
      }

      currentLevel = existingPath;

      if (i === relevantPathParts.length - 1) {
        // This is a file node; attach the analysis data
        existingPath.filePath = path;
        existingPath.data = fileAnalysis[path];
        if (existingPath.data && filepathCode[path]){
          existingPath.data["code"] = filepathCode[path];
        }
        delete existingPath.children; // Files are leaf nodes
      }
    }
  }

  // Create a virtual root node required for D3 hierarchy
  const rootNode: FileData = {
    name: "root",
    children: Object.values(roots),
  };
  return rootNode;
};

export default buildHierarchy;