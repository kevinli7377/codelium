import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import AnalysisResults from '../../interfaces/AnalysisResults';
import FileData from '../../interfaces/FileData';
import buildHierarchy from './VisualizationWindowUtils/BuildHieararchy';
import normalizePath from './VisualizationWindowUtils/NormalizePath';
import resolveImportAbsolutePath from './VisualizationWindowUtils/ResolveImportAbsolutePath';

interface VisualizationWindowProps {
  data: AnalysisResults;
  onNodeClick: (component: FileData) => void;
}

const VisualizationWindow: React.FC<VisualizationWindowProps> = ({ data, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<d3.HierarchyCircularNode<FileData> | null>(null);

  // Type definitions for refs
  const highlightedNodesRef = useRef<
    d3.Selection<SVGCircleElement, d3.HierarchyCircularNode<FileData>, null, undefined>[]
  >([]);
  const hoveredNodeRef = useRef<
    d3.Selection<SVGCircleElement, d3.HierarchyCircularNode<FileData>, null, undefined> | null
  >(null);
  const nodeMapRef = useRef<
    Map<string, d3.Selection<SVGCircleElement, d3.HierarchyCircularNode<FileData>, null, undefined>>
  >(new Map());
  const nodeDataMapRef = useRef<Map<string, d3.HierarchyCircularNode<FileData>>>(new Map());
  const gRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
  const fileExtensionsRef = useRef<Set<string>>(new Set<string>());

  const resetHighlights = () => {
    // Reset node styles
    highlightedNodesRef.current.forEach((node) => {
      node.attr('fill', (d: d3.HierarchyCircularNode<FileData>) => (d.children ? 'white' : 'lightgray'));
    });
    highlightedNodesRef.current = [];

    if (hoveredNodeRef.current) {
      hoveredNodeRef.current.attr('fill', (d: d3.HierarchyCircularNode<FileData>) => (d.children ? 'white' : 'lightgray'));
      hoveredNodeRef.current = null;
    }
  };

  const highlightNode = (d: d3.HierarchyCircularNode<FileData>) => {
    resetHighlights();
    if (!d.children && d.data && d.data.filePath) {
      const idsToHighlight: string[] = [];
      const currentNodeId = normalizePath(d.data.filePath);
      const nodeFilePath = d.data.filePath; // Capture filePath
      idsToHighlight.push(currentNodeId);
  
      // Extract imports and resolve to absolute paths
      if (d.data.data && d.data.data.imports) {
        const imports = d.data.data.imports
          .map((imp: any) => {
            const resolvedPath = resolveImportAbsolutePath(nodeFilePath, imp.relative_path);
  
            // Try to find the node directly
            if (nodeMapRef.current.has(resolvedPath)) {
              return resolvedPath;
            }
  
            const extInImport = resolvedPath.match(/\.[^/.]+$/);
            const pathWithoutExt = extInImport ? resolvedPath.slice(0, -extInImport[0].length) : resolvedPath;
  
            // Try appending possible extensions
            for (const ext of fileExtensionsRef.current) {
              const pathWithExt = pathWithoutExt + ext;
              if (nodeMapRef.current.has(pathWithExt)) {
                return pathWithExt;
              }
            }
  
            // Try adding '/index' with possible extensions
            for (const ext of fileExtensionsRef.current) {
              const indexPath = resolvedPath + '/index' + ext;
              if (nodeMapRef.current.has(indexPath)) {
                return indexPath;
              }
            }
  
            // If no match found, return null
            return null;
          })
          .filter((path): path is string => path !== null && nodeMapRef.current.has(path));
  
        idsToHighlight.push(...imports);
      }
  
      highlightedNodesRef.current = [];
  
      // Highlight the nodes
      idsToHighlight.forEach((id) => {
        const node = nodeMapRef.current.get(id);
        if (node) {
          if (id === currentNodeId) {
            // This is the hovered node
            node.attr('fill', 'orange'); // Change to your preferred color for the hovered node
            hoveredNodeRef.current = node;
          } else {
            // Dependency nodes
            node.attr('fill', '#FFD580'); // Change to your preferred color for dependencies
            highlightedNodesRef.current.push(node);
          }
        }
      });
    }
  };

  useEffect(() => {
    if (selectedNode) {
      highlightNode(selectedNode);
    } else {
      resetHighlights();
    }
  }, [selectedNode]);

  // ... [other imports and code remain unchanged]

useEffect(() => {
  if (svgRef.current) {
    const width = 1000;
    const height = 600;

    // Build the hierarchical data
    const hierarchyData = buildHierarchy(data.file_based_analysis, data.filepath_code);
    console.log(hierarchyData);
    // Create a root node with required properties
    const rootData: FileData = {
      name: 'root',
      filePath: '',
      children: hierarchyData.children,
    };

    const root = d3
      .hierarchy<FileData>(rootData)
      .sum((d) => (d.children ? 0 : 1))
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    console.log('Full hierarchy tree:', root);

    const pack = d3.pack<FileData>().size([width, height]).padding(16);
    const packedData = pack(root);

    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', width)
      .attr('height', height);

    svg.selectAll('*').remove();

    const g = svg.append('g');
    gRef.current = g;

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Build a Map of file paths to nodes
    nodeMapRef.current = new Map();
    nodeDataMapRef.current = new Map();

    // Exclude the root node from circles and labels
    const nodes = packedData.descendants().slice(1); // Exclude root node

    // Draw circles and populate nodeMap
    g
      .selectAll<SVGCircleElement, d3.HierarchyCircularNode<FileData>>('circle')
      .data(nodes)
      .join('circle')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .attr('r', (d) => d.r)
      .attr('fill', (d) => (d.children ? 'white' : 'lightgray'))
      .attr('stroke', (d) => (d.children ? 'lightgray' : 'white'))
      .attr('stroke-width', 1)
      .style('cursor', 'pointer')
      .on('click', (_event, d) => {
        if (!d.children && d.data) {
          onNodeClick(d.data); // Set the selected component's data for detail card
          setSelectedNode(d);
        }
      })
      .each(function (d) {
        if (!d.children && d.data && d.data.filePath) {
          const id = normalizePath(d.data.filePath);
          nodeMapRef.current.set(id, d3.select(this));
          nodeDataMapRef.current.set(id, d); // Store the node data
        }
      });

    fileExtensionsRef.current = new Set<string>();
    nodeMapRef.current.forEach((_, path) => {
      const extMatch = path.match(/\.[^/.]+$/);
      if (extMatch) {
        fileExtensionsRef.current.add(extMatch[0]);
      }
    });

    // Create paths for non-leaf nodes, excluding the root node
    const nodesWithChildren = nodes.filter((d) => d.children && d.depth > 0); // Exclude root node
    const defs = g.append('defs');
    nodesWithChildren.forEach((d, i) => {
      if (d.children) {
        // Create a circle path for the text to follow
        const pathId = `circlePath${i}`;
        defs
          .append('circle')
          .attr('id', pathId)
          .attr('cx', d.x)
          .attr('cy', d.y)
          .attr('r', d.r);
      }
    });

    // Render labels along the paths for non-leaf nodes
    g.selectAll('text.path-label')
      .data(nodesWithChildren)
      .join('text')
      .attr('class', 'path-label')
      .append('textPath')
      .attr('href', (_d, i) => `#circlePath${i}`) // Updated attribute
      .attr('startOffset', '70%')
      .style('font-size', (d) => `${Math.min(d.r / 5, 12)}px`)
      .style('fill', 'darkgray')
      .style('text-anchor', 'middle') // Center the text along the path
      .text((d) => d.data.name);

    // For leaf nodes, render labels at the center
    g.selectAll('text.center-label')
      .data(nodes.filter((d) => !d.children))
      .join('text')
      .attr('class', 'center-label')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em') // Vertically centers the text
      .style('font-size', (d) => `${Math.min(d.r / 3, 14)}px`)
      .text((d) => d.data.name);
  }
}, [data, onNodeClick]); // Add dependencies as needed
  return (
    <div className="visualization-container">
      <div className="visualization-window">
        <svg ref={svgRef} width="100%" height="100%"></svg>
        <div className="visualization-window-legend">
          <div className="legend-item">
            <span className="dot dot-orange"></span>
            <div className="subtext">Selected component/file</div>
          </div>
          <div className="legend-item">
            <span className="dot dot-light-orange"></span>
            <div className="subtext">Dependency</div>
          </div>
        </div>
      </div>
      <div className="window-label-text">
        <p>Swipe to zoom. Click on node to view details and highlight dependencies.</p>
      </div>
    </div>
  );
};

export default VisualizationWindow;