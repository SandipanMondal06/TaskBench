/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BLUEPRINT_DELIVERABLES, BlueprintDeliverable } from '../data/blueprint';
import { FileText, ChevronRight, BookOpen, Layers, Cpu, Award } from 'lucide-react';

export default function BlueprintCenter() {
  const [activeTab, setActiveTab] = useState<string>(BLUEPRINT_DELIVERABLES[0].id);

  const activeDeliverable = BLUEPRINT_DELIVERABLES.find(d => d.id === activeTab) || BLUEPRINT_DELIVERABLES[0];

  // Simple, ultra-reliable markdown renderer to support standard formatting
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith('###')) {
        return (
          <h3 key={i} className="text-lg font-bold text-slate-100 mt-6 mb-3 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            {trimmed.replace('###', '').trim()}
          </h3>
        );
      }
      if (trimmed.startsWith('####')) {
        return <h4 key={i} className="text-md font-semibold text-indigo-300 mt-4 mb-2">{trimmed.replace('####', '').trim()}</h4>;
      }
      
      // Code blocks start/end
      if (trimmed.startsWith('```')) {
        if (trimmed === '```' || trimmed === '```typescript' || trimmed === '```json' || trimmed === '```http' || trimmed === '```markdown') {
          return null; // CSS handles container blocks
        }
      }

      // Check if inside a code block or pre-formatted table
      const isCodeLine = line.startsWith('  |') || line.startsWith('|') || line.startsWith('  +') || line.startsWith('+--') || line.startsWith('   |') || line.startsWith('   +') || line.startsWith('/') || line.startsWith('├──') || line.startsWith('└──');
      if (isCodeLine) {
        return (
          <pre key={i} className="bg-slate-950 text-emerald-400 font-mono text-xs p-1 px-4 overflow-x-auto rounded-md border border-slate-900 leading-relaxed my-0.5 select-all">
            {line}
          </pre>
        );
      }

      // Tables or Lists
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const itemText = trimmed.replace(/^[\*\-]\s+/, '');
        // Highlight bold in lists
        if (itemText.includes('**')) {
          const parts = itemText.split('**');
          return (
            <li key={i} className="text-slate-300 text-sm ml-5 list-disc my-1.5 leading-relaxed">
              {parts.map((p, idx) => idx % 2 === 1 ? <strong key={idx} className="text-slate-100 font-semibold">{p}</strong> : p)}
            </li>
          );
        }
        return <li key={i} className="text-slate-300 text-sm ml-5 list-disc my-1.5 leading-relaxed">{itemText}</li>;
      }

      // Ordered Lists
      if (/^\d+\.\s+/.test(trimmed)) {
        const itemText = trimmed.replace(/^\d+\.\s+/, '');
        return <li key={i} className="text-slate-300 text-sm ml-5 list-decimal my-1.5 leading-relaxed">{itemText}</li>;
      }

      // Empty lines
      if (!trimmed) {
        return <div key={i} className="h-2" />;
      }

      // Bold text replacements in normal paragraphs
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={i} className="text-slate-300 text-sm leading-relaxed my-2">
            {parts.map((p, idx) => idx % 2 === 1 ? <strong key={idx} className="text-slate-100 font-semibold">{p}</strong> : p)}
          </p>
        );
      }

      // Default paragraph
      return <p key={i} className="text-slate-300 text-sm leading-relaxed my-2">{line}</p>;
    });
  };

  return (
    <div id="blueprint-center" className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col h-[700px] shadow-xl overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-slate-100 tracking-wide text-sm uppercase">System Blueprint Center</h2>
        </div>
        <span className="text-xs text-indigo-400 bg-indigo-950/50 border border-indigo-800/60 px-2.5 py-1 rounded-full font-mono font-medium">
          12 Hackathon Deliverables
        </span>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Left Nav Menu */}
        <div className="w-1/3 flex flex-col gap-1.5 overflow-y-auto pr-1 border-r border-slate-800/50">
          {BLUEPRINT_DELIVERABLES.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left p-2.5 rounded-xl transition-all duration-200 flex items-start gap-2.5 ${
                  isActive
                    ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-100 shadow-md shadow-indigo-950/20'
                    : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <FileText className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div className="min-w-0">
                  <div className="font-medium text-xs truncate leading-tight">{item.title}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">{item.category}</div>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto text-indigo-400 shrink-0 self-center" />}
              </button>
            );
          })}
        </div>

        {/* Right content view */}
        <div className="w-2/3 flex flex-col overflow-y-auto px-2">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-100 leading-tight">{activeDeliverable.title}</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed bg-slate-950/40 border border-slate-800/40 p-2.5 rounded-lg font-medium">
              {activeDeliverable.description}
            </p>
          </div>

          <div className="markdown-body font-sans space-y-1">
            {renderMarkdown(activeDeliverable.markdown)}
          </div>
        </div>
      </div>
    </div>
  );
}
