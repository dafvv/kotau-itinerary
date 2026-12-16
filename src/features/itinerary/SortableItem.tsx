import type { ReactNode } from 'react'
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface SortableItemProps {
  id: string
  dayId?: string
  disabled?: boolean
  children: (
    listeners: DraggableSyntheticListeners,
    attributes: DraggableAttributes
  ) => ReactNode
}

export function SortableItem({ id, dayId, disabled = false, children }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
    data: { type: 'item', dayId },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 40 : 'auto',
    position: isDragging ? ('relative' as const) : ('static' as const),
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div ref={setNodeRef} style={style}>
      {children(listeners, attributes)}
    </div>
  )
}
