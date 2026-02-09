// src/services/deployment/githubDeploy.ts

import type { GeneratedFile } from '../../types';

interface DeploymentConfig {
  githubToken: string;
  repoOwner: string;
  repoName: string;
}

interface DeploymentResult {
  success: boolean;
  message: string;
  workflowUrl?: string;
  error?: string;
}

/**
 * Triggers GitHub Actions workflow to build and deploy the generated project
 */
export async function triggerGitHubDeploy(
  files: GeneratedFile[],
  config: DeploymentConfig
): Promise<DeploymentResult> {
  try {
    const { githubToken, repoOwner, repoName } = config;

    // Validate configuration
    if (!githubToken || !repoOwner || !repoName) {
      return {
        success: false,
        message: 'Missing deployment configuration',
        error: 'Please configure GitHub deployment settings',
      };
    }

    // Prepare project files for deployment
    const projectFiles = files.map((file) => ({
      path: file.path,
      content: file.content,
    }));

    // Trigger GitHub Actions workflow via repository_dispatch
    const response = await fetch(
      `https://api.github.com/repos/${repoOwner}/${repoName}/actions/workflows/deploy.yml/dispatches`,
      {
        method: 'POST',
        headers: {
          'Accept': 'application/vnd.github+json',
          'Authorization': `Bearer ${githubToken}`,
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ref: 'main', // or your default branch
          inputs: {
            project_files: JSON.stringify(projectFiles),
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        message: 'Failed to trigger deployment',
        error: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    return {
      success: true,
      message: 'Deployment triggered successfully! Building on GitHub Actions...',
      workflowUrl: `https://github.com/${repoOwner}/${repoName}/actions`,
    };
  } catch (error) {
    console.error('Deployment error:', error);
    return {
      success: false,
      message: 'Deployment failed',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Get deployment status from GitHub Actions
 */
export async function getDeploymentStatus(
  config: DeploymentConfig,
  runId?: string
): Promise<{
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  conclusion?: string;
}> {
  try {
    const { githubToken, repoOwner, repoName } = config;

    let url = `https://api.github.com/repos/${repoOwner}/${repoName}/actions/runs`;
    if (runId) {
      url += `/${runId}`;
    } else {
      // Get the latest workflow run
      url += '?per_page=1';
    }

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${githubToken}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch status: ${response.statusText}`);
    }

    const data = await response.json();
    const run = runId ? data : data.workflow_runs?.[0];

    if (!run) {
      return { status: 'pending' };
    }

    return {
      status: run.status === 'completed' ? 'completed' : run.status,
      conclusion: run.conclusion,
    };
  } catch (error) {
    console.error('Failed to get deployment status:', error);
    return { status: 'failed' };
  }
}
