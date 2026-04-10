import React from 'react';
import { ResponsiveSankey } from '@nivo/sankey';

export interface SankeyData {
  nodes: { id: string; nodeColor: string }[];
  links: { source: string; target: string; value: number }[];
}

interface Props {
  data: SankeyData;
}

export const SankeyChart: React.FC<Props> = ({ data }) => {
  if (!data || data.nodes.length === 0 || data.links.length === 0) {
    return (
      <div className="w-full h-[400px] bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center">
        <p className="text-gray-500 text-lg">Add some data to see the diagram!</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[500px] bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <ResponsiveSankey
        data={data}
        margin={{ top: 40, right: 160, bottom: 40, left: 50 }}
        align="justify"
        colors={{ scheme: 'category10' }}
        nodeOpacity={1}
        nodeHoverOthersOpacity={0.3}
        nodeThickness={18}
        nodeSpacing={24}
        nodeBorderWidth={0}
        nodeBorderColor={{ from: 'color', modifiers: [['darker', 0.8]] }}
        linkOpacity={0.5}
        linkHoverOthersOpacity={0.1}
        linkContract={3}
        enableLinkGradient={true}
        labelPosition="outside"
        labelOrientation="vertical"
        labelPadding={16}
        labelTextColor={{ from: 'color', modifiers: [['darker', 1]] }}
      />
    </div>
  );
};