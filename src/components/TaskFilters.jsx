import { RotateCcw, Search } from 'lucide-react'

const statusOptions = [
  { value: 'all', label: 'Semua status' },
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
]

const priorityOptions = [
  { value: 'all', label: 'Semua prioritas' },
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' },
]

const deadlineOptions = [
  { value: 'all', label: 'Semua deadline' },
  { value: 'overdue', label: 'Terlambat' },
  { value: 'today', label: 'Hari ini' },
  { value: 'upcoming', label: 'Mendatang' },
  { value: 'no-deadline', label: 'Tanpa deadline' },
]

const sortOptions = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'deadline', label: 'Deadline terdekat' },
  { value: 'priority', label: 'Prioritas tertinggi' },
  { value: 'name', label: 'Nama tugas' },
]

function FilterSelect({ label, name, onChange, options, value }) {
  return (
    <label className="task-filter-field">
      <span>{label}</span>
      <select onChange={(event) => onChange(name, event.target.value)} value={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}

export default function TaskFilters({ categories, filters, hasFilters, onChange, onReset }) {
  return (
    <section aria-label="Pencarian dan filter tugas" className="task-filter-panel">
      <label className="task-search-field">
        <Search aria-hidden="true" size={16} />
        <span className="visually-hidden">Cari judul atau deskripsi tugas</span>
        <input
          data-task-search
          onChange={(event) => onChange('search', event.target.value)}
          placeholder="Cari tugas..."
          type="search"
          value={filters.search}
        />
      </label>
      <FilterSelect
        label="Status"
        name="status"
        onChange={onChange}
        options={statusOptions}
        value={filters.status}
      />
      <FilterSelect
        label="Prioritas"
        name="priority"
        onChange={onChange}
        options={priorityOptions}
        value={filters.priority}
      />
      <FilterSelect
        label="Kategori"
        name="categoryId"
        onChange={onChange}
        options={[
          { value: 'all', label: 'Semua kategori' },
          ...categories.map((category) => ({ value: category.id, label: category.name })),
        ]}
        value={filters.categoryId}
      />
      <FilterSelect
        label="Deadline"
        name="deadline"
        onChange={onChange}
        options={deadlineOptions}
        value={filters.deadline}
      />
      <FilterSelect
        label="Urutkan"
        name="sort"
        onChange={onChange}
        options={sortOptions}
        value={filters.sort}
      />
      {hasFilters && (
        <button className="task-filter-reset" onClick={onReset} type="button">
          <RotateCcw aria-hidden="true" size={13} />
          Bersihkan
        </button>
      )}
    </section>
  )
}
