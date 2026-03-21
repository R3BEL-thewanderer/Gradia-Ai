import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Download, ZoomIn, ZoomOut, Maximize2, History, Plus } from 'lucide-react';

// MindMapNode interface for future use
// interface MindMapNode {
//   id: string;
//   text: string;
//   x: number;
//   y: number;
//   children?: MindMapNode[];
// }

const MindMapPage = () => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasMindMap, setHasMindMap] = useState(false);
  const [zoom] = useState(1);

  const recentMindMaps = [
    { id: 1, topic: 'Photosynthesis', date: '2 days ago' },
    { id: 2, topic: 'Cell Structure', date: '5 days ago' },
    { id: 3, topic: 'DNA Replication', date: '1 week ago' },
  ];

  const generateMindMap = () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setHasMindMap(true);
    }, 2000);
  };

  const sampleMindMap = {
    center: { text: topic || 'Photosynthesis', x: 400, y: 300 },
    branches: [
      { text: 'Light Reactions', x: 250, y: 200, angle: -45 },
      { text: 'Calvin Cycle', x: 550, y: 200, angle: -135 },
      { text: 'Chloroplast', x: 250, y: 400, angle: 45 },
      { text: 'Factors', x: 550, y: 400, angle: 135 },
    ],
    subBranches: [
      { text: 'PSI & PSII', parent: 0, x: 150, y: 150 },
      { text: 'ATP Synthase', parent: 0, x: 150, y: 250 },
      { text: 'CO2 Fixation', parent: 1, x: 650, y: 150 },
      { text: 'Sugar Output', parent: 1, x: 650, y: 250 },
      { text: 'Thylakoids', parent: 2, x: 150, y: 450 },
      { text: 'Stroma', parent: 2, x: 150, y: 350 },
      { text: 'Light Intensity', parent: 3, x: 650, y: 450 },
      { text: 'Temperature', parent: 3, x: 650, y: 350 },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F6F7FB]">Mind Maps</h1>
          <p className="text-[rgba(246,247,251,0.6)]">Visualize concepts with AI-generated mind maps</p>
        </div>
        {hasMindMap && (
          <div className="flex gap-2">
            <button className="p-2.5 rounded-xl bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.12)] transition-colors">
              <ZoomOut className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-xl bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.12)] transition-colors">
              <ZoomIn className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-xl bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.12)] transition-colors">
              <Maximize2 className="w-5 h-5" />
            </button>
            <button className="px-4 py-2.5 rounded-xl bg-[#F4B23A] text-[#2B3C43] font-medium flex items-center gap-2 hover:bg-[#e5a335] transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        )}
      </div>

      {!hasMindMap ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generate new mind map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-8 border border-[rgba(246,247,251,0.08)]"
          >
            <h2 className="text-xl font-semibold text-[#F6F7FB] mb-2">Generate Mind Map</h2>
            <p className="text-[rgba(246,247,251,0.6)] mb-6">
              Enter a topic and let AI create a visual map of related concepts
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Photosynthesis, World War II, Calculus..."
                  className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A] transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Or select from your courses</label>
                <select className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] focus:outline-none focus:border-[#F4B23A]">
                  <option value="">Select a course topic...</option>
                  <option>Biology 101 - Cell Structure</option>
                  <option>Chemistry - Atomic Bonding</option>
                  <option>Math - Derivatives</option>
                </select>
              </div>

              <button
                onClick={generateMindMap}
                disabled={!topic.trim() || isGenerating}
                className="w-full py-4 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_8px30px_rgba(244,178,58,0.35)] transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-[#2B3C43] border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Mind Map
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Recent mind maps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <History className="w-5 h-5 text-[rgba(246,247,251,0.6)]" />
              <h3 className="text-lg font-semibold text-[#F6F7FB]">Recent Mind Maps</h3>
            </div>

            <div className="space-y-3">
              {recentMindMaps.map((map) => (
                <button
                  key={map.id}
                  onClick={() => {
                    setTopic(map.topic);
                    setHasMindMap(true);
                  }}
                  className="w-full p-4 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.08)] hover:bg-[rgba(246,247,251,0.08)] hover:border-[rgba(246,247,251,0.15)] transition-all text-left"
                >
                  <p className="text-[#F6F7FB] font-medium">{map.topic}</p>
                  <p className="text-sm text-[rgba(246,247,251,0.5)]">{map.date}</p>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl border border-[rgba(246,247,251,0.08)] overflow-hidden"
        >
          {/* Mind Map Canvas */}
          <div className="relative h-[600px] overflow-hidden bg-[#1e2a30]">
            <svg
              viewBox="0 0 800 600"
              className="w-full h-full"
              style={{ transform: `scale(${zoom})` }}
            >
              {/* Connection lines */}
              {sampleMindMap.branches.map((branch, i) => (
                <line
                  key={`branch-line-${i}`}
                  x1={sampleMindMap.center.x}
                  y1={sampleMindMap.center.y}
                  x2={branch.x}
                  y2={branch.y}
                  stroke="rgba(246,247,251,0.3)"
                  strokeWidth="2"
                />
              ))}

              {/* Sub-branch lines */}
              {sampleMindMap.subBranches.map((sub, i) => {
                const parent = sampleMindMap.branches[sub.parent];
                return (
                  <line
                    key={`sub-line-${i}`}
                    x1={parent.x}
                    y1={parent.y}
                    x2={sub.x}
                    y2={sub.y}
                    stroke="rgba(246,247,251,0.2)"
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* Center node */}
              <g>
                <circle
                  cx={sampleMindMap.center.x}
                  cy={sampleMindMap.center.y}
                  r="50"
                  fill="#F4B23A"
                />
                <text
                  x={sampleMindMap.center.x}
                  y={sampleMindMap.center.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#2B3C43"
                  fontSize="14"
                  fontWeight="600"
                >
                  {sampleMindMap.center.text}
                </text>
              </g>

              {/* Branch nodes */}
              {sampleMindMap.branches.map((branch, i) => (
                <g key={`branch-${i}`}>
                  <circle cx={branch.x} cy={branch.y} r="35" fill="rgba(246,247,251,0.9)" />
                  <text
                    x={branch.x}
                    y={branch.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#2B3C43"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {branch.text}
                  </text>
                </g>
              ))}

              {/* Sub-branch nodes */}
              {sampleMindMap.subBranches.map((sub, i) => (
                <g key={`sub-${i}`}>
                  <circle cx={sub.x} cy={sub.y} r="25" fill="rgba(127,161,181,0.8)" />
                  <text
                    x={sub.x}
                    y={sub.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#F6F7FB"
                    fontSize="9"
                  >
                    {sub.text}
                  </text>
                </g>
              ))}
            </svg>

            {/* Add node button */}
            <button className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-[#F4B23A] text-[#2B3C43] flex items-center justify-center shadow-lg hover:bg-[#e5a335] transition-colors">
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-[rgba(246,247,251,0.08)] flex items-center justify-between">
            <p className="text-sm text-[rgba(246,247,251,0.6)]">
              Click on nodes to expand or edit
            </p>
            <button
              onClick={() => setHasMindMap(false)}
              className="text-sm text-[#F4B23A] hover:underline"
            >
              Create new mind map
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MindMapPage;
