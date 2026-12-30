#!/usr/bin/env node
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib/core';
import { AmplifyHostingStack } from '../lib/amplify-stack';
import { CognitoStack } from '../lib/cognito-stack';
import { BackendStack } from '../lib/backend-stack';

// Defined in the .env file
const repositoryUrl = process.env.REPOSITORY_URL;
if (!repositoryUrl) {
    throw new Error('REPOSITORY_URL is missing. Copy .env.example to .env and add the URL of your repository.');
}

const app = new cdk.App();

const cognitoStack = new CognitoStack(app, 'TodoAppCognitoStack', {});

const backendStack = new BackendStack(app, 'TodoAppBackendStack', {
    userPoolArn: cognitoStack.userPoolArn.value
});


const amplifyStack = new AmplifyHostingStack(app, 'TodoAppAmplifyHostingStack', {
    repositoryUrl,
    userPoolId: cognitoStack.userPoolId.value,
    userPoolClientId: cognitoStack.userPoolClientId.value,
    identityPoolId: cognitoStack.identityPoolId.value,
    serverURL: backendStack.apiUrl.value
});

