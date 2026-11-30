import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import TemplatesPanel from '../components/sidebar/TemplatesPanel.vue'
import { EMAIL_DOCUMENT_KEY } from '../injection-keys'
import { EMAIL_LABELS_KEY, DEFAULT_LABELS, type EditorLabels } from '../labels'
import { FR_LABELS } from '../i18n/fr'

vi.mock('nanoid', () => ({
  nanoid: () => 'test-id-' + Math.random().toString(36).slice(2, 8),
}))

async function openDialog(labels?: EditorLabels) {
  const provide: Record<symbol | string, unknown> = {
    [EMAIL_DOCUMENT_KEY as symbol]: { replaceDocument: vi.fn() },
  }
  if (labels) provide[EMAIL_LABELS_KEY as symbol] = labels

  const wrapper = mount(TemplatesPanel, {
    global: { provide, stubs: { teleport: true } },
  })
  await wrapper.find('.ebb-template-card').trigger('click')
  return wrapper
}

describe('TemplatesPanel labels', () => {
  it('shows English copy when no labels are provided', async () => {
    const wrapper = await openDialog()

    expect(wrapper.find('.ebb-templates-panel__hint').text()).toBe(
      'Choose a template to get started quickly.',
    )
    expect(wrapper.find('.ebb-confirm-dialog__title').text()).toBe('Apply "Blank"?')
    expect(wrapper.find('.ebb-confirm-dialog__text').text()).toBe(
      'The current email content will be fully replaced by this template. This action cannot be undone.',
    )
    expect(wrapper.find('.ebb-confirm-dialog__btn--cancel').text()).toBe('Cancel')
    expect(wrapper.find('.ebb-confirm-dialog__btn--confirm').text()).toBe('Apply')
  })

  it('shows French copy with FR_LABELS', async () => {
    const wrapper = await openDialog(FR_LABELS)

    expect(wrapper.find('.ebb-templates-panel__hint').text()).toBe(
      'Choisissez un modèle pour démarrer rapidement.',
    )
    expect(wrapper.find('.ebb-confirm-dialog__title').text()).toBe('Appliquer « Blank » ?')
    expect(wrapper.find('.ebb-confirm-dialog__text').text()).toBe(
      "Le contenu actuel de l'email sera entièrement remplacé par ce modèle. Cette action est irréversible.",
    )
    expect(wrapper.find('.ebb-confirm-dialog__btn--cancel').text()).toBe('Annuler')
    expect(wrapper.find('.ebb-confirm-dialog__btn--confirm').text()).toBe('Appliquer')
  })

  it('lets a custom override of these keys win', async () => {
    const wrapper = await openDialog({
      ...DEFAULT_LABELS,
      templates_panel_hint: 'Pick one',
      template_apply_title: 'Use {name}?',
      template_apply_warning: 'Everything is replaced.',
      template_apply_confirm: 'Go',
      cancel: 'Back',
    })

    expect(wrapper.find('.ebb-templates-panel__hint').text()).toBe('Pick one')
    expect(wrapper.find('.ebb-confirm-dialog__title').text()).toBe('Use Blank?')
    expect(wrapper.find('.ebb-confirm-dialog__text').text()).toBe('Everything is replaced.')
    expect(wrapper.find('.ebb-confirm-dialog__btn--cancel').text()).toBe('Back')
    expect(wrapper.find('.ebb-confirm-dialog__btn--confirm').text()).toBe('Go')
  })
})
