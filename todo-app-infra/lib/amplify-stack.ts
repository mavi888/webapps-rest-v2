import { CfnOutput, Stack, StackProps, Validations } from "aws-cdk-lib";import { CfnApp } from "aws-cdk-lib/aws-amplifygen3";
import { Role, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

interface AmplifyStackProps extends StackProps {
	readonly repositoryUrl: string;
	readonly userPoolId: string;
	readonly userPoolClientId: string;
	readonly identityPoolId: string;
	readonly serverURL: string;
}

export class AmplifyHostingStack extends Stack {
	constructor(scope: Construct, id: string, props: AmplifyStackProps) {
		super(scope, id, props);

		// Must match the "name" in the amplify.jsonc of the client app
		const appName = 'todo-webapp';

		// Role that Amplify assumes in each environment
		const environmentRole = new Role(this, 'TodoWebAppEnvironmentRole', {
			assumedBy: new ServicePrincipal('amplifygen3.amazonaws.com', {
				conditions: {
					StringEquals: { 'aws:SourceAccount': this.account },
					ArnLike: {
						'aws:SourceArn': `arn:aws:amplifygen3:${this.region}:${this.account}:app/${appName}/environment/*`,
					},
				},
			}),
		});

		// Vite only exposes to the browser the variables that start with VITE_
		const environmentVariables = Object.entries({
			REGION: this.region,
			VITE_IS_MOCK: 'false',
			VITE_USER_POOL_ID: props.userPoolId,
			VITE_USER_POOL_CLIENT_ID: props.userPoolClientId,
			VITE_IDENTITY_POOL_ID: props.identityPoolId,
			VITE_SERVER_URL: props.serverURL,
		}).map(([key, value]) => ({ key, value, type: 'PLAINTEXT' }));

		const environment = {
			environmentRoleArn: environmentRole.roleArn,
			environmentVariables,
		};

		// Create the Amplify application, only for the frontend (no Amplify backend)
		// The build settings are in the amplify.jsonc of the client app
		const amplifyApp = new CfnApp(this, 'TodoWebApp', {
			appName,
			sourceConfig: {
				gitHubSource: {
					repositoryUrl: props.repositoryUrl,
					productionBranch: 'main',
				},
			},
			productionEnvironment: environment,
			previewEnvironment: environment,
		});

		new CfnOutput(this, 'AmplifyAppArn', {
			value: amplifyApp.ref,
		});

		// CDK doesn't know Amplify Gen 3 yet, so we skip this validation
		Validations.of(amplifyApp).acknowledge({
			id: 'CloudFormation-Validate::F3006',
			reason: 'Amplify Gen 3 is newer than the validation rules of CDK',
		});
	}
}
