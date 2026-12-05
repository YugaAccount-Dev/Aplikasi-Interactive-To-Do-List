import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CATEGORIES, PRIORITIES } from '../src/constants/taskOptions.js'
import {
  isValidDateOnly,
  normalizeCategoryInput,
  normalizeTaskInput,
  validateCategoryInput,
  validateTaskInput,
} from '../src/services/taskValidation.js'

test('accepts a valid calendar date and rejects impossible dates', () => {
  assert.equal(isValidDateOnly('2024-02-29'), true)
  assert.equal(isValidDateOnly('2025-02-29'), false)
  assert.equal(isValidDateOnly('2025-13-01'), false)
  assert.equal(isValidDateOnly('0000-01-01'), false)
  assert.equal(isValidDateOnly('0001-01-01'), true)
  assert.equal(isValidDateOnly('2025-2-01'), false)
})

test('requires a title and validates task category, priority, and deadline', () => {
  const errors = validateTaskInput({
    title: '   ',
    description: '',
    categoryId: 'missing-category',
    priority: 'urgent',
    deadline: '2025-02-30',
  }, DEFAULT_CATEGORIES)

  assert.deepEqual(Object.keys(errors).sort(), [
    'categoryId',
    'deadline',
    'priority',
    'title',
  ])
})

test('rejects malformed values without throwing', () => {
  assert.equal(isValidDateOnly({ toString: () => '2025-01-01' }), false)
  assert.equal(validateTaskInput(null, DEFAULT_CATEGORIES).title, 'Judul tugas wajib diisi.')
  assert.equal(validateCategoryInput(null, DEFAULT_CATEGORIES).name, 'Nama kategori wajib diisi.')
  assert.equal(
    validateTaskInput({
      title: 'Valid title',
      description: {},
      categoryId: 'work',
      priority: 'medium',
      deadline: {},
    }, DEFAULT_CATEGORIES).description,
    'Deskripsi tidak valid.',
  )
})

test('accepts valid task details and normalizes whitespace', () => {
  const task = {
    title: '  Prepare proposal  ',
    description: '  Review scope  ',
    categoryId: 'work',
    priority: PRIORITIES[1].value,
    deadline: '2026-12-05',
  }

  assert.deepEqual(validateTaskInput(task, DEFAULT_CATEGORIES), {})
  assert.deepEqual(normalizeTaskInput(task), {
    title: 'Prepare proposal',
    description: 'Review scope',
    categoryId: 'work',
    priority: 'medium',
    deadline: '2026-12-05',
    subtasks: [],
    recurrenceFrequency: '',
  })
})

test('validates subtask fields and supported recurring frequencies', () => {
  const validSubtask = {
    id: '00000000-0000-4000-8000-000000000001',
    title: 'Review draft',
    completed: false,
  }
  const baseTask = {
    title: 'Prepare proposal',
    description: '',
    categoryId: 'work',
    priority: 'medium',
    deadline: '',
  }

  assert.deepEqual(validateTaskInput({
    ...baseTask,
    subtasks: [validSubtask],
    recurrenceFrequency: 'weekly',
  }, DEFAULT_CATEGORIES), {})
  assert.equal(validateTaskInput({
    ...baseTask,
    subtasks: [{ ...validSubtask, title: '  ' }],
  }, DEFAULT_CATEGORIES).subtasks, 'Judul atau identitas subtugas tidak valid.')
  assert.equal(validateTaskInput({
    ...baseTask,
    recurrenceFrequency: 'yearly',
  }, DEFAULT_CATEGORIES).recurrenceFrequency, 'Pilih frekuensi pengulangan yang tersedia.')
})

test('rejects duplicate category names without blocking the category being edited', () => {
  const categories = [
    { id: 'personal', name: 'Personal', color: 'violet' },
    { id: 'work', name: 'Work', color: 'blue' },
  ]

  assert.equal(validateCategoryInput({ name: ' work ', color: 'green' }, categories).name,
    'Nama kategori sudah digunakan.')
  assert.deepEqual(
    validateCategoryInput({ name: ' WORK ', color: 'green' }, categories, 'work'),
    {},
  )
})

test('normalizes category names before saving', () => {
  assert.deepEqual(normalizeCategoryInput({ name: '  Side project  ', color: 'teal' }), {
    name: 'Side project',
    color: 'teal',
  })
})
