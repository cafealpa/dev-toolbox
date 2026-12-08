import type { Page } from '@playwright/test'

export async function storedDrafts(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('dev-toolbox')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
      request.onupgradeneeded = () => request.transaction?.abort()
    })
    try {
      return await new Promise<string>((resolve, reject) => {
        const request = db.transaction('drafts').objectStore('drafts').getAll()
        request.onsuccess = () => resolve(JSON.stringify(request.result))
        request.onerror = () => reject(request.error)
      })
    } finally {
      db.close()
    }
  })
}
