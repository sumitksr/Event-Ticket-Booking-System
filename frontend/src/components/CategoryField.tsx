import { useId, type ComponentProps } from 'react'
import { TextField } from './TextField.tsx'

const SUGGESTIONS = ['concert', 'conference', 'sports', 'theatre']

/** A text box that suggests common categories but accepts any other. */
export function CategoryField(
  props: Omit<ComponentProps<typeof TextField>, 'label' | 'name' | 'list'>,
) {
  const listId = useId()

  return (
    <div>
      <TextField label="Category" name="category" list={listId} {...props} />
      <datalist id={listId}>
        {SUGGESTIONS.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>
    </div>
  )
}
