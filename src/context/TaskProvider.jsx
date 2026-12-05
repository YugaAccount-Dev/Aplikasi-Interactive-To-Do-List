import { useMemo, useReducer, useRef, useState } from 'react'
import { OTHER_CATEGORY_ID } from '../constants/taskOptions.js'
import { TaskContext } from './TaskContext.js'
import {
  clearAppData,
  createEmptyAppData,
  DEMO_MODE_KEY,
  DEMO_STORAGE_KEY,
  loadAppData,
  saveAppData,
  STORAGE_KEY,
  validateAppData,
} from '../services/appStorage.js'
import {
  normalizeCategoryInput,
  normalizeTaskInput,
  validateCategoryInput,
  validateTaskInput,
} from '../services/taskValidation.js'
import { createNextRecurringTask } from '../services/taskRecurrence.js'
import { mergeAppData } from '../services/dataTransfer.js'
import { createDemoAppData } from '../services/demoData.js'
import { getLocalDateKey } from '../utils/date.js'

function taskReducer(state, action) {
  switch (action.type) {
    case 'state/replace':
      return action.data
    case 'task/add':
      return { ...state, tasks: [action.task, ...state.tasks] }
    case 'task/update':
      {
        const updatedTasks = state.tasks.map((task) => (
          task.id === action.task.id ? action.task : task
        ))
        return {
          ...state,
          tasks: action.nextTask ? [action.nextTask, ...updatedTasks] : updatedTasks,
        }
      }
    case 'task/delete':
      return { ...state, tasks: state.tasks.filter((task) => task.id !== action.id) }
    case 'task/restore':
      return { ...state, tasks: [action.task, ...state.tasks] }
    case 'task/toggle-completion': {
      const updatedTasks = state.tasks.map((task) => {
        if (task.id !== action.id) return task
        const isCompleted = task.status !== 'completed'
        return {
          ...task,
          status: isCompleted ? 'completed' : 'todo',
          completedAt: isCompleted ? action.timestamp : null,
          updatedAt: action.timestamp,
        }
      })
      return {
        ...state,
        tasks: action.nextTask ? [action.nextTask, ...updatedTasks] : updatedTasks,
      }
    }
    case 'category/add':
      return { ...state, categories: [...state.categories, action.category] }
    case 'category/update':
      return {
        ...state,
        categories: state.categories.map((category) => (
          category.id === action.category.id ? action.category : category
        )),
      }
    case 'category/delete':
      return {
        categories: state.categories.filter((category) => category.id !== action.id),
        tasks: state.tasks.map((task) => (
          task.categoryId === action.id
            ? { ...task, categoryId: OTHER_CATEGORY_ID, updatedAt: action.timestamp }
            : task
        )),
      }
    default:
      return state
  }
}

function createUuid(existingIds) {
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    throw new Error('Browser ini tidak mendukung pembuatan ID tugas yang aman.')
  }

  let id = globalThis.crypto.randomUUID()
  while (existingIds.has(id.toLowerCase())) id = globalThis.crypto.randomUUID()
  existingIds.add(id.toLowerCase())
  return id
}

function getExistingIds(state) {
  return new Set([
    ...state.categories.map((category) => category.id),
    ...state.tasks.flatMap((task) => [
      task.id,
      ...task.subtasks.map((subtask) => subtask.id),
    ]),
  ].map((id) => id.toLowerCase()))
}

function assertUniqueSubtaskIds(subtasks, state, currentTask = null) {
  const reservedIds = getExistingIds(state)
  if (currentTask) {
    reservedIds.delete(currentTask.id.toLowerCase())
    currentTask.subtasks.forEach((subtask) => reservedIds.delete(subtask.id.toLowerCase()))
  }

  const incomingIds = new Set()
  for (const subtask of subtasks) {
    const id = subtask.id.toLowerCase()
    if (reservedIds.has(id) || incomingIds.has(id)) {
      throw new Error('ID subtugas duplikat. Ubah subtugas lalu coba lagi.')
    }
    incomingIds.add(id)
  }
}

function createRecurrence(frequency, taskId, deadline, currentTask = null) {
  if (!frequency) return null
  return {
    frequency,
    seriesId: currentTask?.recurrence?.seriesId ?? taskId,
    occurrenceDate: deadline || currentTask?.recurrence?.occurrenceDate || getLocalDateKey(),
  }
}

