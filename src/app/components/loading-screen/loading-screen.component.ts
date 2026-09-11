import { Component, ChangeDetectionStrategy } from "@angular/core"

@Component({
	selector: "storyline-loading-screen",
	templateUrl: "./loading-screen.component.html",
	changeDetection: ChangeDetectionStrategy.Eager,
	styleUrls: ["./loading-screen.component.scss"],
	standalone: false
})
export class LoadingScreenComponent {}
