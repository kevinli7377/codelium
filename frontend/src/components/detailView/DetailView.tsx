// DetailView.tsx
import React from 'react';
import DetailCard from '../detailCard/DetailCard';

// NOT BEING USED!!

interface FileData {
  name: string;
  filePath: string;
  children?: FileData[];
  data?: any;
}

interface DetailViewProps {
  selectedComponent: FileData | null;
}

const DetailView: React.FC<DetailViewProps> = ({ selectedComponent }) => {
  let name, imports, functions, properties;

  if (selectedComponent && selectedComponent.data) {
    name = selectedComponent.name;
    imports = selectedComponent.data.imports;
    functions = selectedComponent.data.functions;
    properties = selectedComponent.data.properties;
  }

  return (
    <div className="detail-view">
      <DetailCard
        name={name}
        imports={imports}
        functions={functions}
        properties={properties}
      />
    </div>
  );
};

export default DetailView;