import { CombinedGraphQLErrors } from "@apollo/client/errors"

export function getGraphQLErrors(error: unknown) {
	return CombinedGraphQLErrors.is(error) ? error.errors : []
}
