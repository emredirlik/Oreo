import React from 'react';
import {
  MousePointer2, Move, Scissors, Copy, Eraser, Pencil,
  Wand2, Save, Upload, Download, Undo, Redo, ZoomIn, ZoomOut, Grid3x3
} from 'lucide-react';
import { Button } from '../ui/button';

const Toolbar = ({
  activeTool,
  onToolChange,
  snapEnabled,
  onSnapToggle,
  zoom,
  onZoomChange,
  onUndo,
  onRedo,
  onSave,
  onExport,
  canUndo,
  canRedo
}) => {
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select' },
    { id: 'move', icon: Move, label: 'Move' },
    { id: 'cut', icon: Scissors, label: 'Cut' },
    { id: 'copy', icon: Copy, label: 'Copy' },
    { id: 'erase', icon: Eraser, label: 'Erase' },
    { id: 'draw', icon: Pencil, label: 'Draw' },
  ];

  return (
    <div className="bg-slate-900/95 border-b border-slate-700 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left - Tools */}
        <div className="flex items-center gap-2">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Button
                key={tool.id}
                onClick={() => onToolChange(tool.id)}
                size="sm"
                variant="ghost"
                className={`${
                  activeTool === tool.id
                    ? 'bg-pink-500/20 text-pink-400 border border-pink-500/50'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={tool.label}
              >
                <Icon className="w-4 h-4" />
              </Button>
            );
          })}
          
          <div className="w-px h-6 bg-slate-700 mx-2" />
          
          <Button
            onClick={onSnapToggle}
            size="sm"
            variant="ghost"
            className={`${
              snapEnabled
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Snap to Grid"
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
        </div>

        {/* Center - History */}
        <div className="flex items-center gap-2">
          <Button
            onClick={onUndo}
            disabled={!canUndo}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white disabled:opacity-30"
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={onRedo}
            disabled={!canRedo}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white disabled:opacity-30"
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </Button>
        </div>

        {/* Right - Zoom & Actions */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => onZoomChange(Math.max(0.25, zoom - 0.25))}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          
          <span className="text-slate-400 text-sm font-mono min-w-[60px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          
          <Button
            onClick={() => onZoomChange(Math.min(4, zoom + 0.25))}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          
          <div className="w-px h-6 bg-slate-700 mx-2" />
          
          <Button
            onClick={onSave}
            size="sm"
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
            title="Save Project"
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
          
          <Button
            onClick={onExport}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white"
            title="Export"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;