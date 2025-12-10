import React, { useState, useEffect, useRef } from 'react';
import { ColorPicker, useColor } from 'react-color-palette';
import 'react-color-palette/css';
import { IoColorPaletteOutline } from "react-icons/io5";
import { RiFontSizeAi } from "react-icons/ri";

const fontStyles = [
  { name: 'Default', fontFamily: 'Arial, sans-serif' },
  { name: 'Cursive', fontFamily: 'cursive' },
  { name: 'Monospace', fontFamily: "'Courier New', monospace" },
  { name: 'Serif', fontFamily: 'serif' },
  { name: 'Fancy', fontFamily: "'Great Vibes', cursive" },
];

interface TextEditorProps {
  storyText: string;
  setStoryText: (text: string) => void;
  selectedFont: string;
  setSelectedFont: (font: string) => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
}

const TextEditor: React.FC<TextEditorProps> = ({
  storyText,
  setStoryText,
  selectedFont,
  setSelectedFont,
  selectedColor,
  setSelectedColor,
}) => {
  const [showTextInput, setShowTextInput] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showFontDropdown, setShowFontDropdown] = useState(false);
  const [color, setColor] = useColor(selectedColor);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  const handleColorChange = (newColor: any) => {
    setColor(newColor);
    setSelectedColor(newColor.hex);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    setDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragging) return;
    setPosition(prev => ({
      x: prev.x + e.movementX,
      y: prev.y + e.movementY,
    }));
  };

  const handleMouseUp = () => setDragging(false);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowFontDropdown(false);
      }
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(event.target as Node)
      ) {
        setShowColorPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      {/* Aa Button to start editing */}
      {!showTextInput && (
        <div className="absolute top-4 right-4 z-50">
          <button
            onClick={() => setShowTextInput(true)}
            className="bg-black bg-opacity-50 text-white p-2 rounded-full text-lg"
          >
            Aa
          </button>
        </div>
      )}

      {showTextInput && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-50 p-4">
          {/* Font & Color Controls */}
          <div className="flex gap-4 mb-3" onClick={e => e.stopPropagation()}>
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowFontDropdown(prev => !prev)}
                className="bg-black bg-opacity-50 text-white p-2 rounded-full text-lg"
                title="Select font style"
              >
                <RiFontSizeAi className="w-7 h-7" />
              </button>

              {showFontDropdown && (
                <div className="absolute top-full mt-2 bg-black text-white border border-white rounded p-1 z-50 max-h-48 overflow-auto">
                  {fontStyles.map(style => (
                    <div
                      key={style.name}
                      onClick={() => {
                        setSelectedFont(style.fontFamily);
                        setShowFontDropdown(false);
                      }}
                      className={`cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-black ${
                        selectedFont === style.fontFamily
                          ? 'font-bold underline'
                          : ''
                      }`}
                      style={{ fontFamily: style.fontFamily }}
                    >
                      {style.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Color Picker */}
            <div className="relative" ref={colorPickerRef}>
              <button
                onClick={() => setShowColorPicker(prev => !prev)}
                className="bg-black bg-opacity-50 text-white p-2 rounded-full text-lg"
                title="Pick text color"
              >
                <IoColorPaletteOutline className="w-7 h-7" />
              </button>

              {showColorPicker && (
                <div className="absolute top-full mt-2 z-50">
                  <ColorPicker
                    width={200}
                    height={150}
                    color={color}
                    onChange={handleColorChange}
                    dark
                    hideHSV
                  />
                </div>
              )}
            </div>
          </div>

          {/* Draggable TextArea */}
          <div
            onMouseDown={handleMouseDown}
            style={{
              transform: `translate(${position.x}px, ${position.y}px)`,
              cursor: dragging ? 'grabbing' : 'grab',
              userSelect: 'none',
            }}
          >
            <textarea
              value={storyText}
              onChange={e => setStoryText(e.target.value)}
              onMouseDown={handleMouseDown}
              style={{ fontFamily: selectedFont, color: selectedColor }}
              className="w-80 h-32 bg-transparent text-white p-3 resize-none border border-white rounded focus:outline-none"
              placeholder="Add text here..."
            />
          </div>
        </div>
      )}

      
    </>
  );
};

export default TextEditor;