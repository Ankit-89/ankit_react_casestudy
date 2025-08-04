import React from "react";
import { Issue } from "../types";

type Props = {
  task: Issue;
  onClose: () => void;
  onMarkResolved: (id: string) => void;
};

const IssueDetail: React.FC<Props> = ({ task, onClose, onMarkResolved }) => (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div className="bg-white text-black p-6 rounded shadow-lg min-w-[300px]">
      <h2 className="text-xl font-bold mb-2">Issue Details</h2>
      <div className="mb-2">
        <b>ID:</b> {task.id}
      </div>
      <div className="mb-2">
        <b>Title:</b> {task.title}
      </div>
      <div className="mb-4">
        <b>Status:</b> {task.status}
      </div>
      <div className="mb-4">
        <b>Severity:</b> {task.severity}
      </div>
      <div className="mb-4">
        <b>Assignee:</b> {task.assignee}
      </div>
      <div className="mb-4">
        <b>Priority:</b> {task.priority}
      </div>
      <div className="flex gap-2">
        {task.status !== "done" && (
          <button
            className="bg-green-600 text-white px-3 py-1 rounded"
            onClick={() => onMarkResolved(String(task.id))}
          >
            Mark as Resolved
          </button>
        )}
        <button className="bg-gray-300 px-3 py-1 rounded" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  </div>
);

export default IssueDetail;