function getInitialDemoMode() {
  try {
    return window.localStorage.getItem(DEMO_MODE_KEY) === 'demo'
  } catch {
    return false
  }
}

function loadModeData(demoMode) {
  const storageKey = demoMode ? DEMO_STORAGE_KEY : STORAGE_KEY
  const loaded = loadAppData(undefined, storageKey)
  if (!demoMode || loaded.status !== 'ready') return loaded

  const demoData = createDemoAppData()
  try {
    saveAppData(demoData, window.localStorage, storageKey)
    return { data: demoData, status: 'saved', error: null }
  } catch (error) {
    return {
      data: demoData,
      status: 'write-error',
      error: error instanceof Error ? error.message : 'Data demo tidak dapat disimpan.',
    }
  }
}

export function TaskProvider({ children }) {
  const [demoMode, setDemoMode] = useState(getInitialDemoMode)
  const [loadedData] = useState(() => loadModeData(demoMode))
  const [state, dispatch] = useReducer(taskReducer, loadedData.data)
  const stateRef = useRef(state)
  const [storageStatus, setStorageStatus] = useState(loadedData.status)
  const [storageError, setStorageError] = useState(loadedData.error)
  const storageKey = demoMode ? DEMO_STORAGE_KEY : STORAGE_KEY

  const value = useMemo(() => {
    function assertWritable() {
      if (storageStatus === 'unavailable' || storageStatus === 'recovery-required') {
        throw new Error('Perbaiki atau reset penyimpanan lokal sebelum mengubah data.')
      }
    }

    function commit(action, baseState = stateRef.current) {
      const nextState = taskReducer(baseState, action)
      stateRef.current = nextState
      dispatch(action)

      try {
        saveAppData(nextState, window.localStorage, storageKey)
        setStorageStatus('saved')
        setStorageError(null)
      } catch (error) {
        setStorageStatus('write-error')
        setStorageError(error instanceof Error
          ? error.message
          : 'Perubahan tidak dapat disimpan ke browser.')
      }
    }

    function createNextOccurrence(task, timestamp) {
      return createNextRecurringTask(
        task,
        state.tasks,
        timestamp,
        createUuid,
        getExistingIds(state),
      )
    }

    function addTask(input) {
      assertWritable()
      const errors = validateTaskInput(input, state.categories)
      if (Object.keys(errors).length > 0) {
        throw new Error('Data tugas tidak valid.')
      }

      const normalized = normalizeTaskInput(input)
      assertUniqueSubtaskIds(normalized.subtasks, state)
      const now = new Date().toISOString()
      const existingIds = getExistingIds(state)
      normalized.subtasks.forEach((subtask) => existingIds.add(subtask.id.toLowerCase()))
      const id = createUuid(existingIds)
      const { recurrenceFrequency, ...taskInput } = normalized
      commit({
        type: 'task/add',
        task: {
          id,
          ...taskInput,
          recurrence: createRecurrence(recurrenceFrequency, id, taskInput.deadline),
          status: 'todo',
          createdAt: now,
          updatedAt: now,
          completedAt: null,
        },
      })
    }

    function updateTask(id, input) {
      assertWritable()
      const currentTask = state.tasks.find((task) => task.id === id)
      if (!currentTask) throw new Error('Tugas yang akan diperbarui tidak ditemukan.')

      const errors = validateTaskInput(input, state.categories)
      if (Object.keys(errors).length > 0) {
        throw new Error('Data tugas tidak valid.')
      }

      const normalized = normalizeTaskInput(input)
      assertUniqueSubtaskIds(normalized.subtasks, state, currentTask)
      const { recurrenceFrequency, ...taskInput } = normalized
      commit({
        type: 'task/update',
        task: {
          ...currentTask,
          ...taskInput,
          recurrence: createRecurrence(
            recurrenceFrequency,
            id,
            taskInput.deadline,
            currentTask,
          ),
          updatedAt: new Date().toISOString(),
        },
      })
    }

    function deleteTask(id) {
      assertWritable()
      if (!state.tasks.some((task) => task.id === id)) {
        throw new Error('Tugas yang akan dihapus tidak ditemukan.')
      }
      commit({ type: 'task/delete', id })
      return state.tasks.find((task) => task.id === id)
    }

    function restoreTask(task) {
      assertWritable()
      const currentState = stateRef.current
      const existingIds = getExistingIds(currentState)
      if (existingIds.has(task.id.toLowerCase())) {
        throw new Error('Tugas tidak dapat dipulihkan karena ID-nya sudah digunakan.')
      }

      const restoredTask = currentState.categories.some(
        (category) => category.id === task.categoryId,
      ) ? task : { ...task, categoryId: OTHER_CATEGORY_ID }
      assertUniqueSubtaskIds(restoredTask.subtasks, currentState)
      const errors = validateTaskInput(restoredTask, currentState.categories)
      if (Object.keys(errors).length > 0) {
        throw new Error('Tugas tidak dapat dipulihkan karena datanya tidak lagi valid.')
      }
      commit({ type: 'task/restore', task: restoredTask }, currentState)
      return true
    }

    function toggleTaskCompletion(id) {
      assertWritable()
      const task = state.tasks.find((item) => item.id === id)
      if (!task) throw new Error('Tugas yang akan diperbarui tidak ditemukan.')

      const timestamp = new Date().toISOString()
      const nextTask = task.status === 'completed'
        ? null
        : createNextOccurrence(task, timestamp)
      commit({ type: 'task/toggle-completion', id, timestamp, nextTask })
    }

    function setTaskStatus(id, status) {
      assertWritable()
      if (!['todo', 'in-progress', 'completed'].includes(status)) {
        throw new Error('Status tugas tidak valid.')
      }
      const task = state.tasks.find((item) => item.id === id)
      if (!task) throw new Error('Tugas yang akan diperbarui tidak ditemukan.')
      if (task.status === status) return

      const timestamp = new Date().toISOString()
      const nextTask = status === 'completed'
        ? createNextOccurrence(task, timestamp)
        : null
      commit({
        type: 'task/update',
        nextTask,
        task: {
          ...task,
          status,
          updatedAt: timestamp,
          completedAt: status === 'completed' ? timestamp : null,
        },
      })
    }

    function addCategory(input) {
      assertWritable()
      const errors = validateCategoryInput(input, state.categories)
      if (Object.keys(errors).length > 0) throw new Error('Data kategori tidak valid.')
      const existingIds = getExistingIds(state)

      commit({
        type: 'category/add',
        category: { id: createUuid(existingIds), ...normalizeCategoryInput(input) },
      })
    }

    function updateCategory(id, input) {
      assertWritable()
      const category = state.categories.find((item) => item.id === id)
      if (!category) throw new Error('Kategori yang akan diperbarui tidak ditemukan.')

      const errors = validateCategoryInput(input, state.categories, id)
      if (Object.keys(errors).length > 0) throw new Error('Data kategori tidak valid.')

      commit({
        type: 'category/update',
        category: { ...category, ...normalizeCategoryInput(input) },
      })
    }

    function deleteCategory(id) {
      assertWritable()
      if (id === OTHER_CATEGORY_ID) {
        throw new Error('Kategori penampung tidak dapat dihapus.')
      }
      if (!state.categories.some((category) => category.id === id)) {
        throw new Error('Kategori yang akan dihapus tidak ditemukan.')
      }

      commit({ type: 'category/delete', id, timestamp: new Date().toISOString() })
    }

    function importAppData(importedData, mode = 'replace') {
      if (mode !== 'replace' && mode !== 'merge') {
        throw new Error('Mode impor tidak valid.')
      }
      if (mode === 'merge') assertWritable()

      const validation = validateAppData(importedData)
      if (!validation.valid) throw new Error(validation.error)

      const result = mode === 'merge'
        ? mergeAppData(stateRef.current, importedData)
        : {
            data: importedData,
            addedCategories: importedData.categories.length,
            addedTasks: importedData.tasks.length,
            skippedTasks: 0,
          }
      const nextValidation = validateAppData(result.data)
      if (!nextValidation.valid) throw new Error(nextValidation.error)

      try {
        saveAppData(result.data, window.localStorage, storageKey)
      } catch (error) {
        setStorageStatus('write-error')
        setStorageError(error instanceof Error
          ? error.message
          : 'Data impor tidak dapat disimpan ke browser.')
        throw error
      }

      stateRef.current = result.data
      dispatch({ type: 'state/replace', data: result.data })
      setStorageStatus('saved')
      setStorageError(null)
      return {
        addedCategories: result.addedCategories,
        addedTasks: result.addedTasks,
        skippedTasks: result.skippedTasks,
      }
    }

    function retryStorage() {
      if (storageStatus === 'write-error') {
        try {
          saveAppData(stateRef.current, window.localStorage, storageKey)
          setStorageStatus('saved')
          setStorageError(null)
          return true
        } catch (error) {
          setStorageStatus('write-error')
          setStorageError(error instanceof Error
            ? error.message
            : 'Perubahan tidak dapat disimpan ke browser.')
          return false
        }
      }

      const loaded = loadAppData(undefined, storageKey)
      setStorageStatus(loaded.status)
      setStorageError(loaded.error)
      const canWriteLoadedData = loaded.status === 'ready' || loaded.status === 'saved'
      if (canWriteLoadedData) {
        stateRef.current = loaded.data
        dispatch({ type: 'state/replace', data: loaded.data })
        if (loaded.status === 'ready') {
          try {
            saveAppData(loaded.data, window.localStorage, storageKey)
            setStorageStatus('saved')
          } catch (error) {
            setStorageStatus('write-error')
            setStorageError(error instanceof Error
              ? error.message
              : 'Perubahan tidak dapat disimpan ke browser.')
            return false
          }
        }
      }
      return canWriteLoadedData
    }

    function resetStorage() {
      try {
        clearAppData(window.localStorage, storageKey)
      } catch (error) {
        setStorageStatus('unavailable')
        setStorageError(error instanceof Error
          ? error.message
          : 'Penyimpanan lokal tidak dapat direset.')
        return false
      }

      const emptyData = createEmptyAppData()
      stateRef.current = emptyData
      dispatch({ type: 'state/replace', data: emptyData })
      try {
        saveAppData(emptyData, window.localStorage, storageKey)
        setStorageStatus('saved')
        setStorageError(null)
      } catch (error) {
        setStorageStatus('write-error')
        setStorageError(error instanceof Error
          ? error.message
          : 'Penyimpanan lokal tidak dapat disimpan.')
      }
      return true
    }

    function switchDataMode(mode) {
      if (mode !== 'live' && mode !== 'demo') {
        throw new Error('Mode aplikasi tidak valid.')
      }
      if (storageStatus === 'write-error') {
        throw new Error('Pulihkan penyimpanan sebelum berpindah mode agar perubahan tidak hilang.')
      }

      const nextDemoMode = mode === 'demo'
      if (nextDemoMode === demoMode) return true

      const nextStorageKey = nextDemoMode ? DEMO_STORAGE_KEY : STORAGE_KEY
      let loaded = loadAppData(undefined, nextStorageKey)
      if (nextDemoMode && loaded.status === 'ready') {
        const demoData = createDemoAppData()
        try {
          saveAppData(demoData, window.localStorage, nextStorageKey)
          loaded = { data: demoData, status: 'saved', error: null }
        } catch (error) {
          loaded = {
            data: demoData,
            status: 'write-error',
            error: error instanceof Error ? error.message : 'Data demo tidak dapat disimpan.',
          }
        }
      }

      try {
        window.localStorage.setItem(DEMO_MODE_KEY, mode)
      } catch {
        throw new Error('Mode tidak dapat diingat karena penyimpanan browser tidak tersedia.')
      }

      stateRef.current = loaded.data
      dispatch({ type: 'state/replace', data: loaded.data })
      setDemoMode(nextDemoMode)
      setStorageStatus(loaded.status)
      setStorageError(loaded.error)
      return true
    }

    function resetDemoData() {
      if (!demoMode) throw new Error('Aktifkan mode demo sebelum mereset data demo.')

      const demoData = createDemoAppData()
      try {
        saveAppData(demoData, window.localStorage, DEMO_STORAGE_KEY)
      } catch (error) {
        setStorageStatus('write-error')
        setStorageError(error instanceof Error ? error.message : 'Data demo tidak dapat direset.')
        throw error
      }

      stateRef.current = demoData
      dispatch({ type: 'state/replace', data: demoData })
      setStorageStatus('saved')
      setStorageError(null)
      return true
    }

    return {
      tasks: state.tasks,
      categories: state.categories,
      demoMode,
      storageStatus,
      storageError,
      isReadOnly: storageStatus === 'unavailable' || storageStatus === 'recovery-required',
      addTask,
      updateTask,
      deleteTask,
      restoreTask,
      toggleTaskCompletion,
      setTaskStatus,
      addCategory,
      updateCategory,
      deleteCategory,
      retryStorage,
      resetStorage,
      importAppData,
      switchDataMode,
      resetDemoData,
    }
  }, [demoMode, state, storageError, storageKey, storageStatus])

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

