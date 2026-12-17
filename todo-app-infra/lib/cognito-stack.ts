import { Stack, StackProps } from "aws-cdk-lib";
import { UserPool, UserPoolClient } from "aws-cdk-lib/aws-cognito";
import { IdentityPool, UserPoolAuthenticationProvider } from "aws-cdk-lib/aws-cognito-identitypool";
import { Construct } from "constructs";

export class CognitoStack extends Stack {

    constructor(scope: Construct, id: string,  props?:StackProps) {
		super(scope, id, props);

        // Create User Pool
		const userPool = new UserPool(this, 'UserPoolTodoWebApp', {
            userPoolName: 'UserPoolTodoWebApp',
			selfSignUpEnabled: true, // Allow users to sign up
			autoVerify: { email: true }, // Verify email addresses by sending a verification code
			signInAliases: { email: true }, // Set email as an alias
		});

        //Create User Pool Client
		const userPoolClient = new UserPoolClient(
			this,
			'UserPoolClientTodoWebApp',
			{
				userPool,
				generateSecret: false, // Don't need to generate secret for web app running on browsers
			}
		);

        // Create an Identity Pool
        // It gives temporary AWS credentials to the browser, for example to upload files to S3.
        // This app doesn't need it: it calls API Gateway with the user pool token.
        // You need it when the endpoint uses IAM (API Gateway, Lambda function URLs, Lambda web functions).
        const identityPool = new IdentityPool(this, 'IdentityPoolTodoWebApp', {
			// Set to true only if people without an account need access to AWS.
			// Full example in the guest_auth branch
			allowUnauthenticatedIdentities: false,
			authenticationProviders: {
				userPools: [
					new UserPoolAuthenticationProvider({ 
						userPool: userPool,
						userPoolClient: userPoolClient,
					 })
				 ],
			}
		})
    }
}