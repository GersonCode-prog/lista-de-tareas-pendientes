import { useState } from 'react'
import TaskItem from './TaskItem'

export default function TaskList({ tasks, categories, reorderable, onToggle, onUpdate, onDelete, onReorder }) {
  const [draggingId, setDraggingId] = useState(null)
  const [overId, setOverId] = useState(null)

  const resetDrag = () => {
    setDraggingId(null)
    setOverId(null)
  }

  const handlersFor = (id) => ({
    onDragStart: (event) => {
      setDraggingId(id)
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', id)
    },
    onDragOver: (event) => {
      if (!draggingId) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      if (overId !== id) setOverId(id)
    },
    onDrop: (event) => {
      event.preventDefault()
      if (draggingId && draggingId !== id) onReorder(draggingId, id)
      resetDrag()
    },
    onDragEnd: resetDrag,
  })

  return (
    <ul className="task-list" aria-label="Lista de tareas">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          categories={categories}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
          draggable={reorderable}
          isDragging={draggingId === task.id}
          isDragOver={overId === task.id && draggingId !== task.id}
          dragHandlers={handlersFor(task.id)}
        />
      ))}
    </ul>
  )
}
