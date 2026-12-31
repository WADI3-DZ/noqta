import { db } from '../db'
import { createDexieRepositories } from './dexieRepositories'
import type { DataRepositories } from './interfaces'

/**
 * نقطة الدخول الوحيدة لطبقة البيانات.
 * اليوم تعمل محلياً على الهاتف (IndexedDB عبر Dexie)،
 * وفي المرحلة 2 يمكن تبديلها أو تغليفها بمحول المزامنة مع خادم داخل الجزائر.
 */
export const repositories: DataRepositories = createDexieRepositories(db)

export type * from './interfaces'
