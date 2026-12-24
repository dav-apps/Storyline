import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { readFile } from "node:fs/promises"
import { createServer } from "node:net"
import { setTimeout } from "node:timers/promises"
import { after, before, test } from "node:test"

let server
let origin
let serverLog = ""

before(async () => {
	const socket = createServer()
	socket.listen(0, "127.0.0.1")
	await once(socket, "listening")
	const port = socket.address().port
	await new Promise(resolve => socket.close(resolve))
	origin = `http://127.0.0.1:${port}`
	server = spawn(process.execPath, ["dist/storyline/server/server.mjs"], {
		env: { ...process.env, PORT: String(port) },
		stdio: ["ignore", "pipe", "pipe"]
	})
	server.stdout.on("data", data => {
		serverLog += data
	})
	server.stderr.on("data", data => {
		serverLog += data
	})
	for (let attempt = 0; attempt < 100; attempt++) {
		if (serverLog.includes("Node Express server listening")) return
		assert.equal(server.exitCode, null, serverLog)
		await setTimeout(100)
	}
	throw new Error(`SSR server did not start: ${serverLog}`)
})

after(async () => {
	if (server && server.exitCode === null) {
		const exited = once(server, "exit")
		server.kill()
		await exited
	}
})

function assertLitMarkup(html) {
	assert.match(html, /ng-version="22\./)
	assert.ok((html.match(/shadowrootmode="open"/g) ?? []).length >= 10)
	assert.match(html, /<dav-tab-bar\b[^>]*><template[^>]*shadowrootmode="open"/)
	assert.match(
		html,
		/<dav-dropdown\b[^>]*defer-hydration[^>]*><template[^>]*shadowrootmode="open"/
	)
	assert.match(html, /"__nghData__"/)
}

test("GET /health returns uncached JSON", async () => {
	const response = await fetch(`${origin}/health`)
	assert.equal(response.status, 200, serverLog)
	assert.equal(response.headers.get("cache-control"), "no-store")
	assert.match(response.headers.get("content-type"), /^application\/json\b/)
	assert.deepEqual(await response.json(), { status: "ok" })
})

test("prerendered settings contain Lit shadow DOM and hydration data", async () => {
	assertLitMarkup(
		await readFile("dist/storyline/browser/settings/index.html", "utf8")
	)
})

test("request-time SSR renders property-bound Lit components on repeated requests", async () => {
	// Matrix parameters match the Angular route but bypass CommonEngine's static HTML cache.
	for (let request = 0; request < 2; request++) {
		const response = await fetch(`${origin}/settings;ssr-check=${request}`)
		assert.equal(response.status, 200, serverLog)
		const html = await response.text()
		assert.match(html, /ng-server-context="ssr"/)
		assertLitMarkup(html)
	}
	assert.doesNotMatch(serverLog, /ERROR|No available storage|\[lit-ssr\]/i)
})

test("bookmarks render without accessing browser storage", async () => {
	const response = await fetch(`${origin}/bookmarks;ssr-check=1`)
	assert.equal(response.status, 200, serverLog)
	assert.match(await response.text(), /shadowrootmode="open"/)
	assert.doesNotMatch(serverLog, /ERROR|No available storage/i)
})
