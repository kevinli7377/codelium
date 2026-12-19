import React, { useEffect, useRef } from "react";
import * as d3 from 'd3';

interface FunctionCall {
  component: string;
  calls?: { [key: string]: FunctionCall };
}

interface FunctionChainDiagramProps {
  calls?: { [key: string]: FunctionCall };
}

// Use an intersection type to extend HierarchyNode with custom properties
type HierarchyNodeWithPosition = d3.HierarchyNode<any> & {
  x0?: number;
  y0?: number;
  id?: string;
  _children?: HierarchyNodeWithPosition[];
};

const FunctionChainDiagram: React.FC<FunctionChainDiagramProps> = ({ calls }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!calls || !svgRef.current) return;

    // Transform the calls data into a hierarchy for D3
    const transformCallsToHierarchy = (callsData: { [key: string]: FunctionCall }): any => {
      return Object.entries(callsData).map(([funcName, funcData]) => {
        return {
          name: `${funcName} (${funcData.component})`,
          children:
            funcData.calls && Object.keys(funcData.calls).length > 0
              ? transformCallsToHierarchy(funcData.calls)
              : [],
        };
      });
    };

    const transformedDataArray = transformCallsToHierarchy(calls);
    console.log("Transformed Data:", JSON.stringify(transformedDataArray, null, 2));

    let data;

    // If there's only one root function, use it directly
    if (transformedDataArray.length === 1) {
      data = transformedDataArray[0];
    } else {
      // If multiple root functions, create a new root node
      data = {
        name: 'Root',
        children: transformedDataArray,
      };
    }

    // Dimensions and margins
    const width = 480; // Increased width
    const height = 400; // Increased height
    const margin = { top: 0, right: 0, bottom: 0, left: 0 };
    const dx = 50; // Increased vertical spacing
    const dy = 250; // Increased horizontal spacing

    // Clear previous svg content if any
    d3.select(svgRef.current).selectAll('*').remove();

    // Create the root hierarchy node
    const root = d3.hierarchy(data) as HierarchyNodeWithPosition;
    root.x0 = height / 2;
    root.y0 = 0;

    // Collapse all nodes initially
    root.descendants().forEach((d: HierarchyNodeWithPosition, i: number) => {
      d.id = i.toString(); // Ensure id is a string
      d._children = d.children as HierarchyNodeWithPosition[];
    });

    // Create the SVG element
    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', `${-margin.left},${-margin.top},${width},${height}`)
      .style('font', '14px futura') // Increased font size
      .style('user-select', 'none');

    // Append a group element for zooming
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const gLink = g
      .append('g')
      .attr('fill', 'none')
      .attr('stroke', '#555')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 1.5);

    const gNode = g.append('g').attr('cursor', 'pointer').attr('pointer-events', 'all');

    function update(source: HierarchyNodeWithPosition) {
      const duration = 250;

      // Compute the new tree layout.
      const tree = d3.tree<HierarchyNodeWithPosition>().nodeSize([dx, dy]);
      tree(root);

      const nodes = root.descendants();
      const links = root.links();

      let left = root;
      let right = root;

      root.eachBefore((node: HierarchyNodeWithPosition) => {
        if (node.x !== undefined) {
          if (left.x === undefined || node.x < left.x) left = node;
          if (right.x === undefined || node.x > right.x) right = node;
        }
      });

      const height = ((right.x ?? 0) - (left.x ?? 0)) + margin.top + margin.bottom;

      const transition = svg
        .transition()
        .duration(duration)
        .attr('height', height)
        .attr('viewBox', `${-margin.left},${(left.x ?? 0) - margin.top},${width},${height}`);

      // Update the nodes
      const node = gNode.selectAll<SVGGElement, HierarchyNodeWithPosition>('g')
        .data(nodes, (d: any) => d.id);

      // Enter new nodes at the parent's previous position.
      const nodeEnter = node
        .enter()
        .append('g')
        .attr('transform', () => `translate(${source.y0},${source.x0})`)
        .attr('fill-opacity', 0)
        .attr('stroke-opacity', 0)
        .on('click', function (_event: any, d: HierarchyNodeWithPosition) {
          d.children = d.children ? undefined : d._children; // Use undefined instead of null
          update(d);
        });

      nodeEnter
        .append('circle')
        .attr('r', (d: any) => {
          if (d.depth === 0) return 7.5;
          return 5;
        }) // Increased radius
        .attr('fill', (d: any) => {
          if (d.depth === 0) return 'orange'; // Root node in orange
          return d._children ? 'light-gray' : 'gray';
        })
        .attr('stroke-width', 10);

      nodeEnter
        .append('text')
        .style('font-family', 'Futura')
        .attr('dy', '0.31em')
        .attr('x', (d: any) => (d._children ? -10 : 10)) // Adjusted for better spacing
        .attr('text-anchor', (d: any) => (d._children ? 'end' : 'start'))
        .each(function (d: any) {
          const textElement = d3.select(this);
          const name = d.data.name;
          const regex = /^([^(]+)(\(.+\))?$/;
          const matches = name.match(regex);

          if (matches) {
            textElement.append('tspan').text(matches[1]);
            if (matches[2]) {
              textElement
                .append('tspan')
                .text(matches[2])
                .attr('fill', 'orange');
            }
          } else {
            textElement.text(name);
          }
        })
        .clone(true)
        .lower()
        .attr('stroke-linejoin', 'round')
        .attr('stroke-width', 3)
        .attr('stroke', 'white');

      // Transition nodes to their new position.
      node
        .merge(nodeEnter)
        .transition(transition as any)
        .attr('transform', (d: HierarchyNodeWithPosition) => `translate(${d.y},${d.x})`)
        .attr('fill-opacity', 1)
        .attr('stroke-opacity', 1);

      // Transition exiting nodes to the parent's new position.
      node
        .exit()
        .transition(transition as any)
        .remove()
        .attr('transform', () => `translate(${source.y},${source.x})`)
        .attr('fill-opacity', 0)
        .attr('stroke-opacity', 0);

      // Update the links
      const link = gLink.selectAll<SVGPathElement, d3.HierarchyLink<any>>('path')
        .data(links, (d: any) => d.target.id);

      // Enter any new links at the parent's previous position.
      const linkEnter = link
        .enter()
        .append('path')
        .attr('d', () => {
          const o = { x: source.x0 ?? 0, y: source.y0 ?? 0 };
          return d3.linkHorizontal<any, any>()
            .x((d: any) => d.y)
            .y((d: any) => d.x)({ source: o, target: o });
        });

      // Transition links to their new position.
      link
        .merge(linkEnter)
        .transition(transition as any)
        .attr(
          'd',
          d3
            .linkHorizontal<any, any>()
            .x((d: any) => d.y)
            .y((d: any) => d.x)
        );

      // Transition exiting links to the parent's new position.
      link
        .exit()
        .transition(transition as any)
        .remove()
        .attr('d', () => {
          const o = { x: source.x ?? 0, y: source.y ?? 0 };
          return d3.linkHorizontal<any, any>()
            .x((d: any) => d.y)
            .y((d: any) => d.x)({ source: o, target: o });
        });

      // Stash the old positions for transition.
      root.eachBefore((d: HierarchyNodeWithPosition) => {
        d.x0 = d.x;
        d.y0 = d.y;
      });
    }

    // Initialize the display to show a few nodes.
    update(root);

    console.log(root);

    // Add zoom and pan functionality
    const zoom = d3.zoom<SVGSVGElement, unknown>().on('zoom', (event) => {
      g.attr('transform', event.transform);
    });
    svg.call(zoom);

    // Center the diagram
    const initialScale = 0.75;
    const xCenterOffset = (width - margin.left - margin.right) / 2;
    const yCenterOffset = (height - margin.top - margin.bottom) / 2;
    svg.call(
      zoom.transform as any,
      d3.zoomIdentity.translate(margin.left + xCenterOffset, margin.bottom + yCenterOffset).scale(initialScale)
    );
  }, [calls]);

  return <svg ref={svgRef} style={{ width: '100%', height: '100%' }}></svg>;
};

export default FunctionChainDiagram;