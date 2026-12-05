import { useState } from 'react'
import { CATEGORY_COLORS } from '../constants/taskOptions.js'
import {
  MAX_CATEGORY_NAME_LENGTH,
  normalizeCategoryInput,
  validateCategoryInput,
} from '../services/taskValidation.js'
import Dialog from './Dialog.jsx'

export default function CategoryFormDialog({ category = null, categories, onClose, onSave }) {
  const [values, setValues] = useState({
    name: category?.name ?? '',
    color: category?.color ?? 'violet',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCategoryInput(values, categories, category?.id)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    try {
      onSave(normalizeCategoryInput(values))
      onClose()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Kategori tidak dapat disimpan.')
    }
  }

  return (
    <Dialog onClose={onClose} title={category ? 'Edit kategori' : 'Kategori baru'} size="compact">
      <form className="dialog-form" noValidate onSubmit={handleSubmit}>
        {formError && <p className="form-alert" role="alert">{formError}</p>}
        <div className="form-field">
          <label htmlFor="category-name">Nama kategori <span aria-hidden="true">*</span></label>
          <input
            aria-describedby={errors.name ? 'category-name-error' : undefined}
            aria-invalid={Boolean(errors.name)}
            aria-required="true"
            autoFocus
            id="category-name"
            maxLength={MAX_CATEGORY_NAME_LENGTH + 1}
            onChange={(event) => {
              setValues((current) => ({ ...current, name: event.target.value }))
              setErrors((current) => ({ ...current, name: '' }))
              setFormError('')
            }}
            placeholder="Contoh: Side project"
            value={values.name}
          />
          {errors.name && <span className="field-error" id="category-name-error">{errors.name}</span>}
        </div>

        <fieldset className="form-field color-field">
          <legend>Warna kategori</legend>
          <div className="color-options">
            {CATEGORY_COLORS.map((color) => (
              <label className="color-option" key={color.value}>
                <input
                  checked={values.color === color.value}
                  name="category-color"
                  onChange={() => {
                    setValues((current) => ({ ...current, color: color.value }))
                    setErrors((current) => ({ ...current, color: '' }))
                  }}
                  type="radio"
                  value={color.value}
                />
                <span aria-hidden="true" className={`category-swatch swatch-${color.value}`} />
                <span>{color.label}</span>
              </label>
            ))}
          </div>
          {errors.color && <span className="field-error">{errors.color}</span>}
        </fieldset>

        <div className="dialog-actions">
          <button className="secondary-button" onClick={onClose} type="button">Batal</button>
          <button className="primary-button" type="submit">
            {category ? 'Simpan perubahan' : 'Tambah kategori'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
