import { Injectable, inject, PLATFORM_ID } from "@angular/core"
import { isPlatformBrowser } from "@angular/common"
import * as localforage from "localforage"
import {
	settingsThemeKey,
	settingsThemeDefault,
	settingsActivateNotificationsCardClosedKey,
	settingsActivateNotificationsCardClosedDefault
} from "src/app/constants"

@Injectable()
export class SettingsService {
	private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID))
	cache: {
		[key: string]: any
	} = {}

	//#region Theme
	async setTheme(value: string) {
		if (!this.isBrowser) return
		await localforage.setItem(settingsThemeKey, value)
		this.cache[settingsThemeKey] = value
	}

	async getTheme(): Promise<string> {
		return this.getSetting<string>(settingsThemeKey, settingsThemeDefault)
	}
	//#endregion

	//#region ActivateNotificationsCardClosed
	async setActivateNotificationsCardClosed(value: boolean) {
		if (!this.isBrowser) return
		await localforage.setItem(
			settingsActivateNotificationsCardClosedKey,
			value
		)
		this.cache[settingsActivateNotificationsCardClosedKey] = value
	}

	async getActivateNotificationsCardClosed(): Promise<boolean> {
		return this.getSetting<boolean>(
			settingsActivateNotificationsCardClosedKey,
			settingsActivateNotificationsCardClosedDefault
		)
	}
	//#endregion

	private async getSetting<T>(key: string, defaultValue: T): Promise<T> {
		if (!this.isBrowser) return defaultValue
		let cachedValue = this.cache[key]
		if (cachedValue != null) return cachedValue

		let value = (await localforage.getItem(key)) as T
		if (value == null) value = defaultValue

		this.cache[key] = value
		return value
	}
}
