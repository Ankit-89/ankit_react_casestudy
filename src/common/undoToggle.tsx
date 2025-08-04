import React from "react";
import { Link } from "react-router-dom";

interface UndoToggleProps {
  darkMode: boolean;
  undoMove: () => void;
}

const UndoToggle = ({ darkMode, undoMove }: UndoToggleProps) => (
  <div
    className={`${
      darkMode ? "bg-white text-black" : "bg-black text-white"
    } fixed bottom-4 right-4 p-4 rounded shadow`}
  >
    <span>Task moved! </span>
    <button onClick={undoMove} className="ml-2 underline text-blue-700">
      Undo
    </button>
  </div>
);

export default UndoToggle;
