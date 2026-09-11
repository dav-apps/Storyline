import {
	Component,
	ChangeDetectionStrategy,
	inject,
	PLATFORM_ID
} from "@angular/core"
import { isPlatformBrowser } from "@angular/common"
import { GetAllTableObjects } from "dav-js"
import { ApiService } from "src/app/services/api-service"
import { DataService } from "src/app/services/data-service"
import { LocalizationService } from "src/app/services/localization-service"
import { ArticleResource } from "src/app/types"
import { bookmarkTableArticleKey } from "src/app/constants"
import { environment } from "src/environments/environment"

@Component({
	templateUrl: "./bookmarks-page.component.html",
	changeDetection: ChangeDetectionStrategy.Eager,
	styleUrl: "./bookmarks-page.component.scss",
	standalone: false
})
export class BookmarksPageComponent {
	private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID))
	locale = this.localizationService.locale.bookmarksPage
	loading: boolean = true
	articles: ArticleResource[] = []

	constructor(
		private apiService: ApiService,
		private dataService: DataService,
		private localizationService: LocalizationService
	) {
		this.dataService.setMeta({ url: "bookmarks" })
	}

	async ngOnInit() {
		if (!this.isBrowser) return
		const tableObjects = await GetAllTableObjects(environment.bookmarkTableId)

		for (let tableObject of tableObjects) {
			const articleUuid = tableObject.GetPropertyValue(
				bookmarkTableArticleKey
			) as string

			const response = await this.apiService.retrieveArticle(
				`
					uuid
					slug
					title
					imageUrl
					publisher {
						name
						logoUrl
					}
				`,
				{ uuid: articleUuid }
			)

			const responseData = response.data?.retrieveArticle

			if (responseData != null) {
				this.articles.push(responseData)
			}
		}

		this.loading = false
	}
}
