import type { FormEvent } from 'react'
import { Button } from '../components/Button.tsx'
import { TextField } from '../components/TextField.tsx'
import type { FilterValues } from './filters.ts'

const CATEGORY_SUGGESTIONS = ['concert', 'conference', 'sports', 'theatre']
const priceLimits = { type: 'number', min: 0, max: 1_000_000, step: 0.01 }

interface EventFiltersProps {
  onSearch: (values: FilterValues) => void
}

export function EventFilters({ onSearch }: EventFiltersProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(Object.fromEntries(new FormData(event.currentTarget)) as FilterValues)
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      onReset={() => onSearch({})}
      className="rounded-lg border border-gray-200 bg-white p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <TextField label="Event name" name="name" type="search" />
        </div>
        <div className="flex gap-3">
          <Button type="submit" className="flex-1">
            Search
          </Button>
          <Button type="reset" variant="secondary" className="flex-1">
            Clear
          </Button>
        </div>
      </div>
      <details className="mt-4">
        <summary className="w-fit cursor-pointer py-1 text-sm font-medium">
          More filters
        </summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField label="Venue" name="venue" />
          <TextField label="Category" name="category" list="categories" />
          <datalist id="categories">
            {CATEGORY_SUGGESTIONS.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          <TextField label="From date" name="from" type="date" max="9999-12-31" />
          <TextField label="To date" name="to" type="date" max="9999-12-31" />
          <TextField label="Lowest price ($)" name="minPrice" {...priceLimits} />
          <TextField label="Highest price ($)" name="maxPrice" {...priceLimits} />
        </div>
      </details>
    </form>
  )
}
