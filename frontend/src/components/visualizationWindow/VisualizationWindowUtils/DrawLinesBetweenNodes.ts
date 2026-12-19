// import normalizePath from "./NormalizePath";

// const drawLinesBetweenNodes = (hoveredNodeData:any, dependencyIds:any) => {
//     console.log('Drawing lines from:', normalizePath(hoveredNodeData.data.filePath), 'to dependencies:', dependencyIds);

//     // Get the positions of the hovered node
//     const hoveredNodeX = hoveredNodeData.x;
//     const hoveredNodeY = hoveredNodeData.y;
//     console.log('Hovered node position:', hoveredNodeX, hoveredNodeY);

//     // Select the existing linesGroup
//     let linesGroup = g.select('g.lines-group');
//     if (linesGroup.empty()) {
//       console.warn('lines-group not found, creating a new group');
//       linesGroup = g.append('g').attr('class', 'lines-group');
//     }

//     // Remove any existing lines
//     linesGroup.selectAll('line.dependency-line').remove();

//     // Draw lines to each dependency
//     dependencyIds.forEach((id) => {
//       const dependencyNodeData = nodeDataMap.get(id);
//       if (dependencyNodeData) {
//         const dependencyNodeX = dependencyNodeData.x;
//         const dependencyNodeY = dependencyNodeData.y;
//         console.log('Drawing line to dependency:', id, 'at position:', dependencyNodeX, dependencyNodeY);

//         linesGroup.append('line')
//           .attr('class', 'dependency-line')
//           .attr('x1', hoveredNodeX)
//           .attr('y1', hoveredNodeY)
//           .attr('x2', dependencyNodeX)
//           .attr('y2', dependencyNodeY)
//           .attr('stroke', 'blue') // Changed color for visibility
//           .attr('stroke-width', 2);
//       } else {
//         console.warn('Dependency node data not found for ID:', id);
//       }
//       });
//   };