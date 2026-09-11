import { getGraphQLErrors } from "src/app/graphql-errors"
import { Injectable } from "@angular/core"
import { Apollo, ApolloBase, gql } from "apollo-angular"
import { ErrorPolicy } from "@apollo/client/core"
import { renewSession } from "dav-js"
import { davApiClientName } from "src/app/constants"
import * as ErrorCodes from "src/app/errorCodes"
import { CheckoutSession, Plan } from "src/app/types"

const errorPolicy: ErrorPolicy = "all"

@Injectable()
export class DavApiService {
	private apollo: ApolloBase

	constructor(private apolloProvider: Apollo) {
		this.loadApolloClient()
	}

	loadApolloClient() {
		this.apollo = this.apolloProvider.use(davApiClientName)
	}

	//#region CheckoutSession
	async createSubscriptionCheckoutSession(
		queryData: string,
		variables: { plan: Plan; successUrl: string; cancelUrl: string }
	): Promise<
		Apollo.MutateResult<{
			createSubscriptionCheckoutSession: CheckoutSession
		}>
	> {
		let result = await this.apollo
			.mutate<{
				createSubscriptionCheckoutSession: CheckoutSession
			}>({
				mutation: gql`
					mutation CreateSubscriptionCheckoutSession(
						$plan: Plan!
						$successUrl: String!
						$cancelUrl: String!
					) {
						createSubscriptionCheckoutSession(
							plan: $plan
							successUrl: $successUrl
							cancelUrl: $cancelUrl
						) {
							${queryData}
						}
					}
				`,
				variables,
				errorPolicy
			})
			.toPromise()

		if (
			getGraphQLErrors(result.error).some(
				error => error.extensions?.["code"] == ErrorCodes.sessionExpired
			)
		) {
			// Renew the access token and run the query again
			await renewSession()

			return await this.createSubscriptionCheckoutSession(
				queryData,
				variables
			)
		}

		return result
	}
	//#endregion
}
