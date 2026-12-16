#!/usr/bin/env node
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib/core';
import { AmplifyHostingStack } from '../lib/amplify-stack';


// Defined in the .env file
const repositoryUrl = process.env.REPOSITORY_URL;
if (!repositoryUrl) {
    throw new Error('REPOSITORY_URL is missing. Copy .env.example to .env and add the URL of your repository.');
}


const app = new cdk.App();

const amplifyStack = new AmplifyHostingStack(app, 'TodoAppAmplifyHostingStack', {
    repositoryUrl,
});

