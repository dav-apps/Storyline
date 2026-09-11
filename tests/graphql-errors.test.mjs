import assert from "node:assert/strict"
import test from "node:test"
import { CombinedGraphQLErrors } from "@apollo/client/errors"
import { getGraphQLErrors } from "../src/app/graphql-errors.ts"

test("Apollo 4 preserves session and validation error extensions", () => {
	const errors = [
		{ message: "Session expired", extensions: { code: "session_expired" } },
		{ message: "Invalid publisher", extensions: { errors: ["name_missing"] } }
	]
	const result = new CombinedGraphQLErrors({ errors })
	assert.deepEqual(getGraphQLErrors(result), errors)
})

test("network errors and successful responses have no GraphQL errors", () => {
	for (const error of [new Error("Network failure"), undefined, null]) {
		assert.deepEqual(getGraphQLErrors(error), [])
	}
})
