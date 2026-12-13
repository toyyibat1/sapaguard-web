/**
 * Runs before every test file.
 */
import '@testing-library/jest-dom/vitest' // adds matchers like toBeInTheDocument()
import 'fake-indexeddb/auto' // an in-memory IndexedDB, so Dexie works in Node
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom does not implement <dialog>'s modal methods yet; a minimal stand-in.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}
