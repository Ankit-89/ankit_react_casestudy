import { useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useSortable, SortableContext } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import TrashIcon from "../icons/TrashIcon";
import { Column, Id } from "../types";
import { Issue } from "../types";
import TaskCard from "./TaskCard";

interface Props {
  column: Column;
  tasks: Issue[];
  deleteTask: (id: Id) => void;
  updateTask: (id: Id, content: string) => void;
  onTaskClick: (task: Issue) => void;
  onClick?: () => void;
  darkMode: boolean;
}

const ColumnContainer = (props: Props) => {
  const {
    column,
    tasks,
    deleteTask,
    updateTask,
    darkMode,
    onTaskClick
  } = props;
  const tasksIds = useMemo(() => {
    return tasks.map((task) => task.id);
  }, [tasks]);
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "Column", column },
  });

  const { setNodeRef: setDroppableNodeRef } = useDroppable({ id: column.id });
  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`${
          darkMode ? "bg-columnBackgroundColor" : "bg-lightBackgroundGrey"
        } w-[350px] h-[500px] border-2 border-rose-500 max-h-[500px] rounded-md flex flex-col`}
      ></div>
    );
  }

  return (
    <div
      ref={setDroppableNodeRef}
      style={style}
      className={`${
        darkMode ? "bg-columnBackgroundColor" : "bg-lightBackgroundGrey"
      } w-[350px] h-[500px] max-h-[500px] rounded-md flex flex-col`}
    >
      {/* Column Title*/}
      <div
        {...attributes}
        {...listeners}
        className={`${
          column.status === 'backlog' ? "bg-backloadBackgroundColor" : column.status === 'inprogress' ? "bg-pendingBackgroundColor" : "bg-completedBackgroundColor"
        } ${darkMode ? 'border-columnBackgroundColor' : 'border-lightBackgroundGrey'} text-md font-bold h-[60px] p-3 cursor-grab rounded-b-none border-4 flex items-center justify-between`}
      >
        <div className="flex gap-2">
          <div className="flex justify-center items-center bg-columnBackgroundColor px-2.5 py-1 text-sm rounded-full">
            1
          </div>
          {column.title}
        </div>
      </div>

      {/* Column Task Container*/}
      <div className="flex flex-grow flex-col gap-4 p-2 overflow-x-hidden overflow-y-auto">
        <SortableContext items={tasksIds}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              deleteTask={deleteTask}
              updateTask={updateTask}
              onClick={() => onTaskClick(task)} // Add this line
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export default ColumnContainer;
