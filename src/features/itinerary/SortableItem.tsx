import type { ReactNode } from 'react'
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface SortableItemProps {
  id: string
  disabled?: boolean
  children: (
    listeners: DraggableSyntheticListeners,
    attributes: DraggableAttributes
  ) => ReactNode
}

export function SortableItem({ id, disabled = false, children }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
    disabled,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: transform ? 40 : 'auto',
    position: transform ? ('relative' as const) : ('static' as const),
  }

  return (
    <div ref={setNodeRef} style={style}>
      {children(listeners, attributes)}
    </div>
  )
}
